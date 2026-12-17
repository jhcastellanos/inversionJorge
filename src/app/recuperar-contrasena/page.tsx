import MemberAuthPageLayout from '../../components/platform/MemberAuthPageLayout';
import MemberForgotPasswordForm from '../../components/platform/MemberForgotPasswordForm';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default function RecuperarContrasenaPage() {
  return (
    <MemberAuthPageLayout
      showStepper={false}
      title="Nueva contraseña"
      subtitle="Para cuentas creadas con correo y contraseña. Si usas Google, inicia sesión con ese botón."
    >
      <MemberForgotPasswordForm />
    </MemberAuthPageLayout>
  );
}