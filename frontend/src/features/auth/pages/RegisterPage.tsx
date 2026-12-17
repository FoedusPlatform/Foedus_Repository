import { Link } from 'react-router-dom';

import { AuthLayout } from '../components/AuthLayout';
import { RegisterForm } from '../components/RegisterForm';

export function RegisterPage() {
  return (
    <AuthLayout>
      <header className="mb-8 text-center">
        <h1
          className="
            text-2xl font-bold tracking-tight
            text-slate-900
          "
        >
          Crea tu cuenta
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Comienza a gestionar tus citas
          y servicios.
        </p>
      </header>

      <RegisterForm />

      <p className="mt-6 text-center text-sm text-slate-600">
        ¿Ya tienes una cuenta?{' '}

        <Link
          to="/login"
          className="
            font-semibold text-blue-600
            hover:underline
          "
        >
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  );
}