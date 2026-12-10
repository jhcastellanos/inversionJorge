import { redirect } from 'next/navigation';
import { requireMemberSession } from '../../../../lib/getCurrentMember';
import AcademyManagerPanel from '../../../../components/platform/AcademyManagerPanel';
import { PlatformAcademyModule } from '../../../../lib/platformAcademy';
import { PlatformHomeVideo } from '../../../../lib/platformHomeVideo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function AcademyManagerPage() {
  const { access } = await requireMemberSession();
  if (access.role !== 'admin') redirect('/app');

  let modules: Awaited<ReturnType<typeof PlatformAcademyModule.findAllAdminWithLessons>> = [];
  try {
    modules = await PlatformAcademyModule.findAllAdminWithLessons();
  } catch {
    modules = [];
  }

  let featuredLessonId: number | null = null;
  try {
    const homeVideo = await PlatformHomeVideo.getRow();
    featuredLessonId =
      typeof homeVideo.academy_lesson_id === 'number' ? homeVideo.academy_lesson_id : null;
  } catch {
    featuredLessonId = null;
  }

  return (
    <AcademyManagerPanel
      initialModules={modules}
      initialFeaturedLessonId={featuredLessonId}
    />
  );
}
