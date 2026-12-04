import { Injectable, Logger, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/local/user.entity';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';
import { LocalStudentFiltersInput } from './dto/student-filters.input';
import { LocalPaginatedStudentsResponse, LocalStudentResponseDto } from './dto/student-response.dto';
import { AuthenticatedUser } from '../../common/types';

@Injectable()
export class StudentsService {
  private readonly logger = new Logger(StudentsService.name);

  constructor(
    @InjectRepository(User, 'local')
    private userRepo: Repository<User>,
    @InjectRepository(LocalUserClassEnrollment, 'local')
    private userClassEnrollmentRepo: Repository<LocalUserClassEnrollment>,
    @InjectRepository(LocalUserBatchEnrollment, 'local')
    private userBatchEnrollmentRepo: Repository<LocalUserBatchEnrollment>,
  ) {}

  async getStudentsPaginated(
    filters: LocalStudentFiltersInput,
    user: AuthenticatedUser,
  ): Promise<LocalPaginatedStudentsResponse> {
    try {
      // Validate filters
      if (filters.page && filters.page < 1) {
        throw new BadRequestException('Page must be greater than 0');
      }
      if (filters.limit && (filters.limit < 1 || filters.limit > 100)) {
        throw new BadRequestException('Limit must be between 1 and 100');
      }

      const {
        page = 1,
        limit = 20,
        schoolIds,
        batchIds,
        academicYears,
        searchTerm,
      } = filters;
      const offset = (page - 1) * limit;

      // Base query with joins
      const query = this.userRepo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.school', 'school')
        .leftJoinAndSelect('user.batchEnrollments', 'batchEnrollments')
        .leftJoinAndSelect('batchEnrollments.batch', 'batch')
        .where('role.name = :roleName', { roleName: 'student' })
        .andWhere('user.deleted_at IS NULL');

      // Apply authorization - teachers can only see students from their school
      if (user.role === 'teacher' && user.school_id) {
        query.andWhere('user.school_id = :userSchoolId', { userSchoolId: user.school_id });
      } else if (user.role !== 'admin') {
        throw new ForbiddenException('Access denied');
      }

      // Apply filters
      if (schoolIds && schoolIds.length > 0) {
        query.andWhere('user.school_id IN (:...schoolIds)', { schoolIds });
      }

      if (batchIds && batchIds.length > 0) {
        query.andWhere('batch.id IN (:...batchIds)', { batchIds });
      }

      if (academicYears && academicYears.length > 0) {
        query.andWhere(
          'batchEnrollments.academic_year IN (:...academicYears)',
          {
            academicYears,
          },
        );
      }

      if (searchTerm && searchTerm.trim()) {
        const trimmedSearch = searchTerm.trim();
        query.andWhere(
          '(LOWER(user.first_name) LIKE LOWER(:searchTerm) OR LOWER(user.last_name) LIKE LOWER(:searchTerm) OR LOWER(user.email) LIKE LOWER(:searchTerm))',
          { searchTerm: `%${trimmedSearch}%` },
        );
      }

      // Get total count
      const totalCount = await query.getCount();

      if (totalCount === 0) {
        return {
          data: [],
          meta: {
            page,
            limit,
            total_pages: 0,
            total_count: 0,
          },
        };
      }

      // Get paginated results
      const students = await query
        .orderBy('user.first_name', 'ASC')
        .addOrderBy('user.last_name', 'ASC')
        .skip(offset)
        .take(limit)
        .getMany();

      // Transform students with deep topics
      const studentsWithDeepTopics = await this.transformStudentWithDeepTopics(students);

      const totalPages = Math.ceil(totalCount / limit);

      return {
        data: studentsWithDeepTopics,
        meta: {
          page,
          limit,
          total_pages: totalPages,
          total_count: totalCount,
        },
      };
    } catch (error) {
      this.logger.error(
        `Failed to get students: ${error.message}`,
        error.stack,
      );
      if (error instanceof BadRequestException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to retrieve students data');
    }
  }

  async getStudentById(
    userId: string,
    user: AuthenticatedUser,
  ): Promise<LocalStudentResponseDto> {
    try {
      const query = this.userRepo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.school', 'school')
        .leftJoinAndSelect('user.batchEnrollments', 'batchEnrollments')
        .leftJoinAndSelect('batchEnrollments.batch', 'batch')
        .where('user.id = :userId', { userId })
        .andWhere('role.name = :roleName', { roleName: 'student' })
        .andWhere('user.deleted_at IS NULL');

      // Apply authorization - teachers can only see students from their school
      if (user.role === 'teacher' && user.school_id) {
        query.andWhere('user.school_id = :userSchoolId', { userSchoolId: user.school_id });
      } else if (user.role !== 'admin') {
        throw new ForbiddenException('Access denied');
      }

      const student = await query.getOne();

      if (!student) {
        throw new NotFoundException('Student not found or access denied');
      }

      const transformedStudents = await this.transformStudentWithDeepTopics([student]);
      return transformedStudents[0];
    } catch (error) {
      this.logger.error(
        `Failed to get student by ID: ${error.message}`,
        error.stack,
      );
      if (error instanceof BadRequestException || error instanceof ForbiddenException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to retrieve student data');
    }
  }

  private async transformStudentWithDeepTopics(
    students: User[],
  ): Promise<LocalStudentResponseDto[]> {
    // Get enrolled deep topics for each student
    const studentIds = students.map((s) => s.id);
    const deepTopicsMap = new Map<string, any[]>();

    if (studentIds.length > 0) {
      const enrolledDeepTopics = await this.userClassEnrollmentRepo
        .createQueryBuilder('enrollment')
        .select(['enrollment.user_id', 'enrollment.deep_topic_id'])
        .where('enrollment.user_id IN (:...studentIds)', { studentIds })
        .andWhere('enrollment.deep_topic_id IS NOT NULL')
        .andWhere('enrollment.is_current = :isCurrent', { isCurrent: true })
        .andWhere('enrollment.deleted_at IS NULL')
        .orderBy('enrollment.deep_topic_id', 'ASC')
        .getMany();

      // Group deep topics by user_id
      enrolledDeepTopics.forEach((enrollment) => {
        if (!deepTopicsMap.has(enrollment.user_id)) {
          deepTopicsMap.set(enrollment.user_id, []);
        }
        deepTopicsMap.get(enrollment.user_id)?.push({
          deep_topic_id: enrollment.deep_topic_id,
          deep_topic_name: `Deep Topic ${enrollment.deep_topic_id}`, // Placeholder until we get actual names
        });
      });
    }

    return students.map((student) => {
      // Get all batch enrollment details
      const batchEnrollments = student.batchEnrollments?.map(enrollment => ({
        batch_id: enrollment.batch?.id || null,
        batch_name: enrollment.batch?.name || null,
        academic_year: enrollment.academic_year || null,
      })) || [];
      const enrolledTopics = deepTopicsMap.get(student.id) || [];

      return {
        id: student.id,
        universal_id: student.universal_id,
        first_name: student.first_name,
        last_name: student.last_name,
        email: student.email,
        batch_enrollments: batchEnrollments,
        school_name: student.school?.name || null,
        enrolled_deep_topics: enrolledTopics,
      };
    });
  }
}