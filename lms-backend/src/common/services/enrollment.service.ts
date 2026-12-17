import {
  Injectable,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { Subject } from '../../database/entities/local/subject.entity';
import { User } from '../../database/entities/local/user.entity';
import { AuthenticatedUser } from '../../common/types';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectRepository(LocalUserClassEnrollment, 'local')
    private enrollmentRepository: Repository<LocalUserClassEnrollment>,
    @InjectRepository(Subject, 'local')
    private subjectRepository: Repository<Subject>,
    @InjectRepository(User, 'local')
    private userRepository: Repository<User>,
  ) {}

  /**
   * Check if user has required permissions for enrollment operations
   */
  validateEnrollmentPermissions(
    authenticatedUser: AuthenticatedUser,
    allowedRoles: string[] = ['admin', 'teacher'],
    operation: string = 'enrollment',
  ): void {
    if (!allowedRoles.includes(authenticatedUser.role)) {
      throw new ForbiddenException(
        `Only ${allowedRoles.join(' and ')} can perform ${operation}`,
      );
    }
  }

  /**
   * Validate if subject belongs to the specified class
   */
  async validateSubjectBelongsToClass(
    subject_id: number,
    class_id: number,
    school_id: string,
  ): Promise<void> {
    const subject = await this.subjectRepository
      .createQueryBuilder('subject')
      .innerJoin('subject.class', 'class')
      .where('subject.id = :subject_id', { subject_id })
      .andWhere('subject.class_id = :class_id', { class_id })
      .andWhere('class.school_id = :school_id', { school_id })
      .getOne();

    if (!subject) {
      throw new BadRequestException(
        `Subject ID ${subject_id} does not belong to Class ID ${class_id} in your school. Please check your class/subject combination.`,
      );
    }
  }

  /**
   * Check if enrollment already exists
   */
  async checkExistingEnrollment(
    criteria: Partial<LocalUserClassEnrollment>,
    school_id: string,
  ): Promise<LocalUserClassEnrollment | null> {
    return this.enrollmentRepository.findOne({
      where: { ...criteria, school_id, is_current: Not(false) },
    });
  }

  /**
   * Create enrollment record (prevents duplicate active enrollments)
   */
  async createEnrollment(
    enrollmentData: Partial<LocalUserClassEnrollment>,
  ): Promise<LocalUserClassEnrollment> {
    // Check for existing active enrollment with same criteria
    const criteria: Partial<LocalUserClassEnrollment> = {
      user_id: enrollmentData.user_id,
      school_id: enrollmentData.school_id,
      class_id: enrollmentData.class_id,
      subject_id: enrollmentData.subject_id,
      topic_id: enrollmentData.topic_id,
      sub_topic_id: enrollmentData.sub_topic_id,
      deep_topic_id: enrollmentData.deep_topic_id,
      is_current: true,
    };
    const existing = await this.enrollmentRepository.findOne({
      where: criteria,
    });
    if (existing) {
      throw new BadRequestException('Duplicate active enrollment detected.');
    }
    const enrollment = this.enrollmentRepository.create(enrollmentData);
    return this.enrollmentRepository.save(enrollment);
  }

  /**
   * Get user's actual universal_id from User entity
   */
  async getUserUniversalId(user_id: string): Promise<string> {
    const user = await this.userRepository.findOne({
      where: { id: user_id },
      select: ['universal_id'],
    });

    if (!user) {
      throw new BadRequestException(`User with ID ${user_id} not found`);
    }

    return user.universal_id;
  }

  /**
   * Check prerequisite enrollment (e.g., must be enrolled in class before subject)
   */
  async checkPrerequisiteEnrollment(
    user_id: string,
    school_id: string,
    class_id: number,
    subject_id?: number,
    topic_id?: number,
    prerequisiteType: 'class' | 'subject' | 'topic' | 'sub-topic' = 'class',
  ): Promise<void> {
    const criteria: Partial<LocalUserClassEnrollment> = {
      user_id,
      class_id,
    };

    let errorMessage = '';

    switch (prerequisiteType) {
      case 'class':
        errorMessage = 'User must be enrolled in the class first';
        break;
      case 'subject':
        criteria.subject_id = subject_id;
        errorMessage = 'User must be enrolled in the subject first';
        break;
      case 'topic':
        criteria.subject_id = subject_id;
        criteria.topic_id = topic_id;
        errorMessage = 'User must be enrolled in the topic first';
        break;
      case 'sub-topic':
        criteria.subject_id = subject_id;
        criteria.topic_id = topic_id;
        errorMessage = 'User must be enrolled in the sub-topic first';
        break;
    }

    const prerequisiteEnrollment = await this.checkExistingEnrollment(
      criteria,
      school_id,
    );

    if (!prerequisiteEnrollment) {
      throw new Error(errorMessage);
    }
  }

  /**
   * Validate that enrollment doesn't already exist
   */
  async validateUniqueEnrollment(
    criteria: Partial<LocalUserClassEnrollment>,
    school_id: string,
    errorMessage: string,
  ): Promise<void> {
    const existingEnrollment = await this.checkExistingEnrollment(
      criteria,
      school_id,
    );

    if (existingEnrollment) {
      throw new Error(errorMessage);
    }
  }

  /**
   * Execute enrollment with all validations
   */
  async executeEnrollment({
    user_id,
    class_id,
    subject_id,
    topic_id,
    sub_topic_id,
    deep_topic_id,
    authenticatedUser,
    // userType = 'student',
    allowedRoles = ['admin', 'teacher'],
    prerequisiteType,
    entityType,
  }: {
    user_id: string;
    class_id: number;
    subject_id?: number;
    topic_id?: number;
    sub_topic_id?: number;
    deep_topic_id?: number;
    authenticatedUser: AuthenticatedUser;
    // userType?: 'student' | 'teacher';
    allowedRoles?: string[];
    prerequisiteType?: 'class' | 'subject' | 'topic' | 'sub-topic';
    entityType: string;
  }): Promise<boolean> {
    // 1. Validate permissions
    this.validateEnrollmentPermissions(
      authenticatedUser,
      allowedRoles,
      `${entityType} assignment`,
    );

    // 2. Validate class/subject combination if assigning a subject
    if (subject_id && entityType === 'subject') {
      await this.validateSubjectBelongsToClass(
        subject_id,
        class_id,
        authenticatedUser.school_id,
      );
    }

    // 3. Check prerequisite enrollment if specified
    if (prerequisiteType) {
      await this.checkPrerequisiteEnrollment(
        user_id,
        authenticatedUser.school_id,
        class_id,
        subject_id,
        topic_id,
        prerequisiteType,
      );
    }

    // 4. Validate unique enrollment
    const enrollmentCriteria: Partial<LocalUserClassEnrollment> = {
      user_id,
      class_id,
    };
    if (subject_id) enrollmentCriteria.subject_id = subject_id;
    if (topic_id) enrollmentCriteria.topic_id = topic_id;
    if (sub_topic_id) enrollmentCriteria.sub_topic_id = sub_topic_id;
    if (deep_topic_id) enrollmentCriteria.deep_topic_id = deep_topic_id;

    await this.validateUniqueEnrollment(
      enrollmentCriteria,
      authenticatedUser.school_id,
      // `${userType === 'teacher' ? 'Teacher' : 'Student'}
      `Already enrolled in this ${entityType}`,
    );

    // 5. Get user's actual universal_id and create enrollment
    const userUniversalId = await this.getUserUniversalId(user_id);

    const enrollmentData: Partial<LocalUserClassEnrollment> = {
      universal_id: userUniversalId,
      user_id,
      school_id: authenticatedUser.school_id,
      class_id,
      subject_id,
      topic_id,
      sub_topic_id,
      deep_topic_id,
    };

    await this.createEnrollment(enrollmentData);
    return true;
  }

  /**
   * Remove enrollment for a user and deep topic (soft delete or mark inactive)
   */
  async removeEnrollment({
    user_id,
    class_id,
    subject_id,
    topic_id,
    sub_topic_id,
    deep_topic_id,
    authenticatedUser,
    entityType,
  }: {
    user_id: string;
    class_id?: number;
    subject_id?: number;
    topic_id?: number;
    sub_topic_id?: number;
    deep_topic_id?: number;
    authenticatedUser: AuthenticatedUser;
    entityType: string;
  }): Promise<boolean> {
    // ➤ Permissions were already validated in executeUnEnrollment. Do NOT validate here.

    // Build base criteria
    const criteria: Partial<LocalUserClassEnrollment> = {
      user_id,
      is_current: true,
      school_id: authenticatedUser.school_id,
    };

    if (class_id) criteria.class_id = class_id;
    if (subject_id) criteria.subject_id = subject_id;
    if (topic_id) criteria.topic_id = topic_id;
    if (sub_topic_id) criteria.sub_topic_id = sub_topic_id;
    if (deep_topic_id) criteria.deep_topic_id = deep_topic_id;

    // Fetch all active enrollments matching this level
    const enrollments = await this.enrollmentRepository.find({
      where: criteria,
    });

    if (!enrollments.length) {
      return false;
    }

    // Soft delete all returned enrollments
    for (const e of enrollments) {
      e.is_current = false;
      e.end_date = new Date();
      e.sync_status = 'pending';
    }
    await this.enrollmentRepository.save(enrollments);

    // -------------------------------
    // CLEAN, SAFE CASCADE RULES
    // -------------------------------
    const cascadeMap: Record<string, string[]> = {
      class: ['subject', 'topic', 'sub-topic', 'deep-topic'],
      subject: ['topic', 'sub-topic', 'deep-topic'],
      topic: ['sub-topic', 'deep-topic'],
      'sub-topic': ['deep-topic'],
      'deep-topic': [], // stops here (no recursion)
    };

    const nextLevels = cascadeMap[entityType] ?? [];

    // Recurse child levels (safe, no infinite loops)
    for (const level of nextLevels) {
      await this.removeEnrollment({
        user_id,
        class_id,
        subject_id,
        topic_id,
        sub_topic_id,
        deep_topic_id,
        authenticatedUser,
        entityType: level,
      });
    }

    return true;
  }

  /**
   * Execute un-enrollment with all validations and error handling
   */
  async executeUnEnrollment({
    user_id,
    class_id,
    subject_id,
    topic_id,
    sub_topic_id,
    deep_topic_id,
    authenticatedUser,
    allowedRoles = ['admin', 'teacher'],
    entityType,
  }: {
    user_id: string;
    class_id: number;
    subject_id?: number;
    topic_id?: number;
    sub_topic_id?: number;
    deep_topic_id?: number;
    authenticatedUser: AuthenticatedUser;
    allowedRoles?: string[];
    entityType: string;
  }): Promise<boolean> {
    // Validate permissions only once here
    this.validateEnrollmentPermissions(
      authenticatedUser,
      allowedRoles,
      `${entityType} unassignment`,
    );

    // Run in transaction so rollback is safe
    return await this.enrollmentRepository.manager.transaction(async () => {
      await this.removeEnrollment({
        user_id,
        class_id,
        subject_id,
        topic_id,
        sub_topic_id,
        deep_topic_id,
        authenticatedUser,
        entityType,
      });

      return true;
    });
  }
}
