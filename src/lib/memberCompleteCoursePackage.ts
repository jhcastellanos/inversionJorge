import { pool } from './db';
import type { PlatformUserRow } from './platformUsers';
import { PlatformUser } from './platformUsers';
import { extendAlumnoAccessUntil } from './memberAlumnoAccess';
import { ensurePlatformUserCompletePackageSchema } from './platformUserCompletePackageSchema';
import {
  COMPLETE_COURSE_PACKAGE_LIFETIME_UNTIL,
  COMPLETE_COURSE_PACKAGE_TRADER_DAYS,
} from './completeCoursePackageConfig';

export function userHasActiveTraderBundle(
  user: Pick<PlatformUserRow, 'trader_bundle_until'>
): boolean {
  const until = user.trader_bundle_until;
  if (!until) return false;
  const end = until instanceof Date ? until : new Date(until);
  return end.getTime() > Date.now();
}

export function addTraderBundleDays(from: Date, days = COMPLETE_COURSE_PACKAGE_TRADER_DAYS): Date {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export async function grantTraderBundleUntil(
  userId: number,
  until: Date
): Promise<PlatformUserRow | null> {
  await ensurePlatformUserCompletePackageSchema();
  const user = await PlatformUser.findById(userId);
  if (!user) return null;

  const current = user.trader_bundle_until
    ? user.trader_bundle_until instanceof Date
      ? user.trader_bundle_until
      : new Date(user.trader_bundle_until)
    : null;

  const target = current && current.getTime() > until.getTime() ? current : until;

  const client = await pool.connect();
  try {
    const result = await client.query(
      `UPDATE platform_users SET trader_bundle_until = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [target.toISOString(), userId]
    );
    return result.rows[0] ?? null;
  } finally {
    client.release();
  }
}

export async function addOneOnOnePrepaidCredit(userId: number, count = 1): Promise<void> {
  await ensurePlatformUserCompletePackageSchema();
  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE platform_users
       SET one_on_one_prepaid_credits = GREATEST(0, COALESCE(one_on_one_prepaid_credits, 0)) + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [count, userId]
    );
  } finally {
    client.release();
  }
}

/** Consume un crédito 1-1 incluido en el paquete; devuelve false si no hay saldo. */
export async function consumeOneOnOnePrepaidCredit(userId: number): Promise<boolean> {
  await ensurePlatformUserCompletePackageSchema();
  const client = await pool.connect();
  try {
    const result = await client.query(
      `UPDATE platform_users
       SET one_on_one_prepaid_credits = one_on_one_prepaid_credits - 1,
           updated_at = NOW()
       WHERE id = $1 AND one_on_one_prepaid_credits > 0
       RETURNING id`,
      [userId]
    );
    return (result.rowCount ?? 0) > 0;
  } finally {
    client.release();
  }
}

export async function grantCompleteCoursePackageFromPurchase(
  userId: number,
  purchasedAt: Date = new Date()
): Promise<void> {
  await extendAlumnoAccessUntil(userId, COMPLETE_COURSE_PACKAGE_LIFETIME_UNTIL);
  await grantTraderBundleUntil(userId, addTraderBundleDays(purchasedAt));
  await addOneOnOnePrepaidCredit(userId, 1);
}