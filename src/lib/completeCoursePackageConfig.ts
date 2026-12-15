import Stripe from 'stripe';

/** Paquete completo: pago único, academia de por vida + 1 mes Trader + crédito 1-1. */

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  : null;

export const COMPLETE_COURSE_PACKAGE_TITLE =
  'Paquete completo de clases';

export const COMPLETE_COURSE_PACKAGE_LAUNCH_AT = new Date('2027-01-11T05:00:00.000Z');

export const COMPLETE_COURSE_PACKAGE_TRADER_DAYS = 30;

/** Acceso estudiante “de por vida” en plataforma (fecha lejana). */
export const COMPLETE_COURSE_PACKAGE_LIFETIME_UNTIL = new Date('2099-12-31T23:59:59.000Z');

export const COMPLETE_COURSE_PACKAGE_BENEFITS = [
  '14 clases grabadas con acceso permanente en la plataforma',
  'Una sesión 1-a-1 de 40 minutos (incluida en el paquete)',
  '1 mes de rol Trader: operativa en vivo en Discord',
  'Tras ese mes, conservas rol Estudiante y todo el contenido grabado',
];

export function getCompleteCoursePackageStripePriceId(): string | null {
  const id = process.env.STRIPE_COMPLETE_COURSE_PACKAGE_PRICE_ID?.trim();
  return id || null;
}

export function isCompleteCoursePackageLaunched(now = new Date()): boolean {
  return now.getTime() >= COMPLETE_COURSE_PACKAGE_LAUNCH_AT.getTime();
}

export function isCompleteCoursePackageCheckoutEnabled(now = new Date()): boolean {
  return (
    isCompleteCoursePackageLaunched(now) &&
    Boolean(getCompleteCoursePackageStripePriceId() && process.env.STRIPE_SECRET_KEY)
  );
}

export function formatCompleteCoursePackageLaunchDateEs(): string {
  return COMPLETE_COURSE_PACKAGE_LAUNCH_AT.toLocaleDateString('es-MX', {
    timeZone: 'America/New_York',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Precio para pantalla (servidor). No usar antes del lanzamiento. */
function getCompleteCoursePackageDisplayPriceUsdFromEnv(): number | null {
  const raw = process.env.COMPLETE_COURSE_PACKAGE_DISPLAY_PRICE_USD?.trim();
  if (!raw) return null;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

async function resolveStripePriceUsd(): Promise<number | null> {
  const priceId = getCompleteCoursePackageStripePriceId();
  if (!priceId || !stripe) return null;
  try {
    const price = await stripe.prices.retrieve(priceId);
    if (price.unit_amount == null) return null;
    return price.unit_amount / 100;
  } catch {
    return null;
  }
}

/** Solo después de `COMPLETE_COURSE_PACKAGE_LAUNCH_AT`. Antes devuelve siempre null. */
export async function resolveCompleteCoursePackagePriceLabel(
  now = new Date()
): Promise<string | null> {
  if (!isCompleteCoursePackageLaunched(now)) return null;

  const fromEnv = getCompleteCoursePackageDisplayPriceUsdFromEnv();
  const usd = fromEnv ?? (await resolveStripePriceUsd());
  if (usd == null) return null;

  const rounded = Number.isInteger(usd) ? String(usd) : usd.toFixed(2);
  return `$${rounded} USD · pago único`;
}

export async function getCompleteCoursePackagePublicInfo(now = new Date()) {
  const launched = isCompleteCoursePackageLaunched(now);
  const checkoutEnabled = isCompleteCoursePackageCheckoutEnabled(now);
  const priceLabel = launched ? await resolveCompleteCoursePackagePriceLabel(now) : null;

  return {
    title: COMPLETE_COURSE_PACKAGE_TITLE,
    benefits: COMPLETE_COURSE_PACKAGE_BENEFITS,
    launchDateLabel: formatCompleteCoursePackageLaunchDateEs(),
    launched,
    checkoutEnabled,
    /** UI “Próximamente” hasta el día de lanzamiento (precio nunca antes). */
    comingSoon: !launched,
    priceLabel,
    traderDays: COMPLETE_COURSE_PACKAGE_TRADER_DAYS,
  };
}