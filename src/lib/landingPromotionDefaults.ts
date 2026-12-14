import type { LandingPromotionContent } from './platformLandingPromotion';

/** Contenido inicial Bootcamp ene 2027 (se puede editar en admin sin redeploy). */
export const DEFAULT_BOOTCAMP_PROMOTION: LandingPromotionContent = {
  kind: 'bootcamp',
  is_published: true,
  promo_starts_at: null,
  promo_ends_at: null,
  hero_eyebrow: 'PRÓXIMO EVENTO · ENERO 2027',
  hero_title: 'Bootcamp de Swing y Gestión de Riesgos',
  hero_subtitle:
    'Dos días para aprender la estrategia que utilizamos en nuestra operativa y desarrollar un plan para gestionar tu capital.',
  hero_event_lines: [
    '4 y 5 de enero de 2027',
    '6:00 PM · Hora Miami (ET)',
    'Dos clases en vivo',
  ],
  hero_vip_note: 'Incluido para miembros VIP de Inversión Real.',
  stats_title: 'Una estrategia que ya estamos poniendo en práctica',
  stats_value: '88.24%',
  stats_label: 'Win Rate de nuestra estrategia de Swing Trading Semanal',
  stats_body:
    'Estos son los resultados históricos registrados en nuestra operativa de Swing Trading Semanal entre el 13 de noviembre y el 8 de diciembre de 2026. Pero tener una estrategia con un alto porcentaje de aciertos no es suficiente. Saber cuánto arriesgar y cómo proteger tu capital es igual de importante.',
  stats_disclaimer:
    'Resultados históricos de operaciones cerradas. No garantizan rendimientos futuros.',
  program_title: 'Dos días. Dos disciplinas.',
  program_days: [
    {
      day_label: 'DÍA 01 · 4 ENERO',
      title: 'Swing Trading Semanal',
      schedule: '6:00 PM · Hora Miami',
      description:
        'Conoce la metodología que utilizamos para identificar oportunidades de Swing Trading con contratos de opciones semanales.',
      bullets: [
        'Selección de activos',
        'Identificación de oportunidades',
        'Uso de soportes y resistencias',
        'Indicador BigBeluga',
        'Selección de contratos de opciones semanales',
        'Planificación de entradas y salidas',
        'Ejemplos de nuestra operativa real',
      ],
    },
    {
      day_label: 'DÍA 02 · 5 ENERO',
      title: 'Gestión de Riesgos',
      schedule: '6:00 PM · Hora Miami',
      description:
        'Aprende a construir un plan de gestión de riesgos adaptado al tamaño de tu cuenta.',
      bullets: [
        'Riesgo por operación',
        'Tamaño de posición',
        'Relación riesgo-recompensa',
        'Escalamiento progresivo del capital',
        'Gestión de pérdidas',
        'Construcción de un plan de trading',
        'Ejemplos y escenarios prácticos',
      ],
    },
  ],
  vip_section_title: 'Mucho más que dos clases',
  vip_section_body:
    'Al formar parte del VIP de Inversión Real, tendrás acceso a nuestra comunidad de trading y podrás acompañarnos en nuestra operativa en vivo con Jorge y Guille.',
  vip_benefits: [
    'Trading en vivo con Jorge y Guille',
    'Acceso a la comunidad privada de Discord',
    'Seguimiento de nuestra operativa',
    'Acceso al Bootcamp de Swing y Gestión de Riesgos',
  ],
  membership_product_name: 'Trading en vivo con Jorge y Guille',
  faqs: [
    {
      q: '¿Qué incluye el Bootcamp?',
      a: 'Dos clases en vivo sobre Swing Trading Semanal y Gestión de Riesgos.',
    },
    {
      q: '¿Tengo que pagar el Bootcamp si ya soy miembro VIP?',
      a: 'No. El acceso está incluido en tu membresía VIP activa.',
    },
    {
      q: '¿Puedo asistir sin pertenecer al VIP?',
      a: 'Podrás adquirir el acceso a ambas clases cuando esté habilitada la modalidad de inscripción independiente.',
    },
    {
      q: '¿Necesito una cuenta de Discord?',
      a: 'Sí. Debes vincular tu cuenta de Discord para completar el proceso de acceso a nuestra comunidad.',
    },
    {
      q: '¿Cuánto cuesta la membresía VIP?',
      a: 'Actualmente, {{VIP_PRICE}} (suscripción mensual vía Stripe).',
    },
    {
      q: '¿En qué horario serán las clases?',
      a: 'El 4 y 5 de enero de 2027, a las 6:00 PM, hora Miami.',
    },
  ],
  fallback_hero_title: 'Trading en vivo con Jorge y Guille',
  fallback_hero_subtitle:
    'Comunidad VIP, operativa en vivo y academia para miembros. Conecta Discord, activa tu membresía y entra al CRM.',
  bootcamp_standalone_enabled: false,
  bootcamp_standalone_price_label: null,
};

export const DEFAULT_COMMUNITY_FALLBACK = DEFAULT_BOOTCAMP_PROMOTION;