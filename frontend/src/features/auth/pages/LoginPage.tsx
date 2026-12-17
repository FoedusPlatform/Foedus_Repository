import {
  Link,
  Navigate,
} from 'react-router-dom';

import { AuthLayout } from '../components/AuthLayout';
import { LoginForm } from '../components/LoginForm';

import { Button } from '../../../components/ui/Button';

import { useAuth } from '../hooks/useAuth';

export function LoginPage() {
  const {
    status,
    error,
    restoreSession,
  } = useAuth();

  if (status === 'authenticated') {
    return <Navigate to="/session" replace />;
  }

  return (
    <AuthLayout>
      <header className="mb-8 text-center">
        <h1
          className="
            text-2xl font-bold tracking-tight
            text-slate-900
          "
        >
          Inicia sesión
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Accede a tu cuenta de Foedus.
        </p>
      </header>

      {status === 'loading' ? (
        <p
          role="status"
          className="text-center text-sm text-slate-500"
        >
          Verificando sesión...
        </p>
      ) : status === 'error' ? (
        <div className="flex flex-col gap-4">
          <p
            role="alert"
            className="
              rounded-lg bg-red-50
              p-3 text-sm text-red-700
            "
          >
            {error}
          </p>

          <Button
            onClick={() => {
              void restoreSession();
            }}
          >
            Reintentar conexión
          </Button>
        </div>
      ) : (
        <>
          <LoginForm />

          <p className="mt-6 text-center text-sm text-slate-600">
            ¿No tienes una cuenta?{' '}

            <Link
              to="/register"
              className="
                font-semibold text-blue-600
                hover:underline
              "
            >
              Regístrate
            </Link>
         </p>
        </>
      )}
    </AuthLayout>
  );
}   