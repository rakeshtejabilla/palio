import { DataSource, EntityManager } from 'typeorm';

/**
 * Generates a short uppercase school code from the school name (e.g. "Greenwood High" -> "GH", "Greenwood" -> "GR")
 * and guarantees uniqueness against existing codes by appending a numeric suffix if needed.
 */
export function generateUniqueSchoolCode(
  schoolName: string,
  existingCodes: string[],
): string {
  const words = (schoolName || 'SCH')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  let base = '';
  if (words.length >= 2) {
    base = words
      .slice(0, 3)
      .map((w) => w[0].toUpperCase())
      .join('');
  } else if (words.length === 1) {
    base = words[0].slice(0, 2).toUpperCase();
  }
  if (!base) base = 'SC';

  const existingSet = new Set(existingCodes.map((c) => c.toUpperCase()));
  if (!existingSet.has(base)) return base;

  let counter = 2;
  while (existingSet.has(`${base}${counter}`)) {
    counter++;
  }
  return `${base}${counter}`;
}

export function getRoleCode(roleName: string): string {
  const r = (roleName || '').toLowerCase();
  if (r === 'superadmin') return 'SA';
  if (r === 'admin') return 'A';
  if (r === 'teacher') return 'T';
  if (r === 'student') return 'S';
  return 'U';
}

/**
 * Generates the next sequential login_id for a (school, role), e.g.:
 *   GW-A0001, GW-A0002 (Admins)
 *   GW-T0001, GW-T0002 (Teachers)
 *   GW-S0001, GW-S0002 (Students)
 * Always uses MAX(existing numeric suffix) + 1 so deleted users never cause collisions.
 */
export async function generateNextLoginId(
  dataSource: DataSource | EntityManager,
  schoolId: string,
  schoolCode: string,
  roleName: string,
  offset: number = 0,
): Promise<string> {
  const roleCode = getRoleCode(roleName);
  const prefix = `${schoolCode.toUpperCase()}-${roleCode}`;

  const rows: Array<{ login_id: string }> = await dataSource.query(
    `SELECT login_id FROM users WHERE school_id = $1 AND login_id LIKE $2`,
    [schoolId, `${prefix}%`],
  );

  let maxNum = 0;
  const regex = new RegExp(`^${prefix}(\\d+)$`, 'i');
  for (const row of rows) {
    const match = row.login_id?.match(regex);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }

  const nextNum = maxNum + 1 + offset;
  return `${prefix}${String(nextNum).padStart(4, '0')}`;
}
