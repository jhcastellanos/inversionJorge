import MemberAuthPageLayout from '../../components/platform/MemberAuthPageLayout';
import MemberForgotPasswordForm from '../../components/platform/MemberForgotPasswordForm';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default function RecuperarContrasenaPage() {
  return (
    <MemberAuthPageLayout
      showStepper={false}
      title="Olvidé mi contraseña"
      subtitle="Solo aplica si te registraste con correo y contraseña. Si entras con Google, usa esa opción en /login."
    >
      <MemberForgotPasswordForm />
    </MemberAuthPageLayout>
  );
}