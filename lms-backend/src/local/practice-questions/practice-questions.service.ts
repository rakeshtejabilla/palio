import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PracticeQuestion } from '../../database/entities/local/practice-question.entity';
import { AuthenticatedUser } from '../../common/types';
import { AccessControlService } from '../../common/services/access-control.service';

@Injectable()
export class PracticeQuestionsService {
  constructor(
    @InjectRepository(PracticeQuestion, 'local')
    private practiceQuestionRepository: Repository<PracticeQuestion>,
    private accessControlService: AccessControlService,
  ) {}

  async getPracticeQuestion(
    deep_topic_id: number,
    user: AuthenticatedUser,
  ): Promise<PracticeQuestion[]> {
    // Validate access using common access control service
    // For practice questions, validate through deep topic access
    if (user.role === 'teacher') {
      await this.accessControlService.validateTeacherDeepTopicAccess(
        user,
        deep_topic_id,
      );
    } else if (user.role === 'student') {
      await this.accessControlService.validateStudentEnrollment(
        user,
        'deep_topic',
        deep_topic_id,
      );
    }

    let query = this.practiceQuestionRepository
      .createQueryBuilder('practiceQuestion')
      .where('practiceQuestion.deep_topic_id = :deep_topic_id', {
        deep_topic_id,
      });

    // Apply school filtering for admin users
    query = this.accessControlService.applySchoolFiltering(
      query,
      user,
      'practiceQuestion',
    );

    return query.orderBy('practiceQuestion.created_at', 'DESC').getMany();
  }
}
