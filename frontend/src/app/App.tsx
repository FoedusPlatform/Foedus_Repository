import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from 'react-router-dom';

import { AuthProvider } from '../features/auth/context/AuthProvider';

import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { SessionPage } from '../features/auth/pages/SessionPage';

function NotFoundPage() {
  return (
    <main
      className="
        flex min-h-screen flex-col
        items-center justify-center
        gap-4 p-6 text-center
      "
    >
      <h1 className="text-5xl font-bold text-slate-900">
        404
      </h1>

      <p className="text-slate-600">
        La página solicitada no existe.
      </p>

      <Link
        to="/login"
        className="
          font-medium text-blue-600
          hover:underline
        "
      >
        Volver al inicio
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <Navigate to="/login" replace />
            }
          />

          <Route
            path="/register"
            element={<RegisterPage />}
          />

          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/session"
            element={<SessionPage />}
          />

          <Route
            path="*"
            element={<NotFoundPage />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}