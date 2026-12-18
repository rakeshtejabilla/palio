import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';

/** Moves the students of one batch and academic year to the next year */
@InputType()
export class PromoteBatchInput {
  @Field()
  from_batch_id: string;

  @Field()
  from_academic_year: string;

  /** Existing batch to move into; otherwise to_batch_name creates one */
  @Field({ nullable: true })
  to_batch_id?: string;

  @Field({ nullable: true })
  to_batch_name?: string;

  @Field()
  to_academic_year: string;

  /** Class the students study in the new year */
  @Field(() => Int)
  class_id: number;

  /** End the students' other classes (their results are kept) */
  @Field({ defaultValue: true })
  end_old_classes: boolean;
}

@ObjectType()
export class PromoteBatchResult {
  @Field()
  batch_id: string;

  @Field()
  batch_name: string;

  @Field(() => Int)
  moved: number;

  /** Students who were already in the new batch */
  @Field(() => Int)
  already_there: number;
}

const YEAR = /^(\d{4})-(\d{4})$/;

/** Checks the input and returns the cleaned new batch name, if any */
export function checkPromoteInput(input: PromoteBatchInput): string | undefined {
  for (const year of [input.from_academic_year, input.to_academic_year]) {
    const m = YEAR.exec(year ?? '');
    if (!m || Number(m[2]) !== Number(m[1]) + 1) {
      throw new Error(`Academic year must look like 2026-2027 (got '${year}').`);
    }
  }
  if (input.from_academic_year === input.to_academic_year) {
    throw new Error('The new academic year must be different from the current one.');
  }
  const name = input.to_batch_name?.trim();
  if (!input.to_batch_id && !name) {
    throw new Error('Choose a batch or enter a new batch name.');
  }
  if (input.to_batch_id === input.from_batch_id) {
    throw new Error('Choose a different batch for the new year.');
  }
  return input.to_batch_id ? undefined : name;
}
