import { RegisterForm } from '../components/RegisterForm';

export function RegisterPage() {
  return (
    <main
      className="
        flex min-h-screen items-center
        justify-center bg-slate-100
        px-4 py-10
      "
    >
      <section className="w-full max-w-md">
        <div
          className="
            rounded-2xl border border-slate-200
            bg-white p-6 shadow-sm sm:p-8
          "
        >
          <header className="mb-8 text-center">
            <div
              className="
                mx-auto mb-4 flex h-12 w-12
                items-center justify-center
                rounded-xl bg-blue-600
              "
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-7 w-7 text-white"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="5"
                  width="18"
                  height="16"
                  rx="2"
                />
                <path d="M16 3v4M8 3v4M3 10h18" />
              </svg>
            </div>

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
        </div>

        <footer className="mt-6 text-center">
          <p className="text-xs text-slate-500">
            Agenda · Plataforma de agendamiento
          </p>
        </footer>
      </section>
    </main>
  );
}