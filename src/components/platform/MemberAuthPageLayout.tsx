import Link from 'next/link';
import MarketingTopBar from './MarketingTopBar';
import EnrollmentStepHeader from './EnrollmentStepHeader';

export default function MemberAuthPageLayout({
  currentStep,
  title,
  subtitle,
  showStepper = true,
  children,
}: {
  currentStep?: 1 | 2 | 3 | 4;
  title: string;
  subtitle?: string;
  showStepper?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen ventic-bg ventic-text">
      <MarketingTopBar ctaHref="/" ctaLabel="Inicio" />
      <main className="max-w-lg mx-auto px-4 py-8 sm:py-12">
        <p className="mb-4">
          <Link href="/" className="text-sm text-[var(--ventic-accent)] hover:underline">
            ← Volver al inicio
          </Link>
        </p>
        {showStepper && currentStep ? (
          <EnrollmentStepHeader current={currentStep} title={title} subtitle={subtitle} />
        ) : (
          <header className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold ventic-text">{title}</h1>
            {subtitle ? <p className="text-sm ventic-muted mt-2 max-w-md mx-auto">{subtitle}</p> : null}
          </header>
        )}
        <div className="rounded-2xl border ventic-border ventic-surface p-6 sm:p-8 shadow-sm">{children}</div>
      </main>
    </div>
  );
}