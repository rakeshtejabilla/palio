import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';
import { AuthenticatedUser } from '../../common/types';
import { AccessControlService } from '../../common/services/access-control.service';
import { EnrollmentService } from '../../common/services/enrollment.service';
import { Topic } from '../../database/entities/local/topic.entity';
import { SubTopic } from '../../database/entities/local/sub-topic.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserBatchEnrollmentService } from '../user/user-batch-enrollment.service';

@Injectable()
export class DeepTopicsService {
  constructor(
    @InjectRepository(DeepTopic, 'local')
    private deepTopicRepository: Repository<DeepTopic>,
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

  async getAllDeepTopics(user: AuthenticatedUser): Promise<DeepTopic[]> {
    if (user.role === 'admin') {
      let query = this.deepTopicRepository.createQueryBuilder('deepTopic');

      // Apply school filtering for school admins
      query = this.accessControlService.applySchoolFiltering(
        query,
        user,
        'deepTopic',
      );

      return query.orderBy('deepTopic.created_at', 'DESC').getMany();
    }

    if (user.role === 'teacher') {
      // Teachers can only see deep-topics from subjects they are specifically assigned to
      return this.deepTopicRepository
        .createQueryBuilder('deepTopic')
        .innerJoin('deepTopic.subTopic', 'subTopic')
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
        .orderBy('deepTopic.created_at', 'DESC')
        .getMany();
    }

    if (user.role === 'student') {
      // Students can see deep-topics from subjects they are specifically enrolled in
      return this.deepTopicRepository
        .createQueryBuilder('deepTopic')
        .innerJoin('deepTopic.subTopic', 'subTopic')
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
        .orderBy('deepTopic.created_at', 'DESC')
        .getMany();
    }

    return [];
  }

  async getAllDeepTopicsBySubTopicId(
    sub_topic_id: number,
    user: AuthenticatedUser,
  ): Promise<DeepTopic[]> {
    if (user.role === 'admin') {
      // Admin can access all deep-topics, but apply school filtering
      let query = this.deepTopicRepository
        .createQueryBuilder('deepTopic')
        .where('deepTopic.sub_topic_id = :sub_topic_id', { sub_topic_id });

      // Apply school filtering for admin users
      query = this.accessControlService.applySchoolFiltering(
        query,
        user,
        'deepTopic',
      );

      return query.orderBy('deepTopic.created_at', 'DESC').getMany();
    }

    if (user.role === 'teacher') {
      // Teachers can only access deep-topics from subjects they are enrolled in
      return this.deepTopicRepository
        .createQueryBuilder('deepTopic')
        .innerJoin('deepTopic.subTopic', 'subTopic')
        .innerJoin('subTopic.topic', 'topic')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.subject_id = topic.subject_id',
        )
        .where('deepTopic.sub_topic_id = :sub_topic_id', { sub_topic_id })
        .andWhere('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.subject_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('deepTopic.created_at', 'DESC')
        .getMany();
    }

    if (user.role === 'student') {
      // Students can only access deep-topics they are specifically enrolled in
      return this.deepTopicRepository
        .createQueryBuilder('deepTopic')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.deep_topic_id = deepTopic.id',
        )
        .where('deepTopic.sub_topic_id = :sub_topic_id', { sub_topic_id })
        .andWhere('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.deep_topic_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('deepTopic.created_at', 'DESC')
        .getMany();
    }

    return [];
  }

  async assignDeepTopicToUser(
    user_id: string,
    deep_topic_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    // Fetch deep-topic to get sub_topic_id
    const deepTopic = await this.deepTopicRepository.findOne({
      where: { id: deep_topic_id },
    });
    if (!deepTopic) throw new Error('DeepTopic not found');
    const { sub_topic_id } = deepTopic;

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
      deep_topic_id,
      authenticatedUser,
      prerequisiteType: 'sub-topic',
      entityType: 'deep-topic',
    });
  }

  async assignDeepTopicToBatch(
    batch_id: string,
    deep_topic_id: number,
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
        await this.assignDeepTopicToUser(
          user.id,
          deep_topic_id,
          authenticatedUser,
        );
      }
    }
    return true;
  }

  async unAssignDeepTopicToUser(
    user_id: string,
    deep_topic_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    // Fetch deep-topic to get sub_topic_id
    const deepTopic = await this.deepTopicRepository.findOne({
      where: { id: deep_topic_id },
    });
    if (!deepTopic) throw new Error('DeepTopic not found');
    const { sub_topic_id } = deepTopic;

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
    return this.enrollmentService.executeUnEnrollment({
      user_id,
      class_id,
      subject_id: subject.id,
      topic_id,
      sub_topic_id,
      deep_topic_id,
      authenticatedUser,
      entityType: 'deep-topic',
    });
  }

  async unAssignDeepTopicToBatch(
    batch_id: string,
    deep_topic_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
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
        await this.unAssignDeepTopicToUser(
          user.id,
          deep_topic_id,
          authenticatedUser,
        );
      }
    }
    return true;
  }
}
