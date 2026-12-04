import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class BatchAdminDto {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field(() => ID)
  school_id: string;
}

@ObjectType()
export class AcademicYearDto {
  @Field(() => ID)
  batch_id: string;

  @Field()
  academic_year: string;

  @Field()
  batch_name: string;
}
