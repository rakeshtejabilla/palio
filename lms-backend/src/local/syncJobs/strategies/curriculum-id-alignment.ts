import { Logger } from '@nestjs/common';
import { DataSource, DeepPartial, EntityManager, Repository } from 'typeorm';

/**
 * The school server only copies the curriculum from the cloud, so its class,
 * subject, topic, sub-topic, deep topic and question numbers must be the
 * cloud's numbers: enrollments and answers are synced by these numbers.
 *
 * Older versions let the school database pick its own numbers, so they can
 * differ from the cloud. alignCurriculumIds() renumbers such rows to the cloud
 * numbers (matched by name within the same parent) and fixes every record that
 * points to them. It changes nothing when the numbers already match.
 */

export interface CloudCurriculum {
  classes?: Array<{ id: number; name: string }>;
  subjects?: Array<any>;
}

interface Level {
  table: string;
  pk: string;
  parent: string | null;
  name: string;
}

export const LEVELS: Level[] = [
  { table: 'classes', pk: 'class_id', parent: null, name: 'name' },
  { table: 'subjects', pk: 'subject_id', parent: 'class_id', name: 'name' },
  { table: 'topics', pk: 'topic_id', parent: 'subject_id', name: 'name' },
  { table: 'sub_topics', pk: 'sub_topic_id', parent: 'topic_id', name: 'name' },
  { table: 'deep_topics', pk: 'deep_topic_id', parent: 'sub_topic_id', name: 'name' },
  { table: 'practice_questions', pk: 'practice_question_id', parent: 'deep_topic_id', name: 'question' },
];

interface Item {
  id: number;
  parent: number | null;
  name: string;
}

/** The cloud tree as one list of items per level */
function flattenCloud(api: CloudCurriculum): Item[][] {
  const out: Map<number, Item>[] = LEVELS.map(() => new Map());
  const add = (level: number, id: number, parent: number | null, name: string) => {
    if (id != null) out[level].set(Number(id), { id: Number(id), parent: parent == null ? null : Number(parent), name: name ?? '' });
  };
  for (const c of api.classes ?? []) add(0, c.id, null, c.name);
  for (const s of api.subjects ?? []) {
    const classId = s.class?.id ?? s.class_id;
    if (s.class) add(0, s.class.id, null, s.class.name);
    add(1, s.id, classId, s.name);
    for (const t of s.topics ?? []) {
      add(2, t.id, s.id, t.name);
      for (const st of t.subTopics ?? []) {
        add(3, st.id, t.id, st.name);
        for (const dt of st.deepTopics ?? []) {
          add(4, dt.id, st.id, dt.name);
          for (const q of dt.practiceQuestions ?? []) add(5, q.id, dt.id, q.question);
        }
      }
    }
  }
  return out.map((m) => [...m.values()]);
}

async function loadLocal(
  em: EntityManager,
  schoolId: string,
): Promise<Item[][]> {
  const levels: Item[][] = [];
  for (const l of LEVELS) {
    const rows = await em.query(
      l.parent
        ? `SELECT ${l.pk} AS id, ${l.parent} AS parent, ${l.name} AS name FROM ${l.table} ORDER BY ${l.pk}`
        : `SELECT ${l.pk} AS id, NULL AS parent, ${l.name} AS name FROM ${l.table} WHERE school_id = $1 ORDER BY ${l.pk}`,
      l.parent ? [] : [schoolId],
    );
    levels.push(rows.map((r: any) => ({ id: Number(r.id), parent: r.parent == null ? null : Number(r.parent), name: r.name ?? '' })));
  }
  return levels;
}

/** local number -> cloud number, per level, for rows that are the same item */
function matchLevels(local: Item[][], cloud: Item[][]): Map<number, number>[] {
  const maps: Map<number, number>[] = [];
  LEVELS.forEach((_, i) => {
    const parentMap = i ? maps[i - 1] : null;
    const sameParent = (row: Item, item: Item) =>
      !parentMap || parentMap.get(row.parent as number) === item.parent;
    const map = new Map<number, number>();
    const used = new Set<number>();
    const unmatched: Item[] = [];
    // 1. Same name under the same parent
    for (const item of cloud[i]) {
      const row = local[i].find(
        (r) => !used.has(r.id) && r.name === item.name && sameParent(r, item),
      );
      if (row) {
        map.set(row.id, item.id);
        used.add(row.id);
      } else unmatched.push(item);
    }
    // 2. Renamed on the cloud: same number under the same parent
    for (const item of unmatched) {
      const row = local[i].find(
        (r) => r.id === item.id && !used.has(r.id) && sameParent(r, item),
      );
      if (row) {
        map.set(row.id, item.id);
        used.add(row.id);
      }
    }
    maps.push(map);
  });
  return maps;
}

/** New number for every local row that must move (matched rows and rows in the way) */
function buildRenumbering(
  local: Item[][],
  cloud: Item[][],
  matches: Map<number, number>[],
): Map<number, number>[] {
  return LEVELS.map((_, i) => {
    const renumber = new Map<number, number>();
    const targets = new Set(cloud[i].map((c) => c.id));
    for (const [from, to] of matches[i]) if (from !== to) renumber.set(from, to);
    if (!renumber.size) return renumber;
    let next = Math.max(0, ...local[i].map((r) => r.id), ...cloud[i].map((c) => c.id)) + 1;
    for (const row of local[i]) {
      // An old row that is not on the cloud must not keep a number the cloud uses
      if (!matches[i].has(row.id) && targets.has(row.id)) renumber.set(row.id, next++);
    }
    return renumber;
  });
}

/** Changes the numbers in one column in two steps, so no two rows clash midway */
async function renumberColumn(
  em: EntityManager,
  table: string,
  column: string,
  map: Map<number, number>,
): Promise<void> {
  if (!map.size) return;
  const pairs = [...map];
  for (let i = 0; i < pairs.length; i += 1000) {
    const chunk = pairs.slice(i, i + 1000);
    const values = chunk.map((_, k) => `($${2 * k + 1}::int, $${2 * k + 2}::int)`).join(',');
    await em.query(
      `UPDATE ${table} t SET ${column} = -m.new_id FROM (VALUES ${values}) AS m(old_id, new_id) WHERE t.${column} = m.old_id`,
      chunk.flat(),
    );
  }
  await em.query(`UPDATE ${table} SET ${column} = -${column} WHERE ${column} < 0`);
}

const ENROLLMENT_COLUMNS = ['class_id', 'subject_id', 'topic_id', 'sub_topic_id', 'deep_topic_id'];

export async function alignCurriculumIds(
  ds: DataSource,
  schoolId: string,
  api: CloudCurriculum,
  logger: Logger,
): Promise<number> {
  const cloud = flattenCloud(api);
  return ds.transaction(async (em) => {
    const local = await loadLocal(em, schoolId);
    const matches = matchLevels(local, cloud);
    const renumber = buildRenumbering(local, cloud, matches);
    const moved = renumber.reduce((n, m) => n + m.size, 0);
    if (!moved) return 0;

    logger.warn(
      `Curriculum numbers differ from the cloud; renumbering: ` +
        LEVELS.map((l, i) => `${l.table} ${renumber[i].size}`).join(', '),
    );

    // Parent of each row in either numbering, to tell which numbering a record uses
    const parentOf = (items: Item[][]) =>
      items.map((lvl) => new Map(lvl.map((it) => [it.id, it])));
    const localTree = parentOf(local);
    const cloudTree = parentOf(cloud);
    const fits = (tree: Map<number, Item>[], ids: (number | null)[]) =>
      ids.every((id, i) => {
        if (id == null) return true;
        const item = tree[i].get(id);
        if (!item) return false;
        return i === 0 || ids[i - 1] == null || item.parent === ids[i - 1];
      });
    const newId = (i: number, id: number | null) =>
      id == null ? null : renumber[i].get(id) ?? id;
    const now = new Date();

    // Foreign keys stay as they are: this transaction keeps them consistent
    await em.query(`SET LOCAL session_replication_role = replica`);

    // 1. Enrollments made on this server use its own numbers; ones pulled
    //    from the cloud already use the cloud numbers and are left alone
    const enrollments = await em.query(
      `SELECT enrollment_id AS id, ${ENROLLMENT_COLUMNS.join(', ')} FROM user_class_enrollment`,
    );
    for (const e of enrollments) {
      const ids = ENROLLMENT_COLUMNS.map((c) => (e[c] == null ? null : Number(e[c])));
      const fitsLocal = fits(localTree, ids);
      if (!fitsLocal && fits(cloudTree, ids)) continue;
      const fixed = ids.map((id, i) => newId(i, id));
      if (fixed.every((id, i) => id === ids[i])) continue;
      await em.query(
        `UPDATE user_class_enrollment SET ${ENROLLMENT_COLUMNS.map((c, i) => `${c} = $${i + 1}`).join(', ')},
           sync_status = 'pending', updated_at = $6 WHERE enrollment_id = $7`,
        [...fixed, now, e.id],
      );
    }

    // 2. Answers carry the deep topic name and question text: use them to
    //    tell which numbering an answer uses
    const stats = await em.query(
      `SELECT user_question_stats_id AS id, deep_topic_id, practice_question_id, deep_topic_name, question
       FROM user_question_stats`,
    );
    for (const s of stats) {
      const dt = s.deep_topic_id == null ? null : Number(s.deep_topic_id);
      const q = s.practice_question_id == null ? null : Number(s.practice_question_id);
      const named = (tree: Map<number, Item>[]) =>
        (dt == null || !s.deep_topic_name || tree[4].get(dt)?.name === s.deep_topic_name) &&
        (q == null || !s.question || tree[5].get(q)?.name === s.question);
      const isLocal = named(localTree) || !named(cloudTree);
      if (!isLocal) continue;
      const fixedDt = newId(4, dt);
      const fixedQ = newId(5, q);
      if (fixedDt === dt && fixedQ === q) continue;
      await em.query(
        `UPDATE user_question_stats SET deep_topic_id = $1, practice_question_id = $2,
           sync_status = 'pending', updated_at = $3 WHERE user_question_stats_id = $4`,
        [fixedDt, fixedQ, now, s.id],
      );
    }

    // 3. The curriculum rows and their links to their parents
    for (let i = 0; i < LEVELS.length; i++) {
      await renumberColumn(em, LEVELS[i].table, LEVELS[i].pk, renumber[i]);
      const child = LEVELS[i + 1];
      if (child) await renumberColumn(em, child.table, child.parent as string, renumber[i]);
    }
    await setSequences(em);
    return moved;
  });
}

/** New rows (if any) must not take a number that is already used */
export async function setSequences(em: EntityManager | DataSource): Promise<void> {
  for (const l of LEVELS) {
    await em.query(
      `SELECT setval(pg_get_serial_sequence('${l.table}', '${l.pk}'),
         GREATEST((SELECT COALESCE(MAX(${l.pk}), 0) FROM ${l.table}), 1))`,
    );
  }
}

/*
 * New curriculum rows must get the cloud's number. TypeORM leaves out a value
 * given for an auto-numbered key and lets the database pick the next one, so
 * on an empty school database the copied curriculum got numbers 1, 2, 3...
 * instead of the cloud's. newRow() + saveRow() insert such rows with their
 * cloud number; rows that already exist are saved as before.
 */
const freshRows = new WeakSet<object>();

/** Like repo.create(), but saveRow() will insert it with its given id */
export function newRow<T extends object>(repo: Repository<T>, data: DeepPartial<T>): T {
  const row = repo.create(data);
  freshRows.add(row);
  return row;
}

/** Like repo.save(), but a row made by newRow() keeps its id */
export async function saveRow<T extends object>(repo: Repository<T>, row: T): Promise<T> {
  if (!freshRows.has(row)) return repo.save(row);
  const md = repo.metadata;
  const pk = md.primaryColumns[0];
  const id = pk.getEntityValue(row);
  if (id == null) return repo.save(row);

  const values = new Map<string, unknown>();
  for (const col of md.columns) {
    let v = col.getEntityValue(row);
    if (v === undefined) {
      if (col.isCreateDate || col.isUpdateDate) v = new Date();
      else continue;
    }
    if (v !== null && (col.type === 'jsonb' || col.type === 'json')) v = JSON.stringify(v);
    // A foreign key can appear twice (column + relation): keep the first value
    if (!values.has(col.databaseName)) values.set(col.databaseName, v);
  }
  const cols = [...values.keys()];
  await repo.query(
    `INSERT INTO ${md.tablePath} (${cols.map((c) => `"${c}"`).join(', ')})
     VALUES (${cols.map((_, i) => `$${i + 1}`).join(', ')})`,
    [...values.values()],
  );
  freshRows.delete(row);
  return repo.findOneOrFail({ where: { [pk.propertyName]: id } as any });
}
