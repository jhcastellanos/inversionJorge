import Link from 'next/link';
import type { LandingPromotionContent } from '../../lib/platformLandingPromotion';
import LandingFaqAccordion from './LandingFaqAccordion';

type VipMemberState = {
  firstName: string;
  subscriptionActive: boolean;
};

type Pricing = { name: string; priceLabel: string };

const section = 'py-12 sm:py-16 border-t ventic-border text-center';
const prose = 'max-w-2xl mx-auto leading-relaxed';

export default function BootcampLandingPage({
  promo,
  pricing,
  vipMember,
}: {
  promo: LandingPromotionContent & { show_bootcamp: boolean };
  pricing: Pricing;
  vipMember?: VipMemberState | null;
}) {
  const showBootcamp = promo.show_bootcamp;
  const vipCta = '/api/member/enrollment-intent?intent=vip';
  const bootcampCta = '/api/member/enrollment-intent?intent=bootcamp';

  return (
    <>
      <section
        id="bootcamp"
        className="pt-8 sm:pt-14 pb-12 sm:pb-16 flex flex-col items-center text-center"
      >
        {vipMember?.subscriptionActive ? (
          <div className="w-full rounded-2xl border border-[var(--ventic-accent)]/40 bg-ventic-accent-soft/40 p-6 sm:p-8 mb-8 max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--ventic-accent)]">
              Hola, {vipMember.firstName}
            </p>
            <h2 className="text-2xl font-bold ventic-text mt-2">Tu membresía VIP incluye el Bootcamp</h2>
            <p className="text-sm ventic-muted mt-2">
              Revisa el programa, el calendario en el CRM y prepárate para las sesiones en vivo.
            </p>
            <div className="flex flex-wrap gap-3 mt-5 justify-center">
              <Link
                href="/app/calendario"
                className="rounded-lg bg-[var(--ventic-accent)] px-5 py-2.5 text-sm font-bold text-white"
              >
                Ver calendario
              </Link>
              <Link
                href="/app"
                className="rounded-lg border ventic-border px-5 py-2.5 text-sm font-semibold ventic-text"
              >
                Ir al CRM
              </Link>
            </div>
          </div>
        ) : null}

        <p className="text-xs font-bold tracking-[0.2em] text-[var(--ventic-accent)]">{promo.hero_eyebrow}</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold ventic-text mt-4 leading-tight max-w-3xl mx-auto">
          {promo.hero_title}
        </h1>
        <p className={`mt-5 text-base sm:text-lg ventic-muted ${prose}`}>{promo.hero_subtitle}</p>
        {showBootcamp && promo.hero_event_lines.length > 0 && (
          <ul className="mt-6 space-y-1 text-sm ventic-text max-w-md mx-auto">
            {promo.hero_event_lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3 justify-center w-full">
          <Link
            href={vipMember?.subscriptionActive ? '/app' : vipCta}
            className="inline-flex justify-center rounded-lg bg-[var(--ventic-accent)] px-6 py-3.5 text-sm font-bold text-white hover:bg-[var(--ventic-accent-hover)]"
          >
            {vipMember?.subscriptionActive ? 'Entrar a la plataforma' : 'Quiero acceder al Bootcamp'}
          </Link>
          {showBootcamp && (
            <a
              href="#programa"
              className="inline-flex justify-center rounded-lg border ventic-border px-6 py-3.5 text-sm font-semibold ventic-text hover:bg-ventic-accent-soft"
            >
              Descubrir el programa
            </a>
          )}
        </div>
        {showBootcamp && promo.hero_vip_note && (
          <p className="mt-4 text-xs sm:text-sm ventic-muted max-w-lg mx-auto">{promo.hero_vip_note}</p>
        )}
      </section>

      {showBootcamp && (
        <section className={section}>
          <h2 className={`text-xl sm:text-2xl font-bold ventic-text ${prose}`}>{promo.stats_title}</h2>
          <p className="text-5xl sm:text-6xl font-extrabold text-[var(--ventic-accent)] mt-8">
            {promo.stats_value}
          </p>
          <p className="text-sm font-medium ventic-text mt-2">{promo.stats_label}</p>
          <p className={`text-sm ventic-muted mt-6 ${prose}`}>{promo.stats_body}</p>
          <p className="text-xs ventic-muted max-w-xl mx-auto mt-6">{promo.stats_disclaimer}</p>
        </section>
      )}

      {showBootcamp && (
        <section id="programa" className={section}>
          <h2 className="text-2xl sm:text-3xl font-bold ventic-text">{promo.program_title}</h2>
          <div className="mt-10 grid md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left">
            {promo.program_days.map((day) => (
              <article
                key={day.day_label}
                className="rounded-2xl border ventic-border ventic-surface p-6 sm:p-8 text-center"
              >
                <p className="text-xs font-bold tracking-wider text-[var(--ventic-accent)]">{day.day_label}</p>
                <h3 className="text-xl font-bold ventic-text mt-2">{day.title}</h3>
                <p className="text-sm text-[var(--ventic-accent-muted)] mt-1">{day.schedule}</p>
                <p className="text-sm ventic-muted mt-4 leading-relaxed">{day.description}</p>
                <ul className="mt-4 space-y-2 text-sm ventic-text inline-block text-left mx-auto">
                  {day.bullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="text-[var(--ventic-accent)] shrink-0">✓</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <div className="mt-10">
            <Link
              href={vipCta}
              className="inline-flex rounded-lg bg-[var(--ventic-accent)] px-6 py-3 text-sm font-bold text-white"
            >
              Quiero participar en ambas clases
            </Link>
          </div>
        </section>
      )}

      <section id="membresia-vip" className={section}>
        <h2 className="text-2xl sm:text-3xl font-bold ventic-text">{promo.vip_section_title}</h2>
        <p className={`mt-4 ventic-muted ${prose}`}>{promo.vip_section_body}</p>
        <ul className="mt-6 space-y-3 max-w-md mx-auto text-sm ventic-text">
          {promo.vip_benefits.map((b) => (
            <li key={b} className="flex gap-2 justify-center">
              <span className="text-[var(--ventic-accent)]">✓</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left md:text-center">
          <article className="rounded-2xl border-2 border-[var(--ventic-accent)]/50 ventic-surface p-6 sm:p-8 relative">
            <span className="absolute top-4 right-4 text-[10px] font-bold uppercase text-[var(--ventic-accent)]">
              Recomendado
            </span>
            <p className="text-xs font-bold uppercase tracking-wider ventic-muted">Membresía VIP</p>
            <h3 className="text-lg font-bold ventic-text mt-2">{pricing.name}</h3>
            <p className="text-3xl font-extrabold ventic-text mt-4">{pricing.priceLabel}</p>
            <p className="text-sm ventic-muted mt-2">Suscripción recurrente · acceso al Bootcamp incluido</p>
            <Link
              href={vipCta}
              className="mt-6 block text-center rounded-lg bg-[var(--ventic-accent)] py-3 text-sm font-bold text-white"
            >
              Unirme al VIP
            </Link>
          </article>
          <article className="rounded-2xl border ventic-border ventic-surface p-6 sm:p-8 opacity-90">
            <p className="text-xs font-bold uppercase tracking-wider ventic-muted">Solo Bootcamp</p>
            <h3 className="text-lg font-bold ventic-text mt-2">Acceso exclusivo al Bootcamp</h3>
            <p className="text-sm ventic-muted mt-4">Dos clases en vivo sin membresía VIP completa.</p>
            {promo.bootcamp_standalone_enabled && promo.bootcamp_standalone_price_label ? (
              <>
                <p className="text-2xl font-bold ventic-text mt-4">{promo.bootcamp_standalone_price_label}</p>
                <Link
                  href={bootcampCta}
                  className="mt-6 block text-center rounded-lg border ventic-border py-3 text-sm font-semibold"
                >
                  Inscribirme al Bootcamp
                </Link>
              </>
            ) : (
              <p className="mt-6 text-sm ventic-muted rounded-lg border border-dashed ventic-border px-4 py-3 text-center">
                Inscripción independiente disponible próximamente. Mientras tanto, el Bootcamp está incluido en el
                VIP.
              </p>
            )}
          </article>
        </div>
      </section>

      <section id="como-empezar" className={section}>
        <h2 className="text-2xl font-bold ventic-text">Empieza en cuatro sencillos pasos</h2>
        <ol className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            ['01', 'Crea tu cuenta'],
            ['02', 'Conecta tu Discord'],
            ['03', 'Activa tu membresía'],
            ['04', 'Accede a nuestra comunidad'],
          ].map(([n, t]) => (
            <li key={n} className="rounded-xl border ventic-border ventic-surface p-5">
              <p className="text-2xl font-bold text-[var(--ventic-accent)]">{n}</p>
              <p className="text-sm font-medium ventic-text mt-2">{t}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <Link href={vipCta} className="inline-flex rounded-lg bg-[var(--ventic-accent)] px-6 py-3 text-sm font-bold text-white">
            Comenzar ahora
          </Link>
        </div>
      </section>

      {promo.faqs.length > 0 && (
        <section id="faq" className={`${section} max-w-2xl mx-auto w-full`}>
          <h2 className="text-2xl font-bold ventic-text mb-6">Preguntas frecuentes</h2>
          <div className="text-left">
            <LandingFaqAccordion items={promo.faqs} />
          </div>
        </section>
      )}

      <section className="py-14 sm:py-20 border-t ventic-border text-center">
        <h2 className="text-2xl sm:text-3xl font-bold ventic-text">Comienza el 2027 operando con un plan</h2>
        <p className={`mt-4 text-sm ventic-muted ${prose}`}>
          Una estrategia para identificar oportunidades. Una gestión de riesgos para proteger tu capital. Una
          comunidad para acompañarte en el proceso.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">
          <Link href={vipCta} className="rounded-lg bg-[var(--ventic-accent)] px-6 py-3 text-sm font-bold text-white">
            Únete al VIP de Inversión Real
          </Link>
          <Link href="#acceso" className="rounded-lg border ventic-border px-6 py-3 text-sm font-semibold ventic-text">
            Ya tengo una cuenta
          </Link>
        </div>
      </section>
    </>
  );
}