'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

/** Desplaza a #acceso cuando el usuario entra con ancla (/?register= redirige a /registro). */
export default function LandingScrollToAcceso() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const scroll = () => {
      const el = document.getElementById('acceso');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const auth = searchParams.get('auth');
    const register = searchParams.get('register');
    const shouldScroll =
      window.location.hash === '#acceso' ||
      auth === 'login' ||
      auth === 'register' ||
      register === '1';

    if (!shouldScroll) return;

    const t = window.setTimeout(scroll, 100);
    return () => window.clearTimeout(t);
  }, [searchParams]);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#acceso') {
        document.getElementById('acceso')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return null;
}