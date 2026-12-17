# HU-03 — Implementación backend

## Arquitectura

El módulo Auth conserva la arquitectura limpia
establecida en el proyecto.

Las responsabilidades se distribuyen en:

- Domain.
- Application.
- Infrastructure.
- Presentation.

Los casos de uso dependen de interfaces y no de
implementaciones concretas.

AuthModule conecta las dependencias mediante tokens
Symbol y proveedores useFactory o useClass.

## Flujo de autenticación

```mermaid
sequenceDiagram
    participant C as Cliente
    participant AC as AuthController
    participant L as LoginUseCase
    participant U as UserRepository
    participant B as PasswordHasher
    participant T as TokenService
    participant S as SessionRepository
    participant DB as PostgreSQL

    C->>AC: POST /auth/login
    AC->>AC: Validar origen, limite y DTO
    AC->>L: execute(credentials)
    L->>U: findByEmail(email)
    U->>DB: Consultar usuario
    DB-->>U: Usuario o null
    U-->>L: Resultado
    L->>B: compare(password, hash)
    B-->>L: Resultado
    alt Credenciales validas
        L->>T: Generar refresh token
        L->>T: Calcular hash
        L->>S: create(session)
        S->>DB: Insertar sesion
        DB-->>S: Sesion persistida
        S-->>L: Session
        L->>T: Firmar access token
        T-->>L: JWT
        L-->>AC: LoginResult
        AC-->>C: Cookies HttpOnly y CurrentUser
    else Credenciales invalidas
        L-->>AC: InvalidCredentialsError
        AC-->>C: HTTP 401
    end
```

## Modelo de datos

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : posee

    USERS {
        uuid id PK
        varchar email
        varchar password_hash
        timestamptz created_at
    }

    SESSIONS {
        uuid id PK
        uuid user_id FK
        varchar refresh_hash
        timestamptz expires_at
        timestamptz revoked_at
    }
```

La tabla sessions se registra mediante TypeORM.

En desarrollo se utiliza synchronize: true según
la configuración acordada para el proyecto.

### Características de la sesión

- Identificador UUID.
- Relación ManyToOne con UserOrmEntity.
- Llave foránea user_id.
- Índice sobre user_id.
- Hash SHA-256 del refresh token.
- Fecha de expiración.
- Fecha de revocación nullable.
- Eliminación en cascada al eliminar el usuario.

## Domain

### Session

Define la representación de una sesión sin depender
de TypeORM ni de NestJS.

### SessionRepository

Contrato de persistencia que permite:

- Crear sesiones.
- Consultar sesiones por identificador.

### Errores de dominio

- InvalidCredentialsError.
- InvalidSessionError.

Estos errores se traducen a respuestas HTTP en
la capa Presentation.

## Application

### LoginUseCase

Responsabilidades:

1. Normalizar el correo.
2. Consultar al usuario.
3. Comparar la contraseña mediante bcrypt.
4. Rechazar credenciales incorrectas.
5. Generar un refresh token aleatorio.
6. Calcular su hash SHA-256.
7. Persistir una sesión.
8. Generar un access token JWT.
9. Retornar la identidad pública y los tokens
   mediante un contrato interno.

Se utiliza un hash auxiliar bcrypt cuando el usuario
no existe para reducir diferencias temporales.

### GetCurrentUserUseCase

Responsabilidades:

1. Verificar que exista un access token.
2. Validar su firma y expiración.
3. Recuperar la sesión asociada.
4. Verificar que la sesión pertenezca al usuario.
5. Comprobar que no esté revocada.
6. Comprobar que no esté expirada.
7. Recuperar al usuario.
8. Retornar únicamente su identidad pública.

### TokenService

Puerto que abstrae la generación, verificación
y procesamiento de tokens.

### CurrentUser

Contrato público:

    {
      id: string;
      email: string;
    }

## Infrastructure

### TypeOrmSessionRepository

Implementa SessionRepository mediante TypeORM.

Transforma entidades de persistencia en entidades
de dominio.

### JwtTokenService

Implementa TokenService utilizando:

- JwtService de @nestjs/jwt.
- randomBytes de Node.js.
- createHash de Node.js.

### Access token

- Formato: JWT.
- Algoritmo: HS256.
- Duración: 15 minutos.
- Payload: sub, sid, iat y exp.
- No se almacena en PostgreSQL.

### Refresh token

- Formato: token opaco.
- Generación: 32 bytes criptográficamente aleatorios.
- Codificación: base64url.
- Duración inicial: 7 días.
- Persistencia: únicamente hash SHA-256.

La renovación y rotación pertenecen a HU-16.

## Presentation

### AuthController

Conserva el endpoint de registro y agrega:

- POST /api/v1/auth/login.
- GET /api/v1/auth/me.

### AuthCookieService

Centraliza la configuración y recuperación
de las cookies de autenticación.

| Atributo | Access token | Refresh token |
| --- | --- | --- |
| Nombre | access_token | refresh_token |
| HttpOnly | true | true |
| SameSite | Lax | Lax |
| Secure en producción | true | true |
| Path | / | /api/v1/auth |
| Duración | 900 segundos | 604800 segundos |

No se define Domain explícitamente.

### LoginOriginGuard

Valida el origen de las peticiones de login.

Permite el origen configurado para el frontend y,
en desarrollo, los orígenes locales de Swagger.

No sustituye la protección CSRF completa de HU-10.

### Rate limiting

Se utiliza @nestjs/throttler.

Configuración inicial:

- 10 peticiones por IP.
- Ventana de 60 segundos.
- Respuesta HTTP 429 al superar el límite.
- Almacenamiento de contadores en memoria.

## Contratos HTTP

### POST /api/v1/auth/login

Request:

    {
      "email": "usuario@example.com",
      "password": "Password123!"
    }

Respuesta HTTP 200:

    {
      "id": "uuid",
      "email": "usuario@example.com"
    }

Las cookies se entregan mediante Set-Cookie.

### GET /api/v1/auth/me

No requiere body.

El navegador adjunta la cookie access_token.

Respuesta HTTP 200:

    {
      "id": "uuid",
      "email": "usuario@example.com"
    }

## Errores

| HTTP | Código o condición |
| --- | --- |
| 400 | VALIDATION_ERROR |
| 401 | INVALID_CREDENTIALS |
| 401 | INVALID_SESSION |
| 403 | INVALID_ORIGIN |
| 429 | Límite de peticiones superado |
| 500 | Error interno |

Se conserva el GlobalExceptionFilter del proyecto.

## Variables de entorno

- JWT_ACCESS_SECRET.
- COOKIE_SECURE.
- FRONTEND_ORIGIN.
- NODE_ENV.
- PORT.

El secreto JWT debe tener al menos 32 caracteres
según la validación del proyecto y generarse mediante
una fuente criptográficamente segura.

Ejemplo de generación:

    node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

Los secretos reales no deben subirse al repositorio.

## Controles de seguridad

- Contraseñas verificadas mediante bcrypt.
- Comparación auxiliar para usuarios inexistentes.
- Tokens excluidos de las respuestas JSON.
- Cookies HttpOnly.
- Cookies Secure obligatorias en producción.
- SameSite=Lax.
- Validación de origen.
- Rate limiting.
- Validación de firma y expiración JWT.
- Validación de la sesión persistida.
- Refresh token almacenado mediante hash.
- Cache-Control: no-store.
- Validación estricta de DTO.
- Respuestas limitadas a la identidad pública.

## Limitaciones conocidas

- El rate limiting no se comparte entre instancias.
- El access token no se renueva automáticamente.
- El logout se implementará en HU-16.
- La protección CSRF completa corresponde a HU-10.
- El transporte HTTPS requiere un entorno con TLS.
- La comparación auxiliar reduce, pero no elimina
  completamente, las diferencias temporales.
- La sincronización automática de TypeORM se limita
  a entornos de desarrollo y pruebas autorizados.