import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class StudentAnalysisResult {
  @Field()
  user_id: string;

  @Field()
  universal_id: string;

  @Field()
  summary: string;
}

@ObjectType()
export class AnalysisResponse {
  @Field(() => [StudentAnalysisResult])
  results: StudentAnalysisResult[];

  @Field()
  totalAnalyzed: number;

  @Field()
  message: string;
}