import { cookies } from 'next/headers';

export const ENROLLMENT_INTENT_COOKIE = 'enrollment_intent';
export type EnrollmentIntent = 'vip' | 'bootcamp';

const VALID: EnrollmentIntent[] = ['vip', 'bootcamp'];

export function parseEnrollmentIntent(value: unknown): EnrollmentIntent {
  if (value === 'bootcamp') return 'bootcamp';
  return 'vip';
}

export function getEnrollmentIntentFromCookies(): EnrollmentIntent {
  const raw = cookies().get(ENROLLMENT_INTENT_COOKIE)?.value;
  return parseEnrollmentIntent(raw);
}

export function unirseUrl(intent: EnrollmentIntent = 'vip'): string {
  return `/unirse?intent=${intent}`;
}