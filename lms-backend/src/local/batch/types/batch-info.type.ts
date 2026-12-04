import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class BatchInfoType {
  @Field(() => ID)
  batchId: string;

  @Field()
  batchName: string;

  @Field()
  academicYear: string;
}
