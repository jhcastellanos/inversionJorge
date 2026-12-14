import { pool } from './db';
import { DEFAULT_BOOTCAMP_PROMOTION } from './landingPromotionDefaults';

export type LandingProgramDay = {
  day_label: string;
  title: string;
  schedule: string;
  description: string;
  bullets: string[];
};

export type LandingFaq = { q: string; a: string };

export type LandingPromotionContent = {
  kind: 'bootcamp' | 'community';
  is_published: boolean;
  promo_starts_at: string | null;
  promo_ends_at: string | null;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  hero_event_lines: string[];
  hero_vip_note: string;
  stats_title: string;
  stats_value: string;
  stats_label: string;
  stats_body: string;
  stats_disclaimer: string;
  program_title: string;
  program_days: LandingProgramDay[];
  vip_section_title: string;
  vip_section_body: string;
  vip_benefits: string[];
  membership_product_name: string;
  faqs: LandingFaq[];
  fallback_hero_title: string;
  fallback_hero_subtitle: string;
  bootcamp_standalone_enabled: boolean;
  bootcamp_standalone_price_label: string | null;
};

type Row = {
  id: number;
  content: LandingPromotionContent;
  updated_at: Date;
};

let schemaReady: Promise<void> | null = null;

export async function ensureLandingPromotionSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS platform_landing_promotion (
            id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
            content JSONB NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
        await client.query(
          `INSERT INTO platform_landing_promotion (id, content)
           VALUES (1, $1::jsonb)
           ON CONFLICT (id) DO NOTHING`,
          [JSON.stringify(DEFAULT_BOOTCAMP_PROMOTION)]
        );
      } finally {
        client.release();
      }
    })();
  }
  await schemaReady;
}

function isPromoScheduleActive(
  content: LandingPromotionContent,
  now = new Date()
): boolean {
  if (!content.is_published) return false;
  if (content.promo_starts_at) {
    const start = new Date(content.promo_starts_at);
    if (!Number.isNaN(start.getTime()) && now < start) return false;
  }
  if (content.promo_ends_at) {
    const end = new Date(content.promo_ends_at);
    if (!Number.isNaN(end.getTime()) && now > end) return false;
  }
  return true;
}

export function resolveLandingView(
  content: LandingPromotionContent,
  now = new Date()
): LandingPromotionContent & { show_bootcamp: boolean } {
  const active = isPromoScheduleActive(content, now);
  if (active && content.kind === 'bootcamp') {
    return { ...content, show_bootcamp: true };
  }
  return {
    ...content,
    hero_title: content.fallback_hero_title,
    hero_subtitle: content.fallback_hero_subtitle,
    hero_eyebrow: 'INVERSIÓN REAL',
    show_bootcamp: false,
  };
}

export const PlatformLandingPromotion = {
  async getContent(): Promise<LandingPromotionContent> {
    await ensureLandingPromotionSchema();
    const client = await pool.connect();
    try {
      const result = await client.query(`SELECT content FROM platform_landing_promotion WHERE id = 1`);
      const raw = result.rows[0]?.content;
      return (raw as LandingPromotionContent) ?? DEFAULT_BOOTCAMP_PROMOTION;
    } finally {
      client.release();
    }
  },

  async getForPublic(now = new Date()) {
    const content = await this.getContent();
    return resolveLandingView(content, now);
  },

  async updateContent(content: LandingPromotionContent): Promise<LandingPromotionContent> {
    await ensureLandingPromotionSchema();
    const client = await pool.connect();
    try {
      const result = await client.query(
        `UPDATE platform_landing_promotion
         SET content = $1::jsonb, updated_at = NOW()
         WHERE id = 1
         RETURNING content`,
        [JSON.stringify(content)]
      );
      return result.rows[0].content as LandingPromotionContent;
    } finally {
      client.release();
    }
  },
};