import { Field, InputType, Int } from '@nestjs/graphql';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsEnum,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import { SyncEntity } from '../enums/sync-entity.enum';

@InputType()
export class StartPullSyncInput {
  @Field(() => [SyncEntity])
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(SyncEntity, { each: true })
  entities: SyncEntity[];

  @Field(() => Int, { nullable: true, defaultValue: 100 })
  @IsOptional()
  @Min(10)
  @Max(1000)
  batchSize?: number;
}
