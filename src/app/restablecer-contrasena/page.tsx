import { redirect } from 'next/navigation';

/** Ya no usamos enlaces por correo; misma pantalla que recuperar. */
export default function RestablecerContrasenaRedirect() {
  redirect('/recuperar-contrasena');
}