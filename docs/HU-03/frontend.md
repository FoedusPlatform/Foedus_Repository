# HU-03 — Implementación frontend

## Objetivo

Integrar el inicio de sesión y la recuperación de
identidad con el backend de Foedus sin exponer los
tokens al código JavaScript de la aplicación.

## Arquitectura

Se conserva la organización por features del proyecto.

    frontend/src/
    ├── app/
    │   └── App.tsx
    ├── components/ui/
    │   ├── Button.tsx
    │   └── Input.tsx
    ├── features/auth/
    │   ├── api.ts
    │   ├── types.ts
    │   ├── components/
    │   │   ├── AuthLayout.tsx
    │   │   ├── LoginForm.tsx
    │   │   └── RegisterForm.tsx
    │   ├── context/
    │   │   ├── AuthContext.ts
    │   │   └── AuthProvider.tsx
    │   ├── hooks/
    │   │   └── useAuth.ts
    │   └── pages/
    │       ├── LoginPage.tsx
    │       ├── RegisterPage.tsx
    │       └── SessionPage.tsx
    └── lib/
        └── api.ts

## Principios de implementación

- Evitar prop drilling.
- Priorizar composición mediante children.
- Utilizar Context API para el estado compartido.
- Mantener los estados de formularios localmente.
- Utilizar props mínimas y estrictamente tipadas.
- Reutilizar los componentes UI existentes.
- Centralizar las peticiones HTTP.
- Evitar dependencias adicionales innecesarias.

## Composición de componentes

```mermaid
flowchart TD
    A[App] --> B[BrowserRouter]
    B --> C[AuthProvider]
    C --> D[Routes]
    D --> E[RegisterPage]
    D --> F[LoginPage]
    D --> G[SessionPage]
    E --> H[AuthLayout]
    F --> H
    G --> H
    F --> I[LoginForm]
    I -. useAuth .-> C
    G -. useAuth .-> C
```

## AuthContext

Define el contexto compartido de autenticación.

No contiene valores ficticios ni funciones vacías.

## AuthProvider

Responsable de:

- Mantener la identidad del usuario.
- Mantener el estado de autenticación.
- Ejecutar el login.
- Recuperar la sesión existente.
- Diferenciar errores de autenticación y conexión.
- Compartir los datos mediante Context API.

Recibe únicamente children como prop.

## Estados de autenticación

| Estado | Descripción |
| --- | --- |
| loading | Verificación de sesión en curso |
| authenticated | Usuario autenticado |
| unauthenticated | Sesión inexistente o inválida |
| error | Error al consultar el backend |

## useAuth

Hook personalizado que permite consumir AuthContext.

Evita transmitir user, login y status mediante
componentes intermedios.

Ejemplo:

    const { user, status, login } = useAuth();

## AuthLayout

Contenedor visual reutilizable.

Utiliza children para recibir el contenido de
cada pantalla de autenticación.

Centraliza:

- Estructura visual.
- Tarjeta principal.
- Identidad visual.
- Footer de Foedus.

No contiene lógica de autenticación.

## LoginForm

Responsable de:

- Recibir correo y contraseña.
- Validar los campos.
- Gestionar el estado de envío.
- Mostrar errores.
- Invocar login mediante useAuth.

Los valores del formulario no se almacenan
en el contexto global.

Se reutilizan Button e Input.

## LoginPage

Responsable de mostrar:

- Formulario de login.
- Estado de carga.
- Errores de conexión.
- Opción de reintentar.
- Enlace hacia registro.

Redirige a /session cuando el usuario se autentica.

## RegisterPage

Reutiliza AuthLayout y conserva RegisterForm.

Agrega navegación hacia /login.

No modifica la lógica de registro.

## SessionPage

Pantalla temporal para verificar:

- Identidad autenticada.
- Recuperación de sesión.
- Redirección cuando la sesión es inválida.
- Consulta manual de /auth/me.

No representa el dashboard definitivo.

## Rutas

| Ruta | Responsabilidad |
| --- | --- |
| / | Redirección hacia login |
| /login | Inicio de sesión |
| /register | Registro |
| /session | Verificación de identidad |
| * | Página 404 |

## Cliente HTTP

Se reutiliza frontend/src/lib/api.ts.

El cliente configura:

    credentials: 'include'

Esto permite que el navegador gestione las cookies
de autenticación correspondientes.

No se utiliza Axios ni un segundo cliente HTTP.

## Flujo de inicio de sesión

```mermaid
sequenceDiagram
    participant F as LoginForm
    participant P as AuthProvider
    participant A as API Client
    participant B as Backend
    participant N as Navegador

    F->>P: login(credentials)
    P->>A: loginUser(credentials)
    A->>B: POST /auth/login
    B-->>N: Set-Cookie HttpOnly
    B-->>A: CurrentUser
    A-->>P: CurrentUser
    P->>P: Actualizar estado
    P-->>F: Login exitoso
    Note over F,P: LoginPage redirige a /session
```

## Recuperación de identidad

Al montar AuthProvider:

1. Se ejecuta GET /api/v1/auth/me.
2. El navegador adjunta la cookie access_token.
3. El backend valida el JWT y la sesión.
4. El frontend recupera CurrentUser.
5. El contexto actualiza el estado.

Una recarga elimina el estado de React en memoria,
pero no elimina automáticamente las cookies.

## Seguridad

- No se almacenan tokens en localStorage.
- No se almacenan tokens en sessionStorage.
- No se leen los tokens desde JavaScript.
- No se incluyen secretos JWT en variables VITE.
- El backend conserva la autoridad sobre la sesión.
- Las redirecciones del frontend no sustituyen
  la autorización del backend.

## Variables de entorno

    VITE_API_BASE_URL=/api/v1
    DOCKER_BACKEND_TARGET=http://backend:3000
    FRONTEND_ORIGIN=http://localhost:5173

## Limitaciones

- No existe renovación automática de tokens.
- No existe logout funcional todavía.
- No se implementa ProtectedRoute global.
- SessionPage es una pantalla temporal.
- El estado de React no detecta por sí solo
  una revocación remota hasta consultar el backend.
- Las pruebas del frontend son manuales.
- No se agrega un framework de testing frontend.

Las funcionalidades correspondientes a HU-10 y HU-16
se implementarán en sus respectivas historias.