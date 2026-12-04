import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Topic } from '../../database/entities/local/topic.entity';
import { AuthenticatedUser } from '../../common/types';
import { AccessControlService } from '../../common/services/access-control.service';
import { EnrollmentService } from '../../common/services/enrollment.service';
import { LocalUserClassEnrollment } from 'src/database/entities/local/user-class-enrollment.entity';
import { User } from 'src/database/entities/local/user.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserBatchEnrollmentService } from '../user/user-batch-enrollment.service';

@Injectable()
export class TopicsService {
  constructor(
    @InjectRepository(Topic, 'local')
    private topicRepository: Repository<Topic>,
    @InjectRepository(LocalUserClassEnrollment, 'local')
    private enrollmentRepository: Repository<LocalUserClassEnrollment>,
    @InjectRepository(User, 'local')
    private userRepository: Repository<User>,
    @InjectRepository(Batch, 'local')
    private batchRepository: Repository<Batch>,
    private accessControlService: AccessControlService,
    private enrollmentService: EnrollmentService,
    private userBatchEnrollmentService: UserBatchEnrollmentService,
  ) {}

  async getAllTopics(user: AuthenticatedUser): Promise<Topic[]> {
    if (user.role === 'admin') {
      let query = this.topicRepository.createQueryBuilder('topic');

      // Apply school filtering for school admins
      query = this.accessControlService.applySchoolFiltering(
        query,
        user,
        'topic',
      );

      return query.orderBy('topic.created_at', 'DESC').getMany();
    }

    if (user.role === 'teacher') {
      // Teachers can only see topics from subjects they are specifically assigned to
      return this.topicRepository
        .createQueryBuilder('topic')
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
        .orderBy('topic.created_at', 'DESC')
        .getMany();
    }

    if (user.role === 'student') {
      // Students can see topics from subjects they are specifically enrolled in
      return this.topicRepository
        .createQueryBuilder('topic')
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
        .orderBy('topic.created_at', 'DESC')
        .getMany();
    }
  }

  async getTopicsBySubjectId(
    subject_id: number,
    user: AuthenticatedUser,
  ): Promise<Topic[]> {
    if (user.role === 'admin') {
      // Admin can access all topics, but apply school filtering
      let query = this.topicRepository
        .createQueryBuilder('topic')
        .where('topic.subject_id = :subject_id', { subject_id });

      // Apply school filtering for admin users
      query = this.accessControlService.applySchoolFiltering(
        query,
        user,
        'topic',
      );

      return query.orderBy('topic.created_at', 'DESC').getMany();
    }

    if (user.role === 'teacher') {
      // Teachers can only access topics from subjects they are enrolled in
      return this.topicRepository
        .createQueryBuilder('topic')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.subject_id = topic.subject_id',
        )
        .where('topic.subject_id = :subject_id', { subject_id })
        .andWhere('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.subject_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('topic.created_at', 'DESC')
        .getMany();
    }

    if (user.role === 'student') {
      // Students can only access topics they are specifically enrolled in
      return this.topicRepository
        .createQueryBuilder('topic')
        .innerJoin(
          'user_class_enrollment',
          'enrollment',
          'enrollment.topic_id = topic.id',
        )
        .where('topic.subject_id = :subject_id', { subject_id })
        .andWhere('enrollment.user_id = :user_id', { user_id: user.id })
        .andWhere('enrollment.school_id = :school_id', {
          school_id: user.school_id,
        })
        .andWhere('enrollment.topic_id IS NOT NULL')
        .andWhere('enrollment.is_current = :is_current', { is_current: true })
        .orderBy('topic.created_at', 'DESC')
        .getMany();
    }

    return [];
  }

  async assignTopicToUser(
    user_id: string,
    topic_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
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
      authenticatedUser,
      prerequisiteType: 'subject',
      entityType: 'topic',
    });
  }

  async assignTopicToBatch(
    batch_id: string,
    topic_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    const batch = await this.batchRepository.findOne({
      where: { id: batch_id },
    });
    if (!batch) {
      throw new Error('Batch not found');
    }

    // Get all active students in this batch for the specific academic year
    const students =
      await this.userBatchEnrollmentService.getActiveStudentsInBatch(
        batch_id,
        academic_year,
      );

    if (!students || students.length === 0) {
      return true; // No students enrolled
    }

    for (const user of students) {
      if (user && user.role && user.role.name === 'student') {
        await this.assignTopicToUser(user.id, topic_id, authenticatedUser);
      }
    }
    return true;
  }

  async assignTopicSubTopicDeepTopicToUser(
    user_id: string,
    topic_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    if (!['admin', 'teacher'].includes(authenticatedUser.role)) {
      throw new ForbiddenException(
        'Only admin and teachers can assign complete topic access to students',
      );
    }

    const topic = await this.topicRepository.findOne({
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

    const user = await this.userRepository.findOne({
      where: { id: user_id },
      relations: ['role'],
    });

    if (!user || user.role.name !== 'student') {
      throw new Error('Only students can be assigned topics');
    }

    // Check if student is enrolled in the class first
    const classEnrollment = await this.enrollmentRepository.findOne({
      where: {
        user_id,
        school_id: authenticatedUser.school_id,
        class_id: classId,
      },
    });

    if (!classEnrollment) {
      throw new Error('Student must be enrolled in the class first');
    }

    const subjectEnrollment = await this.enrollmentRepository.findOne({
      where: {
        user_id,
        school_id: authenticatedUser.school_id,
        class_id: classId,
        subject_id: subjectId,
      },
    });

    if (!subjectEnrollment) {
      throw new Error('Student must be enrolled in the subject first');
    }

    const existingTopicEnrollment = await this.enrollmentRepository.findOne({
      where: {
        user_id,
        school_id: authenticatedUser.school_id,
        class_id: classId,
        subject_id: subjectId,
        topic_id,
      },
    });

    if (existingTopicEnrollment) {
      throw new Error('Student is already enrolled in to this topic');
    }

    const userUniversalId = user.universal_id;

    // Start transaction to ensure atomicity
    const queryRunner =
      this.enrollmentRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const transactionalEnrollmentRepository =
        queryRunner.manager.getRepository(LocalUserClassEnrollment);

      const topicEnrollment = transactionalEnrollmentRepository.create({
        universal_id: userUniversalId,
        user_id,
        school_id: authenticatedUser.school_id,
        class_id: classId,
        subject_id: subjectId,
        topic_id,
      });
      await transactionalEnrollmentRepository.save(topicEnrollment);

      // 1. Get all sub-topics under this topic
      const subTopicRepository = queryRunner.manager.getRepository('SubTopic');
      const deepTopicRepository =
        queryRunner.manager.getRepository('DeepTopic');
      const subTopics = await subTopicRepository.find({
        where: { topic_id },
      });

      // 2. Create sub-topic enrollments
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

        // 3. Get all deep-topics under this sub-topic
        const deepTopics = await deepTopicRepository.find({
          where: { sub_topic_id: subTopic.id },
        });

        // 4. Create deep-topic enrollments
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
            const deepTopicEnrollment =
              transactionalEnrollmentRepository.create({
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

      // Commit transaction
      await queryRunner.commitTransaction();
      return true;
    } catch (error) {
      // Rollback transaction on error
      await queryRunner.rollbackTransaction();
      throw new Error(
        `Failed to assign complete topic access: ${error.message}`,
      );
    } finally {
      // Release query runner
      await queryRunner.release();
    }
  }

  async assignTopicSubTopicDeepTopicToBatch(
    batch_id: string,
    topic_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    const batch = await this.batchRepository.findOne({
      where: { id: batch_id },
    });

    if (!batch) {
      throw new Error('Batch not found');
    }

    // Get all active students in this batch for the specific academic year
    const students =
      await this.userBatchEnrollmentService.getActiveStudentsInBatch(
        batch_id,
        academic_year,
      );

    if (!students || students.length === 0) {
      return true; // No students enrolled
    }

    for (const user of students) {
      if (user && user.role && user.role.name === 'student') {
        await this.assignTopicSubTopicDeepTopicToUser(
          user.id,
          topic_id,
          authenticatedUser,
        );
      }
    }

    return true;
  }

  async unAssignTopicToUser(
    user_id: string,
    topic_id: number,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    // Fetch topic to get subject_id
    const topic = await this.topicRepository.findOne({
      where: { id: topic_id },
      relations: ['subject'],
    });
    if (!topic) throw new Error('Topic not found');
    const { subject } = topic;
    if (!subject) throw new Error('Subject not found for the topic');
    const { class_id } = subject;

    // Use enrollmentService to remove topic enrollment
    return this.enrollmentService.executeUnEnrollment({
      user_id,
      class_id,
      subject_id: subject.id,
      topic_id,
      authenticatedUser,
      entityType: 'topic',
    });
  }

  async unAssignTopicToBatch(
    batch_id: string,
    topic_id: number,
    academic_year: string,
    authenticatedUser: AuthenticatedUser,
  ): Promise<boolean> {
    const batch = await this.batchRepository.findOne({
      where: { id: batch_id },
    });
    if (!batch) {
      throw new Error('Batch not found');
    }

    // Get all active students in this batch for the specific academic year
    const students =
      await this.userBatchEnrollmentService.getActiveStudentsInBatch(
        batch_id,
        academic_year,
      );

    if (!students || students.length === 0) {
      return true; // No students enrolled
    }

    for (const user of students) {
      if (user && user.role && user.role.name === 'student') {
        await this.unAssignTopicToUser(user.id, topic_id, authenticatedUser);
      }
    }
    return true;
  }
}
