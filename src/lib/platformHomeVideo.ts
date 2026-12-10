import { pool } from './db';
import { resolveVideoEmbed } from './videoEmbed';

export type PlatformHomeVideoRow = {
  id: number;
  title: string | null;
  video_url: string | null;
  is_published: boolean;
  updated_at: Date;
};

export type PublicHomeVideo = {
  title: string | null;
  video_url: string;
  embed: NonNullable<ReturnType<typeof resolveVideoEmbed>>;
};

let schemaReady: Promise<void> | null = null;

export async function ensurePlatformHomeVideoSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS platform_home_video (
            id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
            title VARCHAR(255),
            video_url TEXT,
            is_published BOOLEAN NOT NULL DEFAULT false,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
        await client.query(`
          INSERT INTO platform_home_video (id, title, video_url, is_published)
          VALUES (1, NULL, NULL, false)
          ON CONFLICT (id) DO NOTHING
        `);
      } finally {
        client.release();
      }
    })();
  }
  await schemaReady;
}

export const PlatformHomeVideo = {
  async getRow(): Promise<PlatformHomeVideoRow> {
    await ensurePlatformHomeVideoSchema();
    const client = await pool.connect();
    try {
      const result = await client.query(`SELECT * FROM platform_home_video WHERE id = 1`);
      return result.rows[0] as PlatformHomeVideoRow;
    } finally {
      client.release();
    }
  },

  async getPublishedForHome(): Promise<PublicHomeVideo | null> {
    const row = await this.getRow();
    if (!row.is_published || !row.video_url?.trim()) return null;
    const embed = resolveVideoEmbed(row.video_url);
    if (!embed) return null;
    return {
      title: row.title?.trim() || null,
      video_url: row.video_url.trim(),
      embed,
    };
  },

  async upsert(data: {
    title?: string | null;
    video_url?: string | null;
    is_published?: boolean;
  }): Promise<PlatformHomeVideoRow> {
    await ensurePlatformHomeVideoSchema();
    const current = await this.getRow();

    const title =
      data.title !== undefined
        ? data.title?.trim().slice(0, 255) || null
        : current.title;
    let video_url =
      data.video_url !== undefined
        ? data.video_url?.trim() || null
        : current.video_url;

    if (video_url) {
      const embed = resolveVideoEmbed(video_url);
      if (!embed) {
        throw new Error('URL de video no válida. Usa YouTube, Vimeo o un enlace directo .mp4');
      }
    }

    const is_published =
      data.is_published !== undefined ? Boolean(data.is_published) : current.is_published;

    const client = await pool.connect();
    try {
      const result = await client.query(
        `UPDATE platform_home_video
         SET title = $1, video_url = $2, is_published = $3, updated_at = NOW()
         WHERE id = 1
         RETURNING *`,
        [title, video_url, is_published && Boolean(video_url)]
      );
      return result.rows[0] as PlatformHomeVideoRow;
    } finally {
      client.release();
    }
  },
};