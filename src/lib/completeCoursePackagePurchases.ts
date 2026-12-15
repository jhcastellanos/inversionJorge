import { pool } from './db';

let schemaReady: Promise<void> | null = null;

export async function ensureCompleteCoursePackagePurchasesSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS complete_course_package_purchases (
            id SERIAL PRIMARY KEY,
            user_id INT NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
            stripe_checkout_session_id VARCHAR(255) NOT NULL UNIQUE,
            purchased_at TIMESTAMPTZ NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
      } finally {
        client.release();
      }
    })();
  }
  await schemaReady;
}

export async function recordCompleteCoursePackagePurchaseIfNew(data: {
  userId: number;
  stripeCheckoutSessionId: string;
  purchasedAt: Date;
}): Promise<boolean> {
  await ensureCompleteCoursePackagePurchasesSchema();
  const client = await pool.connect();
  try {
    const result = await client.query(
      `INSERT INTO complete_course_package_purchases (user_id, stripe_checkout_session_id, purchased_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (stripe_checkout_session_id) DO NOTHING
       RETURNING id`,
      [data.userId, data.stripeCheckoutSessionId, data.purchasedAt.toISOString()]
    );
    return (result.rowCount ?? 0) > 0;
  } finally {
    client.release();
  }
}