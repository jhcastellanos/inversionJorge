export type CompleteCoursePackagePublicInfo = {
  title: string;
  benefits: string[];
  launchDateLabel: string;
  launched: boolean;
  checkoutEnabled: boolean;
  comingSoon: boolean;
  /** null hasta la fecha de lanzamiento; luego según Stripe / env de servidor. */
  priceLabel: string | null;
  traderDays: number;
};