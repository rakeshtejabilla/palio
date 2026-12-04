import { Field, InputType } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType()
export class CreateSchoolInput {
  @Field()
  @IsString()
  name: string;
}
