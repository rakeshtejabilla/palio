import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class BatchUserType {
  @Field(() => ID)
  userId: string;

  @Field()
  email: string;

  @Field()
  firstName: string;

  @Field()
  lastName: string;

  @Field(() => ID)
  enrollmentId: string;

  @Field()
  academicYear: string;

  @Field()
  enrolledAt: Date;

  @Field({ nullable: true })
  completedAt?: Date;

  @Field()
  status: string;

  @Field()
  syncStatus: string;

  @Field(() => ID)
  batchId: string;

  @Field()
  batchName: string;
}
