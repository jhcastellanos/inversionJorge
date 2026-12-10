import { PlatformAcademyLesson } from './platformAcademy';
import { PlatformHomeVideo } from './platformHomeVideo';

/** Aplica «mostrar en inicio» al guardar una lección de academia. */
export async function applyAcademyLessonHomeFeature(
  lessonId: number,
  featureOnHome: boolean
): Promise<void> {
  if (featureOnHome) {
    const lesson = await PlatformAcademyLesson.findById(lessonId);
    if (!lesson) return;
    await PlatformHomeVideo.setFromAcademyLesson(lesson);
    return;
  }
  await PlatformHomeVideo.clearAcademyLessonLink(lessonId);
}

export async function refreshHomeVideoIfAcademyLesson(lessonId: number): Promise<void> {
  const row = await PlatformHomeVideo.getRow();
  if (row.academy_lesson_id !== lessonId) return;
  const lesson = await PlatformAcademyLesson.findById(lessonId);
  if (!lesson) {
    await PlatformHomeVideo.clearAcademyLessonLink(lessonId);
    return;
  }
  await PlatformHomeVideo.setFromAcademyLesson(lesson);
}