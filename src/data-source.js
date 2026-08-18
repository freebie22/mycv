import { DataSource } from 'typeorm';

let database = '';

switch (process.env.NODE_ENV) {
  case 'development':
    database = 'db.sqlite';
    break;
  case 'test':
    database = 'test.sqlite';
    break;
  case 'production':
    break;
  default:
    throw new Error('Unknown environment');
}

export const AppDataSource = new DataSource({
  type: process.env.NODE_ENV === 'production' ? 'postgres' : 'sqlite',
  url: process.env.NODE_ENV === 'production' && process.env.DATABASE_URL,
  database: database,
  entities:
    process.env.NODE_ENV === 'production'
      ? ['src/**/*.entity.js']
      : ['src/**/*.entity.ts'],
  migrationsRun: process.env.NODE_ENV === 'production' && true,
  ssl: {
    rejectUnauthorized: process.env.NODE_ENV === 'production' && false
  },
  migrations: ['src/migrations/*.ts'],
  synchronize: false
});
