import Stripe from 'stripe';
import { getSiteBaseUrl } from './siteUrl';
import {
  COMPLETE_COURSE_PACKAGE_TITLE,
  getCompleteCoursePackageStripePriceId,
  isCompleteCoursePackageCheckoutEnabled,
} from './completeCoursePackageConfig';
import { PlatformUser } from './platformUsers';
import { grantCompleteCoursePackageFromPurchase } from './memberCompleteCoursePackage';
import { syncMemberEntitlementsForUser } from './membershipEntitlementSync';
import { linkPlatformUserToStripeCustomerAndSync } from './linkPlatformUserStripe';
import { recordCompleteCoursePackagePurchaseIfNew } from './completeCoursePackagePurchases';

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  : null;

export async function createCompleteCoursePackageCheckoutSession(
  userId: number,
  host?: string | null,
  protocol?: string | null
): Promise<{ url: string }> {
  if (!stripe || !isCompleteCoursePackageCheckoutEnabled()) {
    throw new Error('Paquete completo aún no disponible para compra');
  }

  const priceId = getCompleteCoursePackageStripePriceId()!;
  const user = await PlatformUser.findById(userId);
  if (!user) throw new Error('Usuario no encontrado');

  const baseUrl = getSiteBaseUrl(host, protocol);

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    customer_email: user.email,
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: {
      type: 'complete_course_package',
      platformUserId: String(userId),
      productTitle: COMPLETE_COURSE_PACKAGE_TITLE,
    },
    success_url: `${baseUrl}/app/planes?complete_package=success`,
    cancel_url: `${baseUrl}/app/planes?complete_package=cancel`,
  });

  if (!session.url) throw new Error('No se pudo crear la sesión de pago');
  return { url: session.url };
}

export async function fulfillCompleteCoursePackageFromCheckoutSession(
  session: Stripe.Checkout.Session
): Promise<void> {
  if (session.metadata?.type !== 'complete_course_package') return;
  if (session.payment_status !== 'paid' && session.status !== 'complete') {
    console.log('ℹ️ complete_course_package session not paid yet, skipping');
    return;
  }

  const userIdRaw = session.metadata?.platformUserId;
  let userId = userIdRaw ? Number.parseInt(userIdRaw, 10) : NaN;
  if (!Number.isFinite(userId)) {
    const email =
      session.customer_details?.email?.trim() || session.customer_email?.trim() || '';
    if (!email) {
      console.warn('complete_course_package: sin userId ni email');
      return;
    }
    const user = await PlatformUser.findByEmail(email);
    if (!user) {
      console.warn('complete_course_package: usuario no encontrado', email);
      return;
    }
    userId = user.id;
  }

  const purchasedAt = session.created ? new Date(session.created * 1000) : new Date();

  const inserted = await recordCompleteCoursePackagePurchaseIfNew({
    userId,
    stripeCheckoutSessionId: session.id,
    purchasedAt,
  });

  if (!inserted) {
    console.log(`ℹ️ complete_course_package ya procesado: ${session.id}`);
    return;
  }

  await grantCompleteCoursePackageFromPurchase(userId, purchasedAt);

  const customerId =
    typeof session.customer === 'string' ? session.customer : session.customer?.id;
  const email = session.customer_details?.email?.trim() || session.customer_email?.trim() || '';

  if (customerId && email) {
    await linkPlatformUserToStripeCustomerAndSync(customerId, email, { platformUserId: userId });
  }

  await syncMemberEntitlementsForUser(userId);
  console.log(`✅ Paquete completo activado para user ${userId}`);
}