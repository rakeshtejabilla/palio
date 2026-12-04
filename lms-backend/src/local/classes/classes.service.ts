import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Class } from '../../database/entities/local/class.entity';
import { AuthenticatedUser } from '../../common/types';
import { EnrollmentService } from '../../common/services';
import { AccessControlService } from '../../common/services/access-control.service';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserBatchEnrollmentService } from '../user/user-batch-enrollment.service';

@Injectable()
export class ClassesService {
  constructor(
    @InjectRepository(Class, 'local')
    private classRepository: Repository<Class>,
    @InjectRepository(Batch, 'local')
    private batchRepository: Repository<Batch>,
    private enrollmentService: EnrollmentService,
    private accessControlService: AccessControlService,
    private userBatchEnrollmentService: UserBatchEnrollmentService,
  ) {}

  async getAllClasses(user: AuthenticatedUser): Promise<Class[]> {
    if (user.role === 'admin') {
      const query = this.classRepository.createQueryBuilder('class');

      // Apply school filtering for school admins using AccessControlService
      if (user.school_id) {
        query.where('class.school_id = :school_id', {
          school_id: user.school_id,
        });
      }
      // Super admin (no school_id) sees all classes

      return query.orderBy('class.created_at', 'DESC').getMany();
    }

    if (user.role === 'teacher') {
      // Teachers can see classes they are assigned to
      const assignedClassIds =
        await this.accessControlService.getTeacherAssignedClassIds(user);

      if (assignedClassIds.length === 0) {
        return [];
      }

      return this.classRepository
        .createQueryBuilder('class')
        .where('class.id IN (:...classIds)', { classIds: assignedClassIds })
        .orderBy('class.created_at', 'DESC')
        .getMany();
    }

    if (user.role === 'student') {
      // Students can see classes they are enrolled in
      const enrolledClassIds =
        await this.accessControlService.getStudentEnrolledClassIds(user);

      if (enrolledClassIds.length === 0) {
        return [];
      }

      return this.classRepository
        .createQueryBuilder('class')
        .where('class.id IN (:...classIds)', { classIds: enrolledClassIds })
        .orderBy('class.created_at', 'DESC')
        .getMany();
    }

    // Invalid user role - return empty array
    return [];
  }

  async assignClassesToBatch(
    batch_id: string,
    class_ids: number | number[],
    authenticatedUser: AuthenticatedUser,
  ): Promise<{
    success: { user_id: string; class_ids: number[] }[];
    failures: {
      user_id: string;
      failures: { class_id: number; error: string }[];
    }[];
  }> {
    // Normalize input to array
    const classIdsArray = Array.isArray(class_ids) ? class_ids : [class_ids];

    if (!classIdsArray || classIdsArray.length === 0) {
      throw new Error('At least one class ID must be provided');
    }

    // Verify batch exists
    const batch = await this.batchRepository.findOne({
      where: { id: batch_id },
    });
    if (!batch) {
      throw new Error('Batch not found');
    }

    // Get all active students in the batch
    const students =
      await this.userBatchEnrollmentService.getActiveStudentsInBatch(batch_id);

    if (!students || students.length === 0) {
      return { success: [], failures: [] };
    }

    const batchSuccesses: { user_id: string; class_ids: number[] }[] = [];
    const batchFailures: {
      user_id: string;
      failures: { class_id: number; error: string }[];
    }[] = [];

    // Process each student
    for (const user of students) {
      if (user.role && user.role.name === 'student') {
        try {
          const result = await this.assignClassesToUser(
            user.id,
            classIdsArray,
            authenticatedUser,
          );

          if (result.success.length > 0) {
            batchSuccesses.push({
              user_id: user.id,
              class_ids: result.success,
            });
          }

          if (result.failures.length > 0) {
            batchFailures.push({
              user_id: user.id,
              failures: result.failures,
            });
          }
        } catch (error) {
          // If the entire user assignment fails, mark all classes as failed for this user
          batchFailures.push({
            user_id: user.id,
            failures: classIdsArray.map((class_id) => ({
              class_id,
              error: error.message || 'Unknown error occurred',
            })),
          });
        }
      }
    }

    return {
      success: batchSuccesses,
      failures: batchFailures,
    };
  }

  async assignClassesToUser(
    user_id: string,
    class_ids: number | number[],
    authenticatedUser: AuthenticatedUser,
  ): Promise<{
    success: number[];
    failures: { class_id: number; error: string }[];
  }> {
    // Normalize input to array
    const classIdsArray = Array.isArray(class_ids) ? class_ids : [class_ids];

    if (!classIdsArray || classIdsArray.length === 0) {
      throw new Error('At least one class ID must be provided');
    }

    // Verify all classes exist
    const classes = await this.classRepository.findByIds(classIdsArray);
    const foundClassIds = classes.map((c) => c.id);
    const missingClassIds = classIdsArray.filter(
      (id) => !foundClassIds.includes(id),
    );

    if (missingClassIds.length > 0) {
      throw new Error(`Classes not found: ${missingClassIds.join(', ')}`);
    }

    const successfulAssignments: number[] = [];
    const failedAssignments: { class_id: number; error: string }[] = [];

    // Process each class assignment
    for (const class_id of classIdsArray) {
      try {
        const result = await this.enrollmentService.executeEnrollment({
          user_id,
          class_id,
          authenticatedUser,
          entityType: 'class',
        });

        if (result) {
          successfulAssignments.push(class_id);
        } else {
          failedAssignments.push({
            class_id,
            error: 'Enrollment execution failed',
          });
        }
      } catch (error) {
        failedAssignments.push({
          class_id,
          error: error.message || 'Unknown error occurred',
        });
      }
    }

    return {
      success: successfulAssignments,
      failures: failedAssignments,
    };
  }

  async unAssignClassToUser(
    user_id: string,
    class_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const result = await this.enrollmentService.executeUnEnrollment({
        user_id,
        class_id,
        authenticatedUser,
        entityType: 'class',
      });
      return { success: !!result };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Unknown error occurred',
      };
    }
  }

  async unAssignClassToBatch(
    batch_id: string,
    class_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
  ): Promise<{
    success: string[];
    failures: { user_id: string; error: string }[];
  }> {
    const batch = await this.batchRepository.findOne({
      where: { id: batch_id },
    });
    if (!batch) {
      throw new Error('Batch not found');
    }
    const students =
      await this.userBatchEnrollmentService.getActiveStudentsInBatch(
        batch_id,
        academic_year,
      );
    if (!students || students.length === 0) {
      return { success: [], failures: [] };
    }
    const success: string[] = [];
    const failures: { user_id: string; error: string }[] = [];
    for (const user of students) {
      if (user.role && user.role.name === 'student') {
        const result = await this.unAssignClassToUser(
          user.id,
          class_id,
          authenticatedUser,
        );
        if (result.success) {
          success.push(user.id);
        } else {
          failures.push({
            user_id: user.id,
            error: result.error || 'Unknown error occurred',
          });
        }
      }
    }
    return { success, failures };
  }
}
