import { pool } from './db';

let ensured = false;

export async function ensurePlatformPasswordResetSchema(): Promise<void> {
  if (ensured) return;
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS platform_password_reset_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
        token_hash VARCHAR(64) NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        used_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_platform_password_reset_token_hash
      ON platform_password_reset_tokens (token_hash)
      WHERE used_at IS NULL
    `);
    ensured = true;
  } finally {
    client.release();
  }
}