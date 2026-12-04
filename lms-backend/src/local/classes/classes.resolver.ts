import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UnassignClassToUserInput } from './dto/unassign-class-to-user.input';
import { UnassignClassToBatchInput } from './dto/unassign-class-to-batch.input';
import { UseGuards } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { Class } from '../../database/entities/local/class.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { RequestWithUser } from '../../common/types';
import { LocalResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { AssignClassesToBatchInput } from './dto/assign-class-to-batch.input';
import { AssignClassesToBatchResponse } from './dto/class-response.dto';

@Resolver(() => Class)
@LocalResolver()
export class ClassesResolver {
  constructor(private classesService: ClassesService) {}

  @Query(() => [Class], { name: 'getAllClasses' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllClasses(@Context('req') req: RequestWithUser) {
    return this.classesService.getAllClasses(req.user);
  }

  @Mutation(() => AssignClassesToBatchResponse, {
    name: 'assignClassesToBatch',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignClassesToBatch(
    @Args('data') data: AssignClassesToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.classesService.assignClassesToBatch(
      data.batch_id,
      data.class_ids,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignClassToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignClassToUser(
    @Args('data') data: UnassignClassToUserInput,
    @Context('req') req: RequestWithUser,
  ) {
    const result = await this.classesService.unAssignClassToUser(
      data.user_id,
      data.class_id,
      req.user,
    );
    return result.success;
  }

  @Mutation(() => [String], { name: 'unAssignClassToBatch' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignClassToBatch(
    @Args('data') data: UnassignClassToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    const result = await this.classesService.unAssignClassToBatch(
      data.batch_id,
      data.class_id,
      data.academic_year,
      req.user,
    );
    return result.success;
  }
}
