import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class AssignSubjectToBatchInput {
  @Field(() => ID)
  batch_id: string;

  @Field(() => ID)
  subject_id: number;

  @Field(() => String)
  academic_year: string;

  @Field(() => Boolean, { nullable: true })
  assignAllContents?: boolean;
}

