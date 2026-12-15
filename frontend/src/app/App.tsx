import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from 'react-router-dom';

import {
  RegisterPage,
} from '../features/auth/pages/RegisterPage';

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
        to="/register"
        className="font-medium text-blue-600 hover:underline"
      >
        Volver al registro
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate to="/register" replace />
          }
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Routes>
    </BrowserRouter>
  );
}