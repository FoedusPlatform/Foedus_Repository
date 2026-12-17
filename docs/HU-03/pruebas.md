# HU-03 — Pruebas y verificaciones

## Entorno

- Responsable: Jose Luis Acevedo Vargas.
- Proyecto: Foedus.
- Historia de usuario: HU-03.
- Base de datos: agendaDB.
- Infraestructura: Docker Compose local.
- Backend: NestJS.
- Frontend: React.

Cada desarrollador utiliza su propia instancia
local de PostgreSQL.

Las pruebas E2E generan usuarios ficticios con
correos únicos y eliminan sus propios registros.

No se utiliza una base de datos compartida.

## Pruebas unitarias del backend

### LoginUseCase

- Credenciales correctas.
- Normalización del correo.
- Usuario inexistente.
- Contraseña incorrecta.
- Persistencia del hash del refresh token.
- Expiración de siete días.
- Firma JWT con identificadores de usuario y sesión.
- Comparación bcrypt auxiliar para usuario inexistente.

### GetCurrentUserUseCase

- Recuperación de identidad válida.
- Token ausente.
- Token inválido.
- Sesión inexistente.
- Sesión revocada.
- Sesión expirada.
- Sesión perteneciente a otro usuario.
- Usuario inexistente.

### JwtTokenService

- Generación y verificación de JWT.
- Duración de quince minutos.
- Rechazo de token inválido.
- Rechazo de token expirado.
- Rechazo de firma incorrecta.
- Rechazo de token sin identificador de sesión.
- Generación de refresh tokens diferentes.
- Generación de hash SHA-256.
- Consistencia del hash.

### AuthCookieService

- Configuración de cookies en desarrollo.
- Cookies Secure obligatorias en producción.
- Activación explícita de Secure.
- Recuperación del access token.
- Manejo de cookies ausentes.
- Rechazo de valores no válidos.

## Pruebas E2E

### Auth sessions

- Login exitoso y cookies HttpOnly.
- Persistencia del hash del refresh token.
- Rechazo de credenciales incorrectas.
- Rechazo de usuario inexistente.
- Rechazo de campos adicionales.
- Rechazo de origen no permitido.
- Consulta de identidad autenticada.
- Consulta sin autenticación.
- Rechazo de cookie inválida.
- Rechazo de sesión revocada.

### Auth rate limiting

- Rechazo del intento número once mediante HTTP 429.

## Resultados iniciales del backend

Resultados confirmados por el desarrollador
el 17 de diciembre de 2026.

| Verificación | Resultado |
| --- | --- |
| Typecheck | Exitoso |
| Build | Exitoso |
| Pruebas unitarias iniciales | Exitoso |
| Pruebas E2E iniciales | Exitoso |
| Regresión HU-01 | Exitoso |
| Verificaciones manuales | Exitoso |

Cobertura: no indicada.

## Resultados del frontend

Resultados confirmados por el desarrollador
el 17 de diciembre de 2026.

| Verificación | Resultado |
| --- | --- |
| Typecheck | Exitoso |
| ESLint | Exitoso |
| Build | Exitoso |
| Login exitoso | Exitoso |
| Credenciales incorrectas | Exitoso |
| Persistencia al recargar | Exitoso |
| Acceso a /session sin autenticación | Exitoso |
| Cookies HttpOnly | Exitoso |
| Ausencia de tokens en Storage | Exitoso |
| Manejo de sesión inválida | Exitoso |
| Manejo de errores de conexión | Exitoso |
| Regresión de registro HU-01 | Exitoso |

Observaciones: ninguna.

## Verificaciones adicionales de seguridad

| Verificación | Resultado |
| --- | --- |
| Comparación bcrypt auxiliar | Pendiente |
| Configuración Secure en producción | Pendiente |
| Pruebas de AuthCookieService | Pendiente |
| Rate limiting HTTP 429 | Pendiente |
| Regresión final del backend | Pendiente |

## Conteo previsto

| Categoría | Cantidad |
| --- | --- |
| Unitarias HU-03 | 31 |
| E2E HU-03 | 11 |
| Unitarias HU-01 | 3 |
| E2E HU-01 | 6 |
| Total previsto | 51 |

El conteo debe confirmarse con la ejecución final.

## Comandos de ejecución

### Backend

    docker compose exec backend npm run typecheck

    docker compose exec backend npm run build

    docker compose exec backend npm test -- --runInBand

    docker compose exec backend npm run test:e2e -- --runInBand

### Cobertura opcional

    docker compose exec backend npm run test:cov -- --runInBand

### Frontend

    docker compose exec frontend npm run typecheck

    docker compose exec frontend npm run lint

    docker compose exec frontend npm run build

## Verificaciones manuales

Swagger:

    http://localhost:3000/api/docs

Frontend:

    http://localhost:5173/login

Pantalla de sesión:

    http://localhost:5173/session

## Evidencias

No se requieren capturas de pantalla.

Los resultados se documentan directamente mediante
las verificaciones ejecutadas por el desarrollador.

No deben almacenarse tokens, contraseñas, secretos
ni información sensible en esta documentación.

## Resultado final

Pendiente de ejecutar las verificaciones adicionales
de seguridad y confirmar el conteo definitivo.