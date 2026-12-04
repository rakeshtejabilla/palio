import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subject } from '../../database/entities/local/subject.entity';
import { Topic } from '../../database/entities/local/topic.entity';
import { SubTopic } from '../../database/entities/local/sub-topic.entity';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';
import { User } from '../../database/entities/local/user.entity';
import { AuthenticatedUser } from '../../common/types';
import { AccessControlService } from '../../common/services/access-control.service';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { EnrollmentService } from 'src/common/services/enrollment.service';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserBatchEnrollmentService } from '../user/user-batch-enrollment.service';

@Injectable()
export class SubjectsService {
  constructor(
    @InjectRepository(Subject, 'local')
    private subjectRepository: Repository<Subject>,
    @InjectRepository(User, 'local')
    private userRepository: Repository<User>,
    @InjectRepository(LocalUserClassEnrollment, 'local')
    private enrollmentRepository: Repository<LocalUserClassEnrollment>,
    @InjectRepository(Batch, 'local')
    private batchRepository: Repository<Batch>,
    private accessControlService: AccessControlService,
    private enrollmentService: EnrollmentService,
    @Inject(forwardRef(() => UserBatchEnrollmentService))
    private userBatchEnrollmentService: UserBatchEnrollmentService,
  ) {}
  /**
   * Get all subjects for classes a user is enrolled in (by user_id)
   */
  async getSubjectsByUserEnrolledClasses(userId: string): Promise<Subject[]> {
    const enrollments = await this.enrollmentRepository.find({
      where: { user_id: userId, is_current: true },
    });
    const classIds = enrollments.map((e) => e.class_id);
    if (!classIds.length) return [];

    // Get all subjects for these class_ids
    const subjects = await this.subjectRepository
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.class', 'class')
      .where('subject.class_id IN (:...classIds)', { classIds })
      .orderBy('subject.created_at', 'DESC')
      .getMany();

    subjects.forEach((s) => {
      if (s.class) s.class_name = s.class.name;
    });

    return subjects;
  }

  async getAllSubjects(user: AuthenticatedUser): Promise<Subject[]> {
    if (user.role === 'admin') {
      const query = this.subjectRepository
        .createQueryBuilder('subject')
        .leftJoinAndSelect('subject.class', 'class');

      if (user.school_id) {
        // School admin - show subjects in classes belonging to their school
        query.where('class.school_id = :school_id', {
          school_id: user.school_id,
        });
      }
      // Super admin (no school_id) sees all subjects

      const subjects = await query.orderBy('subject.created_at', 'DESC').getMany();
      subjects.forEach((s) => {
        if (s.class) s.class_name = s.class.name;
      });
      return subjects;
    }

    if (user.role === 'teacher') {
      // Teachers can only see subjects they are specifically assigned to
      const subjects = await this.subjectRepository
        .createQueryBuilder('subject')
        .leftJoinAndSelect('subject.class', 'class')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.subject_id = subject.id',
        )
        .where('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.subject_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('subject.created_at', 'DESC')
        .getMany();

      subjects.forEach((s) => {
        if (s.class) s.class_name = s.class.name;
      });
      return subjects;
    }

    if (user.role === 'student') {
      // Students can only see subjects they are specifically enrolled in
      const subjects = await this.subjectRepository
        .createQueryBuilder('subject')
        .leftJoinAndSelect('subject.class', 'class')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.subject_id = subject.id',
        )
        .where('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.subject_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('subject.created_at', 'DESC')
        .getMany();

      subjects.forEach((s) => {
        if (s.class) s.class_name = s.class.name;
      });
      return subjects;
    }

    // Students cannot access getAllSubjects - they should use specific class access
    return [];
  }

  async getAllSubjectsByClassId(
    class_id: number,
    user: AuthenticatedUser,
  ): Promise<Subject[]> {
    // Validate access using common access control service
    await this.accessControlService.validateAccess({
      user,
      entityType: 'class',
      entityId: class_id,
    });

    let query = this.subjectRepository
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.class', 'class')
      .where('subject.class_id = :class_id', { class_id });

    // Apply school filtering for admin users
    query = this.accessControlService.applySchoolFiltering(
      query,
      user,
      'subject',
    );

    const subjects = await query.orderBy('subject.created_at', 'DESC').getMany();
    subjects.forEach((s) => {
      if (s.class) s.class_name = s.class.name;
    });
    return subjects;
  }

  /**
   * Get subjects for a class filtered by school_id (no ACL check - for internal system use).
   */
  async getSubjectsByClassId(
    class_id: number,
    authUser: AuthenticatedUser,
  ): Promise<Subject[]> {
    const query = this.subjectRepository
      .createQueryBuilder('subject')
      .innerJoin('subject.class', 'class')
      .where('subject.class_id = :class_id', { class_id });

    if (authUser.school_id) {
      query.andWhere('class.school_id = :school_id', {
        school_id: authUser.school_id,
      });
    }

    return query.orderBy('subject.created_at', 'DESC').getMany();
  }

  async assignSubjectToUser(
    user_id: string,
    subject_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    const subject = await this.subjectRepository.findOne({
      where: { id: subject_id },
      relations: ['class'],
    });

    if (!subject) {
      throw new Error('Subject not found');
    }

    return this.enrollmentService.executeEnrollment({
      user_id,
      class_id: subject.class_id,
      subject_id,
      authenticatedUser,
      prerequisiteType: 'class',
      entityType: 'subject',
    });
  }

  async assignSubjectToTeacher(
    user_id: string,
    subject_ids: number[], // Changed to array
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    // Validate only admins can assign subjects to teachers
    if (authenticatedUser.role !== 'admin') {
      throw new Error('Only admins can assign subjects to teachers');
    }

    // Get the user and verify they are a teacher
    const user = await this.userRepository.findOne({
      where: { id: user_id },
      relations: ['role'],
    });

    if (!user || user.role.name !== 'teacher') {
      throw new Error('User must be a teacher');
    }

    // Start transaction to ensure atomicity across all subjects
    const queryRunner =
      this.enrollmentRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const transactionalEnrollmentRepository =
        queryRunner.manager.getRepository(LocalUserClassEnrollment);
      const userUniversalId = user.universal_id;

      // Process each subject
      for (const subject_id of subject_ids) {
        // Get the subject and verify it exists (use transaction)
        const subject = await queryRunner.manager
          .getRepository(Subject)
          .findOne({
            where: { id: subject_id },
            relations: ['class'],
          });

        if (!subject) {
          throw new Error(`Subject with ID ${subject_id} not found`);
        }

        // 1. Assign the subject itself - CREATE ENROLLMENT WITHIN TRANSACTION
        const existingSubjectEnrollment =
          await transactionalEnrollmentRepository.findOne({
            where: {
              user_id,
              school_id: authenticatedUser.school_id,
              class_id: subject.class_id,
              subject_id,
            },
          });

        if (!existingSubjectEnrollment) {
          const subjectEnrollment = transactionalEnrollmentRepository.create({
            universal_id: userUniversalId,
            user_id,
            school_id: authenticatedUser.school_id,
            class_id: subject.class_id,
            subject_id,
          });
          await transactionalEnrollmentRepository.save(subjectEnrollment);
        }

        // 2. Get all topics for this subject
        const topics = await queryRunner.manager.getRepository(Topic).find({
          where: { subject_id },
          select: ['id'],
        });

        // 3. For each topic, use the existing hierarchical assignment logic
        for (const topic of topics) {
          // Create a modified version of assignTopicSubTopicDeepTopicToUser for teachers
          await this.assignTopicSubTopicDeepTopicToTeacher(
            user_id,
            topic.id,
            authenticatedUser,
            queryRunner,
          );
        }
      }

      // Commit transaction if all subjects processed successfully
      await queryRunner.commitTransaction();
      return true;
    } catch (error) {
      // Rollback transaction on any error
      await queryRunner.rollbackTransaction();
      throw new Error(`Failed to assign subjects to teacher: ${error.message}`);
    } finally {
      // Release query runner
      await queryRunner.release();
    }
  }

  /**
   * Helper method to assign topic and all its hierarchical content to a teacher
   * Reuses the same logic as assignTopicSubTopicDeepTopicToUser but for teachers
   */
  private async assignTopicSubTopicDeepTopicToTeacher(
    user_id: string,
    topic_id: number,
    authenticatedUser: AuthenticatedUser,
    queryRunner: any,
  ): Promise<void> {
    const topic = await queryRunner.manager.getRepository(Topic).findOne({
      where: { id: topic_id },
      relations: ['subject', 'subject.class'],
    });

    if (!topic) {
      throw new Error(`Topic with ID ${topic_id} not found`);
    }

    if (!topic.subject) {
      throw new Error('Topic does not have an associated subject');
    }

    const subjectId = topic.subject_id;
    const classId = topic.subject.class_id;
    const userUniversalId = (
      await queryRunner.manager
        .getRepository(User)
        .findOne({ where: { id: user_id } })
    )?.universal_id;

    const transactionalEnrollmentRepository = queryRunner.manager.getRepository(
      LocalUserClassEnrollment,
    );

    // Check if teacher already has topic enrollment
    const existingTopicEnrollment =
      await transactionalEnrollmentRepository.findOne({
        where: {
          user_id,
          school_id: authenticatedUser.school_id,
          class_id: classId,
          subject_id: subjectId,
          topic_id,
        },
      });

    // Create topic enrollment if it doesn't exist
    if (!existingTopicEnrollment) {
      const topicEnrollment = transactionalEnrollmentRepository.create({
        universal_id: userUniversalId,
        user_id,
        school_id: authenticatedUser.school_id,
        class_id: classId,
        subject_id: subjectId,
        topic_id,
      });
      await transactionalEnrollmentRepository.save(topicEnrollment);
    }

    // Get all sub-topics under this topic
    const subTopics = await queryRunner.manager.getRepository(SubTopic).find({
      where: { topic_id },
    });

    // Create sub-topic enrollments
    for (const subTopic of subTopics) {
      const existingSubTopicEnrollment =
        await transactionalEnrollmentRepository.findOne({
          where: {
            user_id,
            school_id: authenticatedUser.school_id,
            class_id: classId,
            subject_id: subjectId,
            topic_id,
            sub_topic_id: subTopic.id,
          },
        });

      if (!existingSubTopicEnrollment) {
        const subTopicEnrollment = transactionalEnrollmentRepository.create({
          universal_id: userUniversalId,
          user_id,
          school_id: authenticatedUser.school_id,
          class_id: classId,
          subject_id: subjectId,
          topic_id,
          sub_topic_id: subTopic.id,
        });
        await transactionalEnrollmentRepository.save(subTopicEnrollment);
      }

      // Get all deep-topics under this sub-topic
      const deepTopics = await queryRunner.manager
        .getRepository(DeepTopic)
        .find({
          where: { sub_topic_id: subTopic.id },
        });

      // Create deep-topic enrollments
      for (const deepTopic of deepTopics) {
        const existingDeepTopicEnrollment =
          await transactionalEnrollmentRepository.findOne({
            where: {
              user_id,
              school_id: authenticatedUser.school_id,
              class_id: classId,
              subject_id: subjectId,
              topic_id,
              sub_topic_id: subTopic.id,
              deep_topic_id: deepTopic.id,
            },
          });

        if (!existingDeepTopicEnrollment) {
          const deepTopicEnrollment = transactionalEnrollmentRepository.create({
            universal_id: userUniversalId,
            user_id,
            school_id: authenticatedUser.school_id,
            class_id: classId,
            subject_id: subjectId,
            topic_id,
            sub_topic_id: subTopic.id,
            deep_topic_id: deepTopic.id,
          });
          await transactionalEnrollmentRepository.save(deepTopicEnrollment);
        }
      }
    }
  }

  async assignSubjectToBatch(
    batch_id: string,
    subject_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
    assignAllContents?: boolean,
  ): Promise<boolean> {
    // Verify batch exists
    const batch = await this.batchRepository.findOne({
      where: { id: batch_id },
    });
    if (!batch) {
      throw new Error('Batch not found');
    }

    // Get all active students in the batch for the specific academic year
    const students =
      await this.userBatchEnrollmentService.getActiveStudentsInBatch(
        batch_id,
        academic_year,
      );

    if (!students || students.length === 0) {
      return true; // No students to assign
    }

    const subject = await this.subjectRepository.findOne({
      where: { id: subject_id },
      relations: ['class'],
    });
    if (!subject) {
      throw new Error('Subject not found');
    }

    // Assign subject to each student in the batch
    for (const user of students) {
      if (user.role && user.role.name === 'student') {
        try {
          await this.assignSubjectToUser(user.id, subject_id, authenticatedUser);
        } catch (error) {
          // If already enrolled in subject, proceed
          if (!error?.message?.toLowerCase().includes('already enrolled')) {
            console.warn(`Subject assignment notice for user ${user.id}: ${error?.message}`);
          }
        }

        // If assignAllContents is requested, assign all topics, subtopics and deep topics
        if (assignAllContents) {
          await this.assignAllSubjectContentsToStudent(
            user.id,
            subject_id,
            subject.class_id,
            authenticatedUser,
          );
        }
      }
    }
    return true;
  }

  async assignAllSubjectContentsToStudent(
    userId: string,
    subjectId: number,
    classId: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (!user) return;
    const universalId = user.universal_id;

    const topicRepository = this.enrollmentRepository.manager.getRepository(Topic);
    const subTopicRepository = this.enrollmentRepository.manager.getRepository(SubTopic);
    const deepTopicRepository = this.enrollmentRepository.manager.getRepository(DeepTopic);

    const topics = await topicRepository.find({
      where: { subject_id: subjectId },
    });

    for (const topic of topics) {
      const existingTopicEnrollment = await this.enrollmentRepository.findOne({
        where: {
          user_id: userId,
          school_id: authenticatedUser.school_id,
          class_id: classId,
          subject_id: subjectId,
          topic_id: topic.id,
          is_current: true,
        },
      });

      if (!existingTopicEnrollment) {
        const topicEnrollment = this.enrollmentRepository.create({
          universal_id: universalId,
          user_id: userId,
          school_id: authenticatedUser.school_id,
          class_id: classId,
          subject_id: subjectId,
          topic_id: topic.id,
          is_current: true,
        });
        await this.enrollmentRepository.save(topicEnrollment);
      }

      const subTopics = await subTopicRepository.find({
        where: { topic_id: topic.id },
      });

      for (const subTopic of subTopics) {
        const existingSubTopicEnrollment = await this.enrollmentRepository.findOne({
          where: {
            user_id: userId,
            school_id: authenticatedUser.school_id,
            class_id: classId,
            subject_id: subjectId,
            topic_id: topic.id,
            sub_topic_id: subTopic.id,
            is_current: true,
          },
        });

        if (!existingSubTopicEnrollment) {
          const subTopicEnrollment = this.enrollmentRepository.create({
            universal_id: universalId,
            user_id: userId,
            school_id: authenticatedUser.school_id,
            class_id: classId,
            subject_id: subjectId,
            topic_id: topic.id,
            sub_topic_id: subTopic.id,
            is_current: true,
          });
          await this.enrollmentRepository.save(subTopicEnrollment);
        }

        const deepTopics = await deepTopicRepository.find({
          where: { sub_topic_id: subTopic.id },
        });

        for (const deepTopic of deepTopics) {
          const existingDeepTopicEnrollment = await this.enrollmentRepository.findOne({
            where: {
              user_id: userId,
              school_id: authenticatedUser.school_id,
              class_id: classId,
              subject_id: subjectId,
              topic_id: topic.id,
              sub_topic_id: subTopic.id,
              deep_topic_id: deepTopic.id,
              is_current: true,
            },
          });

          if (!existingDeepTopicEnrollment) {
            const deepTopicEnrollment = this.enrollmentRepository.create({
              universal_id: universalId,
              user_id: userId,
              school_id: authenticatedUser.school_id,
              class_id: classId,
              subject_id: subjectId,
              topic_id: topic.id,
              sub_topic_id: subTopic.id,
              deep_topic_id: deepTopic.id,
              is_current: true,
            });
            await this.enrollmentRepository.save(deepTopicEnrollment);
          }
        }
      }
    }
  }

  async unAssignSubjectToUser(
    user_id: string,
    subject_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    const subject = await this.subjectRepository.findOne({
      where: { id: subject_id },
      relations: ['class'],
    });
    if (!subject) {
      throw new Error('Subject not found');
    }
    return this.enrollmentService.executeUnEnrollment({
      user_id,
      class_id: subject.class_id,
      subject_id,
      authenticatedUser,
      entityType: 'subject',
    });
  }

  async unAssignSubjectToBatch(
    batch_id: string,
    subject_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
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
      return true; // No students to unassign
    }
    for (const user of students) {
      if (user.role && user.role.name === 'student') {
        await this.unAssignSubjectToUser(
          user.id,
          subject_id,
          authenticatedUser,
        );
      }
    }
    return true;
  }
}
