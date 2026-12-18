import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';

/** Moves students of one batch and academic year into another batch */
@InputType()
export class PromoteBatchInput {
  @Field()
  from_batch_id: string;

  @Field()
  from_academic_year: string;

  /** Students to move; empty or missing moves every active student */
  @Field(() => [String], { nullable: true })
  user_ids?: string[];

  /** Existing batch to move into; otherwise to_batch_name creates one */
  @Field({ nullable: true })
  to_batch_id?: string;

  @Field({ nullable: true })
  to_batch_name?: string;

  @Field()
  to_academic_year: string;

  /**
   * Class for a new academic year (subjects are assigned later). Not needed
   * when joining a year whose students already have a class.
   */
  @Field(() => Int, { nullable: true })
  class_id?: number;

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

  /** Content items (class/subject/topic...) given from the target batch */
  @Field(() => Int)
  content_copied: number;

  /** Active students still left in the old batch and year */
  @Field(() => Int)
  left_behind: number;
}

/** One row of user_class_enrollment without the user */
export interface PromoteContentPath {
  class_id: number;
  subject_id: number | null;
  topic_id: number | null;
  sub_topic_id: number | null;
  deep_topic_id: number | null;
}

/**
 * Content that at least half of the other active students of a batch and
 * year have ($1 batch, $2 year, $3 user ids to leave out). Same rule the
 * student upload uses, so one wrongly assigned student is not copied.
 * The table names are the same in the local and the cloud database.
 */
export const BATCH_CONTENT_SQL = `
  WITH members AS (
    SELECT DISTINCT ube.user_id
    FROM user_batch_enrollment ube
    JOIN users u ON u.id = ube.user_id AND u.deleted_at IS NULL
    JOIN roles r ON r.id = u.role_id AND r.name = 'student'
    WHERE ube.batch_id = $1 AND ube.academic_year = $2
      AND ube.status = 'active' AND ube.deleted_at IS NULL
      AND NOT (ube.user_id = ANY($3::uuid[]))
  )
  SELECT uce.class_id, uce.subject_id, uce.topic_id,
         uce.sub_topic_id, uce.deep_topic_id
  FROM user_class_enrollment uce
  JOIN members m ON m.user_id = uce.user_id
  WHERE uce.is_current AND uce.deleted_at IS NULL
  GROUP BY 1, 2, 3, 4, 5
  HAVING COUNT(DISTINCT uce.user_id) * 2 >= (SELECT COUNT(*) FROM members)`;

export const pathKey = (p: Partial<PromoteContentPath>) =>
  [p.class_id, p.subject_id, p.topic_id, p.sub_topic_id, p.deep_topic_id]
    .map((v) => v ?? '')
    .join('/');

const YEAR = /^(\d{4})-(\d{4})$/;

/** Checks the input and returns the cleaned new batch name, if any */
export function checkPromoteInput(input: PromoteBatchInput): string | undefined {
  for (const year of [input.from_academic_year, input.to_academic_year]) {
    const m = YEAR.exec(year ?? '');
    if (!m || Number(m[2]) !== Number(m[1]) + 1) {
      throw new Error(`Academic year must look like 2026-2027 (got '${year}').`);
    }
  }
  const name = input.to_batch_name?.trim();
  if (!input.to_batch_id && !name) {
    throw new Error('Choose a batch or enter a new batch name.');
  }
  if (input.to_batch_id === input.from_batch_id) {
    throw new Error('Choose a different batch to move the students into.');
  }
  return input.to_batch_id ? undefined : name;
}

/** Subjects can only be assigned to students who are in the class */
export function noClassMessage(newBatch: string | undefined, batch: string, year: string) {
  return newBatch
    ? `Choose the class the students study in ${year}.`
    : `The students in '${batch}' for ${year} have no class yet. Choose the class the promoted students study.`;
}

/** Keeps only the selected students; fails if one is no longer there */
export function pickSelected<T>(
  students: T[],
  idOf: (s: T) => string,
  userIds?: string[],
): T[] {
  if (!userIds?.length) return students;
  const wanted = new Set(userIds);
  const picked = students.filter((s) => wanted.has(idOf(s)));
  if (picked.length !== wanted.size) {
    throw new Error(
      'Some selected students are no longer active in this batch. Refresh and try again.',
    );
  }
  return picked;
}
