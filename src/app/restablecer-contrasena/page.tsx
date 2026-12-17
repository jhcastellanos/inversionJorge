import MemberAuthPageLayout from '../../components/platform/MemberAuthPageLayout';
import MemberResetPasswordForm from '../../components/platform/MemberResetPasswordForm';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type PageProps = { searchParams?: { token?: string } };

export default function RestablecerContrasenaPage({ searchParams }: PageProps) {
  const token = typeof searchParams?.token === 'string' ? searchParams.token : '';

  return (
    <MemberAuthPageLayout
      showStepper={false}
      title="Nueva contraseña"
      subtitle="Último paso: guarda una contraseña que recuerdes."
    >
      <MemberResetPasswordForm token={token} />
    </MemberAuthPageLayout>
  );
}