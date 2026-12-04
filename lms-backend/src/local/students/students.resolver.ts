import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Args, Context } from '@nestjs/graphql';
import { StudentsService } from './students.service';
import { LocalStudentFiltersInput } from './dto/student-filters.input';
import { LocalPaginatedStudentsResponse, LocalStudentResponseDto } from './dto/student-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { AuthenticatedUser } from '../../common/types';

@Resolver()
export class StudentsResolver {
  constructor(private readonly studentsService: StudentsService) {}

  @Query(() => LocalPaginatedStudentsResponse, { name: 'localStudents' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getStudents(
    @Args('filters', { type: () => LocalStudentFiltersInput, nullable: true })
    filters: LocalStudentFiltersInput = new LocalStudentFiltersInput(),
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<LocalPaginatedStudentsResponse> {
    return this.studentsService.getStudentsPaginated(filters, req.user);
  }

  @Query(() => LocalStudentResponseDto, { name: 'localStudent' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getStudent(
    @Args('userId', { type: () => String })
    userId: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<LocalStudentResponseDto> {
    return this.studentsService.getStudentById(userId, req.user);
  }
}