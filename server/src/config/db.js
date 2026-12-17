import pg from 'pg';
import { config } from '../config/index.js';

const { Pool } = pg;

// Neon requires SSL. rejectUnauthorized:false keeps this working against
// Neon's pooled connection string without needing to vendor their CA bundle.
export const pool = new Pool({
  connectionString: config.db.url,
  ssl: config.db.url.includes('sslmode=require') || config.env === 'production'
    ? { rejectUnauthorized: false }
    : false,
  max: 20,
  idleTimeoutMillis: 60_000,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (err) => {
  // Idle client errors (e.g. Neon closing an idle connection) shouldn't crash the process
  console.error('[pg] unexpected pool error:', err.message);
});

/** Run a query with (name, sql, params) — name shows up in slow-query logs */
export async function query(text, params) {
  const start = Date.now();
  const result = await pool.query(text, params);
  const ms = Date.now() - start;
  if (ms > 200) {
    console.warn(`[pg] slow query (${ms}ms): ${text.slice(0, 120)}`);
  }
  return result;
}

/** Run multiple statements in a transaction. Pass an async fn(client) => ... */
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
