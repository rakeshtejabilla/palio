import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class LocalAcademicYearDto {
  @Field(() => ID)
  batch_id: string;

  @Field()
  academic_year: string;

  @Field()
  batch_name: string;
}