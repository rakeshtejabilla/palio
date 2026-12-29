import { DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
dotenv.config();

export const typeOrmConfigLocal: DataSourceOptions = {
  name: 'local',
  type: 'postgres',
  host: process.env.PG_LOCAL_HOST,
  port: +process.env.PG_LOCAL_DB_PORT,
  username: process.env.PG_LOCAL_DB_USER,
  password: process.env.PG_LOCAL_DB_PASSWORD,
  database: process.env.PG_LOCAL_DB_NAME,
  schema: process.env.PG_LOCAL_DB_SCHEMA,
  entities: ['dist/database/entities/local/*.entity{.ts,.js}'],
  migrations: ['dist/migrations/local/*{.ts,.js}'],
  synchronize: true,
};

export const typeOrmConfigCloud: DataSourceOptions = {
  name: 'cloud',
  type: 'postgres',
  host: process.env.PG_CLOUD_DB_HOST,
  port: +process.env.PG_CLOUD_DB_PORT,
  username: process.env.PG_CLOUD_DB_USER,
  password: process.env.PG_CLOUD_DB_PASSWORD,
  database: process.env.PG_CLOUD_DB_NAME,
  schema: process.env.PG_CLOUD_DB_SCHEMA,
  entities: ['dist/database/entities/cloud/*.entity{.ts,.js}'],
  migrations: ['dist/migrations/cloud/*{.ts,.js}'],
  synchronize: true,
  // Database connections the cloud backend may use at once (TypeORM's default
  // is 10, which made requests queue when many students were online)
  extra: { max: +(process.env.PG_CLOUD_DB_POOL_SIZE || 20) },
  ssl:
    process.env.PG_CLOUD_DB_SSL === 'true'
      ? {
          rejectUnauthorized: false,
        }
      : false,
};
