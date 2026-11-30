import { Pool } from 'pg';

let pool: Pool;

if (!(global as any).pgPool) {
  (global as any).pgPool = new Pool({
    host: process.env.DB_HOST || 'aws-1-eu-north-1.pooler.supabase.com',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_DATABASE || 'postgres',
    user: process.env.DB_USERNAME || 'postgres.upbwpworswetvoqqbayz',
    password: process.env.DB_PASSWORD || 'NoorKids2025!DbSecret',
    ssl: { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
}

pool = (global as any).pgPool;

export async function query(text: string, params?: any[]) {
  return pool.query(text, params);
}

export default pool;
