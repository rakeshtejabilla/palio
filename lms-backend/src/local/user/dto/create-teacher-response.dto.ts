import { ObjectType, Field } from '@nestjs/graphql';
import { LocalUsersResponse } from './local-users-response.dto';
import { AssignClassesToUserResponse } from '../../classes/dto/class-response.dto';

@ObjectType()
export class CreateTeacherResponse {
  @Field(() => LocalUsersResponse)
  user: LocalUsersResponse;

  @Field(() => AssignClassesToUserResponse, { nullable: true })
  classAssignments?: AssignClassesToUserResponse;
}
