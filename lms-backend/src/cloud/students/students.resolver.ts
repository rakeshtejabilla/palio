import { ForbiddenException, Optional } from '@nestjs/common';
import { Resolver, Query, Args } from '@nestjs/graphql';
import { StudentsService } from './students.service';
import { StudentFiltersInput } from './dto/student-filters.input';
import { PaginatedStudentsResponse, StudentResponseDto } from './dto/student-response.dto';

@Resolver()
export class StudentsResolver {
  constructor(@Optional() private readonly service?: StudentsService) {}

  private ensureServiceAvailable(): StudentsService {
    if (!this.service) {
      throw new ForbiddenException(
        'Cloud service is not available. Please check your internet connection and ensure the cloud database is accessible.',
      );
    }
    return this.service;
  }

  @Query(() => PaginatedStudentsResponse)
  async students(
    @Args('filters', { type: () => StudentFiltersInput, nullable: true })
    filters: StudentFiltersInput = new StudentFiltersInput(),
  ): Promise<PaginatedStudentsResponse> {
    return this.ensureServiceAvailable().getStudentsPaginated(filters);
  }

  @Query(() => StudentResponseDto)
  async student(
    @Args('userId', { type: () => String })
    userId: string,
  ): Promise<StudentResponseDto> {
    return this.ensureServiceAvailable().getStudentById(userId);
  }
}
