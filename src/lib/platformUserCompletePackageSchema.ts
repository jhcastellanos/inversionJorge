import { pool } from './db';

let ready: Promise<void> | null = null;

export async function ensurePlatformUserCompletePackageSchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const client = await pool.connect();
      try {
        await client.query(`
          ALTER TABLE platform_users
            ADD COLUMN IF NOT EXISTS trader_bundle_until TIMESTAMPTZ
        `);
        await client.query(`
          ALTER TABLE platform_users
            ADD COLUMN IF NOT EXISTS one_on_one_prepaid_credits INT NOT NULL DEFAULT 0
        `);
        await client.query(`
          CREATE INDEX IF NOT EXISTS idx_platform_users_trader_bundle_until
            ON platform_users (trader_bundle_until)
        `);
      } finally {
        client.release();
      }
    })();
  }
  await ready;
}