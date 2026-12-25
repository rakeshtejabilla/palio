import { Logger } from '@nestjs/common';
import { Client } from 'pg';

const logger = new Logger('EnsureDatabase');

/**
 * Creates the database this server needs if it does not exist yet.
 *
 * The postgres container only creates one database, on the first start of its
 * volume (palio_cloud in cloud mode, palio_local in local mode). A volume first
 * started in one mode and later used in the other is missing the second one,
 * and the backend could not start. This runs before TypeORM connects.
 *
 * Only creates; never drops or changes an existing database. Any failure is
 * logged and start-up continues as before (TypeORM then reports the problem).
 */
export async function ensureDatabaseExists(): Promise<void> {
  const local = process.env.IS_LOCAL_SERVER === 'true';
  const p = local ? 'PG_LOCAL' : 'PG_CLOUD';
  const host = local ? process.env.PG_LOCAL_HOST : process.env.PG_CLOUD_DB_HOST;
  const name = process.env[`${p}_DB_NAME`];
  if (!host || !name) return;

  const client = new Client({
    host,
    port: +(process.env[`${p}_DB_PORT`] || 5432),
    user: process.env[`${p}_DB_USER`],
    password: process.env[`${p}_DB_PASSWORD`],
    database: 'postgres',
    ssl:
      !local && process.env.PG_CLOUD_DB_SSL === 'true'
        ? { rejectUnauthorized: false }
        : undefined,
    connectionTimeoutMillis: 10000,
  });

  try {
    await client.connect();
    const found = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (found.rowCount === 0) {
      await client.query(`CREATE DATABASE "${name.replace(/"/g, '""')}"`);
      logger.warn(`Database "${name}" did not exist, so it was created (empty).`);
    }
  } catch (err) {
    logger.warn(`Could not check or create database "${name}": ${err.message}`);
  } finally {
    await client.end().catch(() => undefined);
  }
}
