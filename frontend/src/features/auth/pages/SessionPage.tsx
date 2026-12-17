import { Navigate } from 'react-router-dom';

import { Button } from '../../../components/ui/Button';

import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../hooks/useAuth';

export function SessionPage() {
  const {
    user,
    status,
    error,
    restoreSession,
  } = useAuth();

  if (status === 'loading') {
    return (
      <AuthLayout>
        <p
          role="status"
          className="text-center text-sm text-slate-500"
        >
          Verificando sesión...
        </p>
      </AuthLayout>
    );
  }

  if (status === 'error') {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <p
            role="alert"
            className="text-sm text-red-700"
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
      </AuthLayout>
    );
  }

  if (
    status !== 'authenticated' ||
    !user
  ) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AuthLayout>
      <header className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Bienvenido a Foedus
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Has iniciado sesión correctamente.
        </p>
      </header>

      <div
        className="
          rounded-xl border border-green-200
          bg-green-50 p-4
        "
      >
        <p className="text-sm font-semibold text-green-700">
          Sesión autenticada
        </p>

        <p className="mt-1 text-sm text-green-700">
          Tu identidad ha sido reconocida.
        </p>
      </div>

      <dl className="my-6 flex flex-col gap-4">
        <div>
          <dt className="text-xs font-medium text-slate-500">
            Correo electrónico
          </dt>

          <dd className="mt-1 break-all text-sm text-slate-900">
            {user.email}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">
            Identificador de usuario
          </dt>

          <dd className="mt-1 break-all font-mono text-xs text-slate-700">
            {user.id}
          </dd>
        </div>
      </dl>

      <Button
        onClick={() => {
          void restoreSession();
        }}
      >
        Verificar sesión
      </Button>

      <p className="mt-4 text-center text-xs text-slate-500">
        Pantalla de verificación de autenticación.
      </p>
    </AuthLayout>
  );
}