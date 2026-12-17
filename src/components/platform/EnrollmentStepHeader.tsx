const STEPS = [
  { n: 1, label: 'Cuenta' },
  { n: 2, label: 'Discord' },
  { n: 3, label: 'Membresía' },
  { n: 4, label: 'Portal' },
] as const;

export default function EnrollmentStepHeader({
  current,
  title,
  subtitle,
}: {
  current: 1 | 2 | 3 | 4;
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="text-center mb-8">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--ventic-accent)]">
        Proceso guiado · paso {current} de 4
      </p>
      <h1 className="text-2xl sm:text-3xl font-bold ventic-text mt-2">{title}</h1>
      {subtitle ? <p className="text-sm ventic-muted mt-2 max-w-md mx-auto">{subtitle}</p> : null}
      <ol className="mt-6 flex justify-center gap-1 sm:gap-2" aria-label="Pasos del registro">
        {STEPS.map((step) => {
          const done = step.n < current;
          const active = step.n === current;
          return (
            <li
              key={step.n}
              className={`flex flex-col items-center min-w-[3.5rem] sm:min-w-[4.5rem] ${
                active ? 'ventic-text' : 'ventic-muted'
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold border ${
                  done
                    ? 'bg-[var(--ventic-accent)] text-white border-transparent'
                    : active
                      ? 'border-[var(--ventic-accent)] text-[var(--ventic-accent)]'
                      : 'ventic-border'
                }`}
              >
                {done ? '✓' : step.n}
              </span>
              <span className={`mt-1 text-[10px] sm:text-xs font-medium ${active ? 'text-[var(--ventic-accent)]' : ''}`}>
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </header>
  );
}