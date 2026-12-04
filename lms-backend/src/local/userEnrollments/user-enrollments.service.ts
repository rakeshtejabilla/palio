import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { User } from '../../database/entities/local/user.entity';
import { AuthenticatedUser } from '../../common/types';

@Injectable()
export class UserEnrollmentsService {
  constructor(
    @InjectRepository(LocalUserClassEnrollment, 'local')
    private enrollmentRepository: Repository<LocalUserClassEnrollment>,
  ) {}

  async getUserEnrollments(
    user_id: string,
    authenticatedUser: AuthenticatedUser,
  ): Promise<LocalUserClassEnrollment[]> {
    // Only admin or the user themselves can view enrollments
    if (
      authenticatedUser.role !== 'admin' &&
      authenticatedUser.id !== user_id
    ) {
      throw new ForbiddenException('Access denied to view enrollments');
    }

    return this.enrollmentRepository.find({
      where: {
        user_id,
        school_id: authenticatedUser.school_id,
      },
      order: { created_at: 'DESC' },
    });
  }

  async getEnrolledUsersByClassId(class_id: number): Promise<User[]> {
    const enrollments = await this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .distinctOn(['enrollment.user_id'])
      .leftJoinAndSelect('enrollment.user', 'user')
      .leftJoinAndSelect('user.role', 'role')
      .where('enrollment.class_id = :class_id', { class_id })
      .andWhere('enrollment.is_current = true')
      .orderBy('enrollment.user_id, enrollment.updated_at', 'DESC')
      .getMany();

    return enrollments.map((e) => e.user);
  }

  async getEnrolledUsersBySubjectId(subject_id: number): Promise<User[]> {
    const enrollments = await this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .distinctOn(['enrollment.user_id'])
      .leftJoinAndSelect('enrollment.user', 'user')
      .leftJoinAndSelect('user.role', 'role')
      .where('enrollment.subject_id = :subject_id', { subject_id })
      .andWhere('enrollment.is_current = true')
      .orderBy('enrollment.user_id, enrollment.updated_at', 'DESC')
      .getMany();

    return enrollments.map((e) => e.user);
  }

  async getEnrolledUsersByTopicId(topic_id: number): Promise<User[]> {
    const enrollments = await this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .distinctOn(['enrollment.user_id'])
      .leftJoinAndSelect('enrollment.user', 'user')
      .leftJoinAndSelect('user.role', 'role')
      .where('enrollment.topic_id = :topic_id', { topic_id })
      .andWhere('enrollment.is_current = true')
      .orderBy('enrollment.user_id, enrollment.updated_at', 'DESC')
      .getMany();

    return enrollments.map((e) => e.user);
  }

  async getEnrolledUsersBySubTopicId(sub_topic_id: number): Promise<User[]> {
    const enrollments = await this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .distinctOn(['enrollment.user_id'])
      .leftJoinAndSelect('enrollment.user', 'user')
      .leftJoinAndSelect('user.role', 'role')
      .where('enrollment.sub_topic_id = :sub_topic_id', { sub_topic_id })
      .andWhere('enrollment.is_current = true')
      .orderBy('enrollment.user_id, enrollment.updated_at', 'DESC')
      .getMany();

    return enrollments.map((e) => e.user);
  }

  async getEnrolledUsersByDeepTopicId(deep_topic_id: number): Promise<User[]> {
    const enrollments = await this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .distinctOn(['enrollment.user_id'])
      .leftJoinAndSelect('enrollment.user', 'user')
      .leftJoinAndSelect('user.role', 'role')
      .where('enrollment.deep_topic_id = :deep_topic_id', { deep_topic_id })
      .andWhere('enrollment.is_current = true')
      .orderBy('enrollment.user_id, enrollment.updated_at', 'DESC')
      .getMany();

    return enrollments.map((e) => e.user);
  }
}
