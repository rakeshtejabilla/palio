import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SubTopic } from '../../database/entities/local/sub-topic.entity';
import { AuthenticatedUser } from '../../common/types';
import { AccessControlService } from '../../common/services/access-control.service';
import { EnrollmentService } from '../../common/services/enrollment.service';
import { Topic } from '../../database/entities/local/topic.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserBatchEnrollmentService } from '../user/user-batch-enrollment.service';

@Injectable()
export class SubTopicsService {
  constructor(
    @InjectRepository(SubTopic, 'local')
    private subTopicRepository: Repository<SubTopic>,
    @InjectRepository(Topic, 'local')
    private topicRepository: Repository<Topic>,
    @InjectRepository(Batch, 'local')
    private batchRepository: Repository<Batch>,
    private accessControlService: AccessControlService,
    private enrollmentService: EnrollmentService,
    private userBatchEnrollmentService: UserBatchEnrollmentService,
  ) {}

  async getAllSubTopics(user: AuthenticatedUser): Promise<SubTopic[]> {
    if (user.role === 'admin') {
      let query = this.subTopicRepository.createQueryBuilder('subTopic');

      // Apply school filtering for school admins
      query = this.accessControlService.applySchoolFiltering(
        query,
        user,
        'subTopic',
      );

      return query.orderBy('subTopic.created_at', 'DESC').getMany();
    }

    if (user.role === 'teacher') {
      // Teachers can only see sub-topics from subjects they are specifically assigned to
      return this.subTopicRepository
        .createQueryBuilder('subTopic')
        .innerJoin('subTopic.topic', 'topic')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.subject_id = topic.subject_id',
        )
        .where('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.subject_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('subTopic.created_at', 'DESC')
        .getMany();
    }

    if (user.role === 'student') {
      // Students can see sub-topics from subjects they are specifically enrolled in
      return this.subTopicRepository
        .createQueryBuilder('subTopic')
        .innerJoin('subTopic.topic', 'topic')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.subject_id = topic.subject_id',
        )
        .where('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.subject_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('subTopic.created_at', 'DESC')
        .getMany();
    }

    return [];
  }

  async getAllSubTopicsByTopicId(
    topic_id: number,
    user: AuthenticatedUser,
  ): Promise<SubTopic[]> {
    if (user.role === 'admin') {
      // Admin can access all sub-topics, but apply school filtering
      let query = this.subTopicRepository
        .createQueryBuilder('subTopic')
        .where('subTopic.topic_id = :topic_id', { topic_id });

      // Apply school filtering for admin users
      query = this.accessControlService.applySchoolFiltering(
        query,
        user,
        'subTopic',
      );

      return query.orderBy('subTopic.created_at', 'DESC').getMany();
    }

    if (user.role === 'teacher') {
      // Teachers can only access sub-topics from subjects they are enrolled in
      return this.subTopicRepository
        .createQueryBuilder('subTopic')
        .innerJoin('subTopic.topic', 'topic')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.subject_id = topic.subject_id',
        )
        .where('subTopic.topic_id = :topic_id', { topic_id })
        .andWhere('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.subject_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('subTopic.created_at', 'DESC')
        .getMany();
    }

    if (user.role === 'student') {
      // Students can only access sub-topics they are specifically enrolled in
      return this.subTopicRepository
        .createQueryBuilder('subTopic')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.sub_topic_id = subTopic.id',
        )
        .where('subTopic.topic_id = :topic_id', { topic_id })
        .andWhere('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.sub_topic_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('subTopic.created_at', 'DESC')
        .getMany();
    }

    return [];
  }

  async assignSubTopicToUser(
    user_id: string,
    sub_topic_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    // Fetch sub-topic to get topic_id
    const subTopic = await this.subTopicRepository.findOne({
      where: { id: sub_topic_id },
    });
    if (!subTopic) throw new Error('SubTopic not found');
    const { topic_id } = subTopic;

    // Fetch topic to get subject_id
    const topic = await this.topicRepository.findOne({
      where: { id: topic_id },
      relations: ['subject'],
    });
    if (!topic) throw new Error('Topic not found');
    const { subject } = topic;

    // Fetch subject to get class_id
    if (!subject) throw new Error('Subject not found for the topic');
    const { class_id } = subject;

    return this.enrollmentService.executeEnrollment({
      user_id,
      class_id,
      subject_id: subject.id,
      topic_id,
      sub_topic_id,
      authenticatedUser,
      prerequisiteType: 'topic',
      entityType: 'sub-topic',
    });
  }

  async assignSubTopicToBatch(
    batch_id: string,
    sub_topic_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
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

    for (const user of students) {
      if (user.role && user.role.name === 'student') {
        await this.assignSubTopicToUser(
          user.id,
          sub_topic_id,
          authenticatedUser,
        );
      }
    }
    return true;
  }

  async unAssignSubTopicToUser(
    user_id: string,
    sub_topic_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    // Fetch sub-topic to get topic_id
    const subTopic = await this.subTopicRepository.findOne({
      where: { id: sub_topic_id },
    });
    if (!subTopic) throw new Error('SubTopic not found');
    const { topic_id } = subTopic;

    // Fetch topic to get subject_id
    const topic = await this.topicRepository.findOne({
      where: { id: topic_id },
      relations: ['subject'],
    });
    if (!topic) throw new Error('Topic not found');
    const { subject } = topic;
    if (!subject) throw new Error('Subject not found for the topic');
    const { class_id } = subject;

    // Use enrollmentService to remove sub-topic enrollment
    return this.enrollmentService.executeUnEnrollment({
      user_id,
      class_id,
      subject_id: subject.id,
      topic_id,
      sub_topic_id,
      authenticatedUser,
      entityType: 'sub-topic',
    });
  }

  async unAssignSubTopicToBatch(
    batch_id: string,
    sub_topic_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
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
      return true; // No students to unassign
    }

    for (const user of students) {
      if (user.role && user.role.name === 'student') {
        await this.unAssignSubTopicToUser(
          user.id,
          sub_topic_id,
          authenticatedUser,
        );
      }
    }
    return true;
  }
}
