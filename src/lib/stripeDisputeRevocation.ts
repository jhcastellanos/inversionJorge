import Stripe from 'stripe';
import { Subscription } from './models';
import { PlatformUser } from './platformUsers';
import { syncDiscordTraderRole } from './discordGuild';
import { ensurePlatformUserRoleManualSchema } from './platformUserRoleManualSchema';
import { MEMBERSHIP_INACTIVE_PLATFORM_ROLE } from './platformRoles';
import { pool } from './db';

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  : null;

let schemaReady: Promise<void> | null = null;

async function ensureDisputeLogSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS stripe_dispute_revocations (
            dispute_id VARCHAR(64) PRIMARY KEY,
            stripe_customer_id VARCHAR(255),
            platform_user_id INT,
            processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
      } finally {
        client.release();
      }
    })();
  }
  await schemaReady;
}

async function alreadyProcessed(disputeId: string): Promise<boolean> {
  await ensureDisputeLogSchema();
  const client = await pool.connect();
  try {
    const r = await client.query(
      `SELECT 1 FROM stripe_dispute_revocations WHERE dispute_id = $1`,
      [disputeId]
    );
    return (r.rowCount ?? 0) > 0;
  } finally {
    client.release();
  }
}

async function markProcessed(
  disputeId: string,
  stripeCustomerId: string | null,
  platformUserId: number | null
): Promise<void> {
  await ensureDisputeLogSchema();
  const client = await pool.connect();
  try {
    await client.query(
      `INSERT INTO stripe_dispute_revocations (dispute_id, stripe_customer_id, platform_user_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (dispute_id) DO NOTHING`,
      [disputeId, stripeCustomerId, platformUserId]
    );
  } finally {
    client.release();
  }
}

async function resolveCustomerIdFromCharge(chargeId: string): Promise<string | null> {
  if (!stripe) return null;
  const charge = await stripe.charges.retrieve(chargeId, {
    expand: ['invoice', 'payment_intent'],
  });

  const direct =
    typeof charge.customer === 'string' ? charge.customer : charge.customer?.id ?? null;
  if (direct?.startsWith('cus_')) return direct;

  const invoice =
    charge.invoice && typeof charge.invoice === 'object'
      ? (charge.invoice as Stripe.Invoice)
      : null;
  const fromInvoice =
    typeof invoice?.customer === 'string' ? invoice.customer : invoice?.customer?.id ?? null;
  if (fromInvoice?.startsWith('cus_')) return fromInvoice;

  return null;
}

async function cancelStripeSubscriptionsForCustomer(customerId: string): Promise<void> {
  if (!stripe) return;
  const statuses: Stripe.SubscriptionListParams.Status[] = ['active', 'trialing', 'past_due'];
  for (const status of statuses) {
    let startingAfter: string | undefined;
    for (let page = 0; page < 20; page++) {
      const list = await stripe.subscriptions.list({
        customer: customerId,
        status,
        limit: 100,
        starting_after: startingAfter,
      });
      for (const sub of list.data) {
        try {
          await stripe.subscriptions.cancel(sub.id);
        } catch (e) {
          console.warn(`cancel subscription ${sub.id} after dispute:`, e);
        }
        await Subscription.updateStatus(sub.id, 'canceled', false);
      }
      if (!list.has_more || list.data.length === 0) break;
      startingAfter = list.data[list.data.length - 1]?.id;
    }
  }
}

async function cancelDbSubscriptionsForCustomer(customerId: string): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE "Subscriptions"
       SET "Status" = 'canceled',
           "CancelAtPeriodEnd" = false,
           "CanceledAt" = COALESCE("CanceledAt", NOW())
       WHERE "StripeCustomerId" = $1 AND "Status" IN ('active', 'trialing', 'past_due')`,
      [customerId]
    );
  } finally {
    client.release();
  }
}

async function findPlatformUserByStripeCustomer(customerId: string) {
  const client = await pool.connect();
  try {
    const r = await client.query(
      `SELECT * FROM platform_users WHERE stripe_customer_id = $1 LIMIT 1`,
      [customerId]
    );
    return (r.rows[0] as Awaited<ReturnType<typeof PlatformUser.findById>>) ?? null;
  } finally {
    client.release();
  }
}

/**
 * Disputa perdida (aceptada contra el comercio): cancela acceso, desvincula Stripe
 * para que el miembro deba pagar de nuevo con un checkout nuevo.
 */
export async function revokeAccessAfterLostDispute(dispute: Stripe.Dispute): Promise<void> {
  if (dispute.status !== 'lost') return;

  const disputeId = dispute.id;
  if (await alreadyProcessed(disputeId)) {
    console.log(`ℹ️ Dispute ${disputeId} ya procesada`);
    return;
  }

  const chargeId = typeof dispute.charge === 'string' ? dispute.charge : dispute.charge?.id;
  if (!chargeId) {
    console.warn(`⚠️ Dispute ${disputeId} sin charge`);
    return;
  }

  const customerId = await resolveCustomerIdFromCharge(chargeId);
  if (!customerId) {
    console.warn(`⚠️ Dispute ${disputeId}: no se resolvió customer de Stripe`);
    await markProcessed(disputeId, null, null);
    return;
  }

  await cancelStripeSubscriptionsForCustomer(customerId);
  await cancelDbSubscriptionsForCustomer(customerId);

  const user = await findPlatformUserByStripeCustomer(customerId);
  if (user) {
    await PlatformUser.updateStripeCustomerId(user.id, null);
    await ensurePlatformUserRoleManualSchema();
    const fresh = (await PlatformUser.findById(user.id)) ?? user;
    if (!fresh.platform_role_manual) {
      await PlatformUser.updatePlatformRoleFromSync(
        fresh.id,
        MEMBERSHIP_INACTIVE_PLATFORM_ROLE
      );
      const discordId = fresh.discord_user_id?.trim();
      if (discordId) {
        await syncDiscordTraderRole(discordId, false).catch(() => null);
      }
    }
    console.log(
      `✅ Disputa ${disputeId}: Stripe desvinculado, rol visitante user ${user.id}`
    );
    await markProcessed(disputeId, customerId, user.id);
  } else {
    console.log(`✅ Disputa ${disputeId}: suscripciones canceladas para ${customerId} (sin platform_user)`);
    await markProcessed(disputeId, customerId, null);
  }
}

export type LostDisputeCronResult = {
  scanned: number;
  processed: number;
  alreadyDone: number;
  errors: Array<{ disputeId: string; message: string }>;
};

/** Revisión periódica en Stripe (p. ej. cron) por disputas perdidas no aplicadas aún. */
export async function syncLostDisputesFromStripe(options?: {
  lookbackDays?: number;
}): Promise<LostDisputeCronResult> {
  const result: LostDisputeCronResult = {
    scanned: 0,
    processed: 0,
    alreadyDone: 0,
    errors: [],
  };

  if (!stripe) return result;

  await ensureDisputeLogSchema();
  const lookbackDays = options?.lookbackDays ?? 120;
  const createdGte = Math.floor(Date.now() / 1000) - lookbackDays * 86400;

  let startingAfter: string | undefined;
  for (let page = 0; page < 50; page++) {
    const list = await stripe.disputes.list({
      limit: 100,
      starting_after: startingAfter,
      created: { gte: createdGte },
    });

    for (const dispute of list.data) {
      result.scanned += 1;
      if (dispute.status !== 'lost') continue;

      if (await alreadyProcessed(dispute.id)) {
        result.alreadyDone += 1;
        continue;
      }

      try {
        await revokeAccessAfterLostDispute(dispute);
        if (await alreadyProcessed(dispute.id)) {
          result.processed += 1;
        }
      } catch (err) {
        result.errors.push({
          disputeId: dispute.id,
          message: err instanceof Error ? err.message : String(err),
        });
      }
    }

    if (!list.has_more || list.data.length === 0) break;
    startingAfter = list.data[list.data.length - 1]?.id;
  }

  return result;
}