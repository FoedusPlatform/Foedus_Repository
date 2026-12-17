# HU-03 — Autenticación y sesiones

## Información general

- Proyecto: Foedus.
- Historia de usuario: HU-03.
- Responsable: Jose Luis Acevedo Vargas.
- Sprint: 1.
- Prioridad: P0.
- Story Points: 5.
- Rama: feature/hu-03-auth.

## Objetivo

Permitir que los usuarios registrados inicien sesión de
manera segura y que la aplicación pueda recuperar su
identidad autenticada mediante una sesión persistida.

## Alcance

- Inicio de sesión mediante correo y contraseña.
- Validación de credenciales mediante bcrypt.
- Generación de access token JWT.
- Generación de refresh token opaco.
- Persistencia de sesiones en PostgreSQL.
- Almacenamiento del hash del refresh token.
- Entrega de tokens mediante cookies HttpOnly.
- Consulta de la identidad autenticada.
- Validación de sesiones activas y vigentes.
- Validación del origen de las peticiones de login.
- Limitación de intentos de autenticación.
- Integración del frontend mediante Context API.
- Recuperación de identidad al recargar la aplicación.
- Documentación Swagger.
- Pruebas unitarias y E2E del backend.

## Dependencias

### HU-01 — Registro de usuarios

Se reutilizan:

- User.
- UserRepository.
- UserOrmEntity.
- TypeOrmUserRepository.
- PasswordHasher.
- BcryptPasswordHasher.
- RegisterUserUseCase.
- Componentes UI del frontend.
- Cliente HTTP compartido.

No se modifica la lógica de registro existente.

## Endpoints

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | /api/v1/auth/login | Iniciar sesión |
| GET | /api/v1/auth/me | Consultar identidad autenticada |

El endpoint de registro de HU-01 permanece disponible.

## Tecnologías

### Backend

- NestJS.
- TypeScript.
- PostgreSQL.
- TypeORM.
- bcryptjs.
- @nestjs/jwt.
- @nestjs/throttler.
- cookie-parser.
- Jest.
- Supertest.
- Swagger.

### Frontend

- React.
- TypeScript.
- Vite.
- React Router.
- Tailwind CSS.
- Context API.
- Fetch API.

### Infraestructura

- Docker.
- Docker Compose.
- PostgreSQL local: agendaDB.

## Criterios de aceptación

- El usuario puede iniciar sesión con credenciales válidas.
- Las credenciales incorrectas son rechazadas.
- Los tokens no se exponen en el cuerpo JSON.
- Los tokens se entregan mediante cookies HttpOnly.
- La sesión queda persistida en PostgreSQL.
- El refresh token no se almacena en texto plano.
- El endpoint /auth/me recupera la identidad autenticada.
- Las sesiones inválidas, expiradas o revocadas se rechazan.
- El frontend recupera la identidad al recargar.
- Los tokens no se almacenan en localStorage ni sessionStorage.
- La funcionalidad de registro continúa operativa.

## Fuera del alcance

### HU-10

- AuthGuard reutilizable.
- Decorador CurrentUser.
- Autorización empresarial.
- TenantAccess.
- Protección CSRF completa.
- Protección general de rutas.

### HU-16

- Renovación del access token.
- Rotación del refresh token.
- Endpoint de logout.
- Revocación de sesiones mediante endpoints.
- Renovación automática desde el frontend.

## Documentación relacionada

- [Implementación backend](backend.md)
- [Implementación frontend](frontend.md)
- [Pruebas y verificaciones](pruebas.md)

## Ejecución

Desde la raíz del proyecto:

    docker compose up -d --build

Frontend:

    http://localhost:5173/login

Swagger:

    http://localhost:3000/api/docs

## Consideraciones

La pantalla /session es temporal y se utiliza para
verificar el funcionamiento de la autenticación.

La renovación de tokens se implementará en HU-16.

El rate limiting utiliza almacenamiento en memoria,
adecuado para la instancia individual del MVP.