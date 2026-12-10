import { pool } from './db';
import { resolveVideoEmbed } from './videoEmbed';
import { PlatformAcademyLesson, type PlatformAcademyLessonRow } from './platformAcademy';

export type PlatformHomeVideoRow = {
  id: number;
  title: string | null;
  video_url: string | null;
  academy_lesson_id: number | null;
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
          ALTER TABLE platform_home_video
          ADD COLUMN IF NOT EXISTS academy_lesson_id INT REFERENCES platform_academy_lessons(id) ON DELETE SET NULL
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
    if (!row.is_published) return null;

    let videoUrl = row.video_url?.trim() || '';
    let title = row.title?.trim() || null;

    if (row.academy_lesson_id) {
      const lesson = await PlatformAcademyLesson.findById(row.academy_lesson_id);
      if (!lesson || !lesson.is_published || lesson.lesson_type === 'pdf') return null;
      const fromLesson = lesson.file_url?.trim();
      if (!fromLesson) return null;
      videoUrl = fromLesson;
      title = lesson.title?.trim() || title;
    }

    if (!videoUrl) return null;
    const embed = resolveVideoEmbed(videoUrl);
    if (!embed) return null;
    return {
      title,
      video_url: videoUrl,
      embed,
    };
  },

  async setFromAcademyLesson(lesson: PlatformAcademyLessonRow): Promise<PlatformHomeVideoRow> {
    if (lesson.lesson_type === 'pdf') {
      throw new Error('Un PDF no puede mostrarse como video en el inicio');
    }
    const url = lesson.file_url?.trim();
    if (!url) {
      throw new Error('La lección no tiene archivo o URL de video');
    }
    const embed = resolveVideoEmbed(url);
    if (!embed) {
      throw new Error(
        'URL no compatible con el inicio. Usa MP4 (R2), YouTube o Vimeo, o un enlace válido.'
      );
    }
    await ensurePlatformHomeVideoSchema();
    const client = await pool.connect();
    try {
      const result = await client.query(
        `UPDATE platform_home_video
         SET title = $1,
             video_url = $2,
             academy_lesson_id = $3,
             is_published = $4,
             updated_at = NOW()
         WHERE id = 1
         RETURNING *`,
        [
          lesson.title?.trim().slice(0, 255) || null,
          url,
          lesson.id,
          Boolean(lesson.is_published),
        ]
      );
      return result.rows[0] as PlatformHomeVideoRow;
    } finally {
      client.release();
    }
  },

  async clearAcademyLessonLink(lessonId: number): Promise<void> {
    await ensurePlatformHomeVideoSchema();
    const client = await pool.connect();
    try {
      await client.query(
        `UPDATE platform_home_video
         SET academy_lesson_id = NULL, is_published = false, updated_at = NOW()
         WHERE id = 1 AND academy_lesson_id = $1`,
        [lessonId]
      );
    } finally {
      client.release();
    }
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
         SET title = $1,
             video_url = $2,
             is_published = $3,
             academy_lesson_id = NULL,
             updated_at = NOW()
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