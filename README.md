# Foedus

Foedus es una plataforma de agendamiento multiempresa. Este repositorio contiene:

- `backend/`: API REST construida con NestJS, TypeORM y PostgreSQL.
- `frontend/`: interfaz React con Vite y Tailwind CSS.
- `compose.yml`: entorno de desarrollo con PostgreSQL, API y frontend.

El alcance implementado actualmente incluye el registro público de usuarios y la infraestructura base para seguir incorporando módulos.

## Arquitectura de desarrollo

```text
Navegador (http://localhost:5173)
             |
             | /api/*
             v
      Proxy de Vite
             |
             +-- Local:  http://localhost:3000
             +-- Docker: http://backend:3000
                           |
                           v
                    NestJS API
                           |
                           v
                   PostgreSQL 17
```

Cada integrante ejecuta su propia base de datos local. No hay una base compartida ni se deben reutilizar credenciales de producción. En Docker, los datos viven en el volumen local `pgdata` de la máquina de cada desarrollador.

## Requisitos

- Node.js 22.12 o superior.
- npm.
- Docker Desktop y Docker Compose v2 para ejecutar PostgreSQL en contenedor o todo el proyecto en contenedores.
- Puerto `5432` disponible para PostgreSQL, `3000` para la API y `5173` para Vite.

Verifica las herramientas:

```powershell
node --version
npm --version
docker compose version
```

## Variables de entorno

El repositorio usa tres contextos de configuración:

| Archivo | Quién lo utiliza | Uso principal |
| --- | --- | --- |
| `.env` en la raíz | Docker Compose | PostgreSQL, backend y frontend en contenedores. |
| `backend/.env` | NestJS local | Backend ejecutado con `npm run start:dev`. |
| `frontend/.env` | Vite local | Frontend ejecutado con `npm run dev`. |

No subas archivos `.env` con secretos reales. Usa `.env.example` como referencia y asigna secretos propios para cada entorno.

### Variables del backend

| Variable | Descripción | Desarrollo local |
| --- | --- | --- |
| `NODE_ENV` | Entorno de ejecución. | `development` |
| `PORT` | Puerto de la API. | `3000` |
| `DB_HOST` | Host de PostgreSQL. | `localhost` en backend local; `db` en Docker |
| `DB_PORT` | Puerto de PostgreSQL. | `5432` |
| `DB_USERNAME` | Usuario local de PostgreSQL. | Valor propio del desarrollador |
| `DB_PASSWORD` | Contraseña local de PostgreSQL. | Valor propio del desarrollador |
| `DB_NAME` | Base de datos de desarrollo local. | `agendaDB` |
| `DB_SYNCHRONIZE` | Sincroniza entidades en desarrollo. | `true` solo con datos descartables |
| `JWT_ACCESS_SECRET` | Secreto para autenticación. | Un valor local no reutilizado |
| `COOKIE_SECURE` | Exige HTTPS para cookies. | `false` en localhost HTTP |
| `FRONTEND_ORIGIN` | Origen permitido por CORS. | `http://localhost:5173` |

### Variables del frontend y proxy

| Variable | Uso local | Uso en Docker |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api/v1` | `/api/v1` |
| `API_PROXY_TARGET` | `http://localhost:3000` | Lo inyecta Compose como `http://backend:3000` |
| `DOCKER_BACKEND_TARGET` | No se usa al ejecutar Vite localmente. | `http://backend:3000` en el `.env` raíz |

`localhost` dentro de un contenedor representa al mismo contenedor. Por eso el frontend en Docker no puede usar `localhost:3000` para llegar a Nest: debe usar el nombre del servicio, `backend:3000`.

## Opción A: desarrollo local con solo PostgreSQL en Docker

Esta opción ejecuta React y NestJS en tu computador. Docker solo ejecuta la imagen de PostgreSQL.

### 1. Configura el backend local

Crea `backend/.env` con tus valores locales. El punto importante es usar `localhost` como host de base de datos:

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=agenda
DB_PASSWORD=elige_una_contrasena_local
DB_NAME=agendaDB
DB_SYNCHRONIZE=true
JWT_ACCESS_SECRET=secreto-local-no-compartido
COOKIE_SECURE=false
FRONTEND_ORIGIN=http://localhost:5173
```

### 2. Configura el frontend local

Crea `frontend/.env`:

```env
VITE_API_BASE_URL=/api/v1
API_PROXY_TARGET=http://localhost:3000
```

### 3. Levanta solo PostgreSQL

El archivo `.env` de la raíz debe contener las variables `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` y `DB_PORT` para inicializar el contenedor.

```powershell
docker compose up -d db
docker compose ps
```

PostgreSQL queda disponible desde tu máquina en `localhost:5432`.

> El valor de `POSTGRES_DB` solo crea una base en la primera inicialización del volumen `pgdata`. Cambiar `DB_NAME` después no crea otra base automáticamente.

### 4. Instala dependencias y ejecuta la API

```powershell
cd backend
npm ci
npm run start:dev
```

La API queda disponible en `http://localhost:3000`.

### 5. Instala dependencias y ejecuta el frontend

En otra terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Abre `http://localhost:5173`.

En este modo el navegador envía `/api/*` a Vite, y Vite reenvía esas peticiones a `http://localhost:3000`.

## Opción B: desarrollo completo con Docker Compose

Esta opción ejecuta base de datos, backend y frontend dentro de Docker.

### 1. Configura el `.env` raíz

Parte de `.env.example` y completa las variables con valores locales. Para que el proxy del frontend funcione dentro de Docker incluye también:

```env
DB_USERNAME=agenda
DB_PASSWORD=elige_una_contrasena_local
DB_NAME=agendaDB
DB_HOST=db
DB_PORT=5432
NODE_ENV=development
PORT=3000
FRONTEND_ORIGIN=http://localhost:5173
DB_SYNCHRONIZE=true
JWT_ACCESS_SECRET=secreto-local-no-compartido
COOKIE_SECURE=false
VITE_API_BASE_URL=/api/v1
DOCKER_BACKEND_TARGET=http://backend:3000
```

### 2. Construye e inicia los servicios

```powershell
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

Servicios disponibles:

| Servicio | Dirección desde tu computador | Dirección entre contenedores |
| --- | --- | --- |
| Frontend | `http://localhost:5173` | `frontend:5173` |
| Backend | `http://localhost:3000` | `backend:3000` |
| PostgreSQL | `localhost:5432` | `db:5432` |

### 3. Consulta los registros

```powershell
docker compose logs --tail=100 frontend
docker compose logs --tail=100 backend
docker compose logs --tail=100 db
```

Para aplicar cambios en `compose.yml` o en las variables que recibe Vite, recrea solo frontend:

```powershell
docker compose up -d --no-deps --force-recreate frontend
```

No ejecutes Vite local y el contenedor frontend al mismo tiempo: ambos usan el puerto `5173`.

## Comprobación rápida

Con la API iniciada, verifica salud y acceso a PostgreSQL:

```powershell
Invoke-RestMethod http://localhost:3000/api/v1/health
```

Respuesta esperada:

```json
{
  "status": "ok",
  "database": "connected"
}
```

Swagger está habilitado fuera de producción:

```text
http://localhost:3000/api/docs
```

## API implementada

La API usa el prefijo `/api/v1`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Comprueba que la API y PostgreSQL están disponibles. |
| `POST` | `/api/v1/auth/register` | Registra una cuenta de cliente. |

### Registro de usuario

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "cliente@example.com",
  "password": "UnaClaveSegura2026!"
}
```

Reglas actuales:

- El correo se normaliza a minúsculas y no puede superar 254 caracteres.
- La contraseña debe tener entre 12 y 72 bytes.
- El correo debe ser único.
- El cliente no puede enviar roles ni permisos empresariales.

Ejemplo en PowerShell:

```powershell
$body = @{ email = 'cliente@example.com'; password = 'UnaClaveSegura2026!' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/auth/register -ContentType 'application/json' -Body $body
```

## Calidad y pruebas

### Backend

```powershell
cd backend
npm run typecheck
npm run build
npm test
npm run test:e2e -- --runInBand
```

La prueba E2E requiere PostgreSQL real. Antes de ejecutarla, usa una base de datos local descartable: crea la base con el usuario local de PostgreSQL y confirma qué nombre usa la prueba.

> Estado actual: `backend/test/auth.e2e-spec.ts` asigna `DB_NAME=agendaDB`. La guía técnica del proyecto propone `agendaDB_test` como base aislada. No ejecutes el E2E contra una base con datos importantes hasta que el equipo unifique ese nombre y el test apunte explícitamente a la base aislada.

### Frontend

```powershell
cd frontend
npm run typecheck
npm run lint
npm run build
```

## Solución de problemas

### Vite muestra `ECONNREFUSED 127.0.0.1:3000` dentro de Docker

El frontend está intentando comunicarse consigo mismo. Comprueba que el `.env` raíz tiene:

```env
DOCKER_BACKEND_TARGET=http://backend:3000
```

Y recrea frontend:

```powershell
docker compose up -d --no-deps --force-recreate frontend
```

### El backend no conecta a PostgreSQL al ejecutarse localmente

Revisa que `backend/.env` use:

```env
DB_HOST=localhost
DB_PORT=5432
```

Y confirma que PostgreSQL esté iniciado:

```powershell
docker compose ps db
```

### Necesito reiniciar los servicios

```powershell
docker compose restart backend frontend
```

El volumen `pgdata` conserva los datos locales. No uses `docker compose down -v` como respuesta a problemas de código o red: elimina la base local y no es recuperable sin respaldo.

## Estructura del repositorio

```text
.
├── backend/                  # NestJS, TypeORM y PostgreSQL
│   ├── src/config/           # Validación de entorno
│   ├── src/database/         # Configuración de TypeORM
│   ├── src/modules/auth/     # Registro de usuarios
│   └── test/                 # Pruebas E2E
├── frontend/                 # React, Vite y Tailwind CSS
│   ├── src/app/              # Punto de entrada de la aplicación
│   ├── src/components/ui/    # Componentes reutilizables
│   ├── src/features/auth/    # Registro de usuario
│   └── src/lib/              # Cliente HTTP y errores de API
├── compose.yml               # Servicios y redes de desarrollo
└── AGENTS.md                 # Convenciones y alcance técnico
```

## Notas de seguridad

- Mantén los secretos fuera del control de versiones.
- `DB_SYNCHRONIZE=true` es solo para desarrollo y datos descartables.
- `COOKIE_SECURE=false` es solo para HTTP en localhost.
- No reutilices contraseñas, tokens ni bases de datos de producción en tu entorno local.
