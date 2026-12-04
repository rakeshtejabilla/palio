import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { AuthenticatedUser } from '../types';

// Type definitions for better type safety
type EntityType = 'topic' | 'subject' | 'class';
type ParentEntityType = 'subject' | 'topic' | 'sub-topic';
type StudentEnrollmentEntityType =
  | 'class'
  | 'subject'
  | 'topic'
  | 'sub_topic'
  | 'deep_topic';
type TeacherEntityType = 'topic' | 'subTopic' | 'deepTopic';

export interface AccessControlParams {
  user: AuthenticatedUser;
  entityType: EntityType;
  entityId?: number;
  parentEntityType?: ParentEntityType;
  parentEntityId?: number;
}

@Injectable()
export class AccessControlService {
  constructor(
    @InjectRepository(LocalUserClassEnrollment, 'local')
    private enrollmentRepository: Repository<LocalUserClassEnrollment>,
  ) {}

  /**
   * Get user enrollments (private helper method)
   */
  private async getUserEnrollments(
    user: AuthenticatedUser,
    requiredRole?: string,
  ): Promise<LocalUserClassEnrollment[]> {
    if (requiredRole && user.role !== requiredRole) {
      throw new Error(`This method is only for ${requiredRole}s`);
    }

    return this.enrollmentRepository.find({
      where: {
        user_id: user.id,
        school_id: user.school_id,
      },
    });
  }

  /**
   * Get assigned subject IDs for a teacher
   */
  async getTeacherAssignedSubjectIds(
    user: AuthenticatedUser,
  ): Promise<number[]> {
    const enrollments = await this.getUserEnrollments(user, 'teacher');
    return enrollments
      .filter((enrollment) => enrollment.subject_id !== null)
      .map((enrollment) => enrollment.subject_id);
  }

  /**
   * Get assigned class IDs for a teacher
   */
  async getTeacherAssignedClassIds(user: AuthenticatedUser): Promise<number[]> {
    const enrollments = await this.getUserEnrollments(user, 'teacher');
    return [...new Set(enrollments.map((enrollment) => enrollment.class_id))];
  }

  /**
   * Get enrolled class IDs for a student
   */
  async getStudentEnrolledClassIds(user: AuthenticatedUser): Promise<number[]> {
    const enrollments = await this.getUserEnrollments(user, 'student');
    return [...new Set(enrollments.map((enrollment) => enrollment.class_id))];
  }

  /**
   * Generic method to check if teacher has access to any entity through subject assignment
   */
  private async validateTeacherEntityAccess(
    user: AuthenticatedUser,
    entityType: TeacherEntityType,
    entityId: number,
  ): Promise<void> {
    let query = this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .innerJoin('enrollment.class', 'class')
      .innerJoin('class.subjects', 'subject')
      .innerJoin('subject.topics', 'topic');

    // Add appropriate joins based on entity type
    switch (entityType) {
      case 'topic':
        query = query.andWhere('topic.id = :entity_id', {
          entity_id: entityId,
        });
        break;
      case 'subTopic':
        query = query
          .innerJoin('topic.subTopics', 'subTopic')
          .andWhere('subTopic.id = :entity_id', {
            entity_id: entityId,
          });
        break;
      case 'deepTopic':
        query = query
          .innerJoin('topic.subTopics', 'subTopic')
          .innerJoin('subTopic.deepTopics', 'deepTopic')
          .andWhere('deepTopic.id = :entity_id', {
            entity_id: entityId,
          });
        break;
    }

    const hasAccess = await query
      .where('enrollment.user_id = :user_id', { user_id: user.id })
      .andWhere('enrollment.school_id = :school_id', {
        school_id: user.school_id,
      })
      .andWhere('enrollment.subject_id = subject.id')
      .getOne();

    if (!hasAccess) {
      const entityName = entityType.replace(/([A-Z])/g, '-$1').toLowerCase();
      throw new ForbiddenException(
        `You do not have access to this ${entityName}`,
      );
    }
  }

  /**
   * Check if teacher has access to a specific topic through subject assignment
   */
  async validateTeacherTopicAccess(
    user: AuthenticatedUser,
    topic_id: number,
  ): Promise<void> {
    return this.validateTeacherEntityAccess(user, 'topic', topic_id);
  }

  /**
   * Check if teacher has access to a specific sub-topic through subject assignment
   */
  async validateTeacherSubTopicAccess(
    user: AuthenticatedUser,
    sub_topic_id: number,
  ): Promise<void> {
    return this.validateTeacherEntityAccess(user, 'subTopic', sub_topic_id);
  }

  /**
   * Check if teacher has access to a specific deep-topic through subject assignment
   */
  async validateTeacherDeepTopicAccess(
    user: AuthenticatedUser,
    deep_topic_id: number,
  ): Promise<void> {
    return this.validateTeacherEntityAccess(user, 'deepTopic', deep_topic_id);
  }

  /**
   * Validate if a subject exists in the school
   */
  async validateSubjectExists(
    user: AuthenticatedUser,
    subjectId: number,
  ): Promise<void> {
    const subjectExists = await this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .innerJoin('enrollment.class', 'class')
      .innerJoin('class.subjects', 'subject')
      .where('enrollment.school_id = :school_id', { school_id: user.school_id })
      .andWhere('subject.id = :subject_id', { subject_id: subjectId })
      .getOne();

    if (!subjectExists) {
      throw new ForbiddenException('Subject not found in this school');
    }
  }

  /**
   * Check if student has specific enrollment for an entity
   */
  async validateStudentEnrollment(
    user: AuthenticatedUser,
    entityType: StudentEnrollmentEntityType,
    entityId: number,
  ): Promise<void> {
    const baseCriteria = {
      user_id: user.id,
      school_id: user.school_id,
    };

    // Map entity types to their corresponding database field names
    const entityFieldMap: Record<StudentEnrollmentEntityType, string> = {
      class: 'class_id',
      subject: 'subject_id',
      topic: 'topic_id',
      sub_topic: 'sub_topic_id',
      deep_topic: 'deep_topic_id',
    };

    const criteria = {
      ...baseCriteria,
      [entityFieldMap[entityType]]: entityId,
    };

    const hasAccess = await this.enrollmentRepository.findOne({
      where: criteria,
    });

    if (!hasAccess) {
      throw new ForbiddenException(
        `You do not have access to this ${entityType.replace('_', '-')}`,
      );
    }
  }

  /**
   * Apply school-level filtering to a query builder for admin users
   */
  applySchoolFiltering<T>(
    query: SelectQueryBuilder<T>,
    user: AuthenticatedUser,
    entityPath: string,
    classPath: string = 'class',
  ): SelectQueryBuilder<T> {
    if (user.role === 'admin' && user.school_id) {
      // Handle different entity relationship paths
      if (entityPath === 'topic') {
        return query
          .innerJoin(`${entityPath}.subject`, 'subject')
          .innerJoin('subject.class', classPath)
          .andWhere(`${classPath}.school_id = :school_id`, {
            school_id: user.school_id,
          });
      } else if (entityPath === 'subTopic') {
        return query
          .innerJoin(`${entityPath}.topic`, 'topic')
          .innerJoin('topic.subject', 'subject')
          .innerJoin('subject.class', classPath)
          .andWhere(`${classPath}.school_id = :school_id`, {
            school_id: user.school_id,
          });
      } else if (entityPath === 'deepTopic') {
        return query
          .innerJoin(`${entityPath}.subTopic`, 'subTopic')
          .innerJoin('subTopic.topic', 'topic')
          .innerJoin('topic.subject', 'subject')
          .innerJoin('subject.class', classPath)
          .andWhere(`${classPath}.school_id = :school_id`, {
            school_id: user.school_id,
          });
      } else if (entityPath === 'practiceQuestion') {
        return query
          .innerJoin(`${entityPath}.deepTopic`, 'deepTopic')
          .innerJoin('deepTopic.subTopic', 'subTopic')
          .innerJoin('subTopic.topic', 'topic')
          .innerJoin('topic.subject', 'subject')
          .innerJoin('subject.class', classPath)
          .andWhere(`${classPath}.school_id = :school_id`, {
            school_id: user.school_id,
          });
      } else if (entityPath === 'subject') {
        return query
          .innerJoin(`${entityPath}.class`, classPath)
          .andWhere(`${classPath}.school_id = :school_id`, {
            school_id: user.school_id,
          });
      }
      // Default path for entities that have direct subject relationship
      return query
        .innerJoin(`${entityPath}.subject`, 'subject')
        .innerJoin('subject.class', classPath)
        .andWhere(`${classPath}.school_id = :school_id`, {
          school_id: user.school_id,
        });
    }
    return query;
  }

  /**
   * Comprehensive access validation that handles all entity types and user roles
   */
  async validateAccess(params: AccessControlParams): Promise<void> {
    const { user, entityType, entityId, parentEntityType, parentEntityId } =
      params;

    // Super admin and school admin have broader access, but still validate entity exists
    if (user.role === 'admin') {
      // Validate that the entity actually exists
      if (entityType === 'subject' && entityId) {
        await this.validateSubjectExists(user, entityId);
      }
      return; // Other admin access is handled at query level
    }

    if (user.role === 'teacher') {
      // Teacher hierarchical access - they can access all content under their assigned subjects
      if (entityType === 'topic' && entityId) {
        await this.validateTeacherTopicAccess(user, entityId);
      } else if (parentEntityType === 'topic' && parentEntityId) {
        // For sub-topics and deep-topics, validate through parent topic
        await this.validateTeacherTopicAccess(user, parentEntityId);
      }
      return;
    }

    if (user.role === 'student') {
      // Student granular access - they need specific enrollment
      if (entityType === 'topic' && entityId) {
        await this.validateStudentEnrollment(user, 'topic', entityId);
      } else if (entityType === 'subject' && entityId) {
        await this.validateStudentEnrollment(user, 'subject', entityId);
      } else if (parentEntityType && parentEntityId) {
        // For nested entities, validate parent access
        await this.validateStudentEnrollment(
          user,
          parentEntityType as any,
          parentEntityId,
        );
      }
      return;
    }

    throw new ForbiddenException('Invalid user role');
  }
}
