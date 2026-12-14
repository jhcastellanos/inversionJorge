import type { MembershipRecord } from './membershipPlans';
import { findPlanDefinition, getMembershipPresentation, getMonthlyBasePrice } from './membershipPlans';

export type VipLandingPricing = {
  name: string;
  priceLabel: string;
  intervalLabel: string;
};

const VIP_PRICE_TOKEN = '{{VIP_PRICE}}';

export function applyLandingPromotionPricing<
  T extends { faqs: { q: string; a: string }[] },
>(promo: T, pricing: VipLandingPricing): T {
  return {
    ...promo,
    faqs: promo.faqs.map((item) => ({
      ...item,
      a: item.a.split(VIP_PRICE_TOKEN).join(pricing.priceLabel),
    })),
  };
}

/** Plan mensual recomendado para mostrar en la landing (trading en vivo). */
export function getVipLandingPricing(
  memberships: Array<{ Name: string; MonthlyPrice: number | string; Description?: string }>
) {
  const monthlyBase = getMonthlyBasePrice(memberships);
  const trading =
    memberships.find((m) => /trading|vivo|jorge/i.test(m.Name)) ??
    memberships.find((m) => findPlanDefinition(m.Name)?.key === 'mensual') ??
    memberships[0];

  if (!trading) {
    return { name: 'Trading en vivo con Jorge y Guille', priceLabel: '$50 USD / mes', intervalLabel: 'mes' };
  }

  const presentation = monthlyBase > 0 ? getMembershipPresentation(trading, monthlyBase) : null;
  const charge = presentation?.totalPrice ?? Number(trading.MonthlyPrice);
  const formatted = Number.isFinite(charge) ? `$${Math.round(charge)} USD` : String(trading.MonthlyPrice);

  return {
    name: trading.Name,
    priceLabel: `${formatted} / mes`,
    intervalLabel: 'mes',
  };
}