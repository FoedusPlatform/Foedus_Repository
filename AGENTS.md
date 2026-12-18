# AGENTS.md — Foedus: contexto obligatorio para desarrolladores e IA

## Propósito
Foedus es una plataforma multiempresa, multisede y multiservicio de agendamiento. MVP de dos semanas. Leer también Plan_proyecto_integrador.md. No ampliar alcance, cambiar contratos ni crear módulos paralelos sin aprobación. Antes de editar, inspeccionar código existente y rama; si hay discrepancia, informar y pedir decisión. Implementar únicamente la HU asignada y sus pruebas; no sobrescribir trabajo ajeno.

## Stack y estructura
NestJS + TS estricto, TypeORM + PostgreSQL, React + Vite + TS, FullCalendar, Socket.IO, Tailwind CSS 4, Jest, Swagger, Docker Compose. Monolito modular, Clean Architecture pragmática. Propuesta de estructura:

```text
/
  AGENTS.md
  Plan_proyecto_integrador.md
  compose.yaml
  .env.example
  backend/
    Dockerfile
    src/
      main.ts
      app.module.ts
      config/
      database/
      database/seeds/
      shared/  # contratos transversales, errores, utilidades mínimas
      modules/
        auth/           # José
        organizations/  # Andrés
        catalog/        # Francisco
        bookings/       # Saider
        communication/  # Andrea (calendario y chat)
        reporting/      # Luis (auditoría y reportes)
    test/
  frontend/
    Dockerfile
    src/
      app/App.tsx
      components/ui/
      lib/api.ts
      features/{auth,organizations,catalog,bookings,communication,reporting}/
```

Cada módulo backend:
```text
module-name/
  domain/entities/
  domain/repositories/
  application/use-cases/
  application/ports/
  infrastructure/persistence/entities/
  infrastructure/persistence/repositories/
  presentation/controllers/
  presentation/dto/
  module-name.module.ts
```
Domain no importa NestJS ni TypeORM; application depende de domain y ports, infrastructure implementa ports, presentation invoca casos de uso. Usar tokens Symbol para inyección de interfaces y exportar providers explícitos. No importar repositorios privados de otro módulo ni crear dependencias circulares. Evitar capas vacías y abstracciones genéricas innecesarias. Un módulo puede tener varias entidades. TypeORM entities separadas de entidades de dominio cuando exista lógica relevante; mapear explícitamente. Usar synchronize: true en el entorno de desarrollo y demo con datos descartables; no usar migraciones en este MVP. No habilitarlo sobre datos reales sin respaldo y revisión del esquema. Seeds idempotentes, datos ficticios.

## Contratos y convenciones
UUID para IDs, camelCase TS/JSON, snake_case DB, fechas ISO 8601 UTC (timestamptz), zona IANA por sede, dinero numeric(12,2) serializado como string, COP inicial. API /api/v1, JSON, errores {statusCode,code,message,details?}, listas {items,total,page,limit}, page=1 limit=20 max=100. 400 validación, 401 no autenticado, 403 sin permiso, 404 recurso no visible/inexistente, 409 conflicto. Swagger para todos los endpoints. ValidationPipe whitelist, forbidNonWhitelisted, transform. No any salvo excepción documentada. No aceptar actorId/rol del cliente como identidad. DTOs de salida explícitos.

## Modelo relacional y propiedad
- auth: users(id,email unique,password_hash,created_at), sessions(id,user_id,refresh_hash,expires_at,revoked_at).
- organizations: companies(id,name,slug unique,active), branches(id,company_id,name,timezone,active), memberships(id,user_id,company_id,role,status), membership_branches(membership_id,branch_id), business_hours(id,branch_id,weekday,start_local,end_local), resources(id,branch_id,name,active). Unique membership(user,company,role). OWNER alcance empresa; ADMIN/EMPLOYEE sedes explícitas.
- catalog: services(id,company_id,name,active,mode,duration_minutes,price,reason_mode,reasons jsonb,requires_employee,requires_resource), service_branches(service_id,branch_id,capacity), form_versions(id,service_id,version,schema jsonb,created_at), unique(service_id,version). Motivos predefinidos con IDs estables. Publicación requiere versión válida y sede activa.
- bookings: booking_requests(id,company_id,branch_id,service_id,client_id,form_version_id,answers jsonb,config_snapshot jsonb,reason,requested_start,status,created_at); appointments(id,request_id unique,company_id,branch_id,service_id,client_id,employee_membership_id nullable,assignment_status,resource_id nullable,start_at,end_at,status,price_snapshot,reason_snapshot,created_at). FKs reales; verificar coherencia de empresa/sede de todas las referencias. Índices en company_id, branch_id, client_id, status y fechas.
- communication: conversations(id,company_id,client_id,appointment_id nullable), messages(id,conversation_id,sender_id,body,client_message_id,created_at). Unique appointment_id para chat por cita; chat general P1; índice único parcial (company_id,client_id) cuando appointment_id IS NULL.
- reporting: audit_events(id,company_id,branch_id nullable,actor_id,actor_role,action,entity_type,entity_id,occurred_at,metadata jsonb). Append-only.

JSONB solo para información variable y snapshots, no para roles, FKs, fechas operativas o estados. Ejemplo schema:
```json
{"fields":[{"key":"contactReason","label":"Detalle","type":"text","required":true},{"key":"channel","label":"Canal","type":"select","required":false,"options":[{"value":"onsite","label":"Presencial"}]}]}
```
Answers: {"contactReason":"Consulta","channel":"onsite"}. Tipos text/number/date/select/boolean; validar claves desconocidas, tipos, requeridos, opciones, límites de tamaño y fechas. No ejecutar expresiones o código definido por usuarios. FormVersion inmutable; cambios generan versión nueva. Snapshot de modo, duración, precio, requisitos y motivo para interpretar historial; cambios no alteran solicitudes previas. Validar disponibilidad actual al confirmar.

## Seguridad
Registro público solo crea cuenta cliente. OWNER se obtiene al crear empresa propia (verificación de titularidad fuera de MVP; no afirmar que está verificada). OWNER no hereda ADMIN/EMPLOYEE. ADMIN aprueba empleados; OWNER aprueba admins. Estado membership PENDING/APPROVED/REJECTED/REVOKED. Guard de identidad verifica JWT y sesión activa; autorización de empresa/sede se consulta en DB por operación, no confiar en roles antiguos del JWT. Consultas privadas siempre acotadas por empresa/sede o propietario. No filtrar después de recuperar datos ajenos.

bcrypt cost inicial 12 ajustable según medición. JWT access 15 min con sub/sid/exp, refresh 7 días rotativo (JWT o token opaco; propuesta token opaco aleatorio con hash SHA-256 almacenado en Session). No guardar JWT en localStorage/sessionStorage ni devolver tokens en JSON. Cookies HttpOnly, Secure en producción, SameSite=Lax con despliegue mismo sitio; access Path=/, refresh Path=/api/v1/auth (logout puede limpiar ambas). Cookie no contiene contraseña ni datos sensibles; JWT firmado no equivale a cifrado. Rotación atómica, revocar sesión al logout, invalidar sesión ante reutilización detectada (conservar hashes usados hasta expiración mediante tabla auxiliar si se implementa detección; mínimo rechazar token antiguo). Verificar Origin permitido en mutaciones y usar token CSRF ligado a sesión en header X-CSRF-Token; exponer únicamente token CSRF al frontend, no credenciales. CORS allowlist exacta con credentials si aplica; nunca wildcard. Rate limit login/refresh; no registrar cookies, tokens o passwords. Secrets por variables de entorno. HTTPS externo obligatorio, Secure desactivado solo en localhost HTTP. Vercel frontend con proxy /api mismo origen; verificar Set-Cookie y TLS hacia backend. Si dominios cruzados son inevitables, revisar SameSite, CSRF y restricciones de cookies antes de desplegar.

## Ports acordados (propuesta día 1)
```ts
interface CurrentUser { id: string; email: string }
interface TenantAccess { assertAccess(userId: string, companyId: string, branchId: string | null, permission: string): Promise<void> }
interface BranchScheduleReader { getSchedule(branchId: string): Promise<BranchSchedule> }
interface ServiceConfigReader { getPublished(serviceId: string, branchId: string): Promise<ServiceConfig> }
interface FormValidator { validate(schema: FormSchema, answers: Record<string, unknown>): void }
interface AppointmentReader { listVisible(actor: CurrentUser, filter: AppointmentFilter): Promise<AppointmentPage> }
interface AuditWriter { append(event: AuditInput, context: TransactionContext): Promise<void> }
```
Definir tipos BranchSchedule, ServiceConfig, FormSchema, AppointmentFilter/Page, AuditInput y TransactionContext en contratos compartidos día 1; no asumir que ya existen. TransactionContext debe permitir al adaptador de infraestructura usar el mismo EntityManager sin importar TypeORM en dominio. Contratos exportados por propietario; mocks solo test/dev explícito. AuditWriter sin dependencia de bookings; reporting usa lector separado para evitar ciclos (provider de auditoría independiente de consultas de reporting).

## Reglas de agendamiento
Request: PENDING -> APPROVED (híbrido) -> CONVERTED; PENDING -> CONVERTED (manual/auto); PENDING/APPROVED -> REJECTED/CANCELLED. Appointment: CONFIRMED -> CANCELLED/COMPLETED; reprogramación mantiene CONFIRMED y registra evento RESCHEDULED. No modificar estados directamente desde controladores. AUTO intenta confirmar al enviar; si no hay disponibilidad queda PENDING con resultado de conflicto; HYBRID requiere aprobación y puede reintentar desde APPROVED. MANUAL requiere operador. Cliente pide reprogramación por chat; no cambia fecha directamente. Cancelación y reprogramación requieren motivo. Cita cancelada libera ocupación y conserva historial. COMPLETED opcional P2.

Disponibilidad: duración positiva interna obligatoria, inicio/fin dentro de jornada local, sede/servicio activos, empleado autorizado y recurso de sede si requeridos. Intervalos [inicio,fin), solapan si existing.start < new.end y existing.end > new.start. Capacidad configurable positiva por servicio/sede (valor inicial 1); todas las citas confirmadas consumen capacidad incluso sin empleado. No compartir empleado/recurso en intervalos solapados. Recursos obligatorios se asignan al confirmar; AUTO/HYBRID seleccionan recurso disponible por ID si corresponde. Para MVP serializar confirmaciones/reprogramaciones/cancelaciones/asignaciones mediante bloqueo pesimista de fila Company dentro de transacción PostgreSQL (simple, reduce paralelismo pero evita conflictos entre sedes de una empresa); adquirir siempre primero Company, luego Request/Appointment, reconsultar disponibilidad dentro de la transacción, guardar y auditar atómicamente. Toda escritura de citas debe respetar este protocolo; cambios de configuración que afecten disponibilidad deben coordinar el mismo bloqueo. No depender de check previo en frontend. Unique request_id impide duplicados. Nunca seleccionar automáticamente empleados. Si requiresEmployee=true y no hay empleado, assignmentStatus=PENDING; si se asigna manualmente un empleado elegible y disponible, ASSIGNED; si no se requiere, NOT_REQUIRED. Permitir asignar/cambiar posteriormente mediante PATCH /appointments/:id/assignment con employeeMembershipId y motivo; validar sede, rol y solapamiento dentro de la misma transacción, auditar. No permitir finalizar una cita que requiere empleado y sigue pendiente. Prueba de dos solicitudes simultáneas con PostgreSQL real. No usar SQLite para probar concurrencia.

## API inicial (congelar día 1)
Prefijo /api/v1. IDs en path, empresa/sede verificadas por servidor.
| Módulo | Método y ruta | Uso |
|---|---|---|
| auth | POST /auth/register, /auth/login, /auth/refresh, /auth/logout | Sesión |
| auth | GET /auth/me, /auth/csrf | Identidad y CSRF |
| organizations | POST /companies; GET /companies; GET /companies/:id | Alta y catálogo público |
| organizations | PATCH /companies/:id | Perfil admin |
| organizations | GET/POST /companies/:id/branches; PATCH /branches/:id | Sedes |
| organizations | PUT /branches/:id/hours; GET/POST /branches/:id/resources | Disponibilidad base |
| organizations | POST/GET /companies/:id/memberships; PATCH /memberships/:id/status | Vinculación |
| catalog | GET/POST /companies/:id/services; GET/PATCH /services/:id | Catálogo/configuración |
| catalog | POST /services/:id/form-versions; GET /services/:id/form | Formulario vigente |
| bookings | POST/GET /requests; GET /requests/:id | Solicitudes |
| bookings | POST /requests/:id/approve, /confirm, /reject, /cancel | Transiciones |
| bookings | PATCH /appointments/:id/assignment | Asignación manual posterior |
| bookings | GET /appointments; GET /appointments/:id | Consultas |
| bookings | POST /appointments/:id/cancel, /reschedule | Acciones |
| communication | GET /calendar?from=&to=&companyId=&branchId= | Vista calendario |
| communication | GET/POST /appointments/:id/conversation; GET /conversations/:id/messages | Chat |
| reporting | GET /companies/:id/audit, /dashboard, /audit.csv | Reportes |

POST /requests body: {serviceId,branchId,formVersionId,requestedStart,reason,answers}. Cliente derivado de sesión. Confirm body {startAt,employeeMembershipId?,resourceId?}; endAt calculado por backend. Cancel {reason}; reschedule {startAt,reason,employeeMembershipId?,resourceId?}. Rechazo {reason}. Las rutas de acciones abreviadas en tabla comparten el prefijo de su entidad. Definir OpenAPI completo y ejemplos antes de integrar. GET públicos devuelven solo campos publicados. No duplicar rutas de otros módulos.

## Chats y calendario
Socket.IO Gateway en communication, namespace /chat, WSS en producción. REST para historial paginado, listado y creación de conversaciones (incluido POST /companies/:id/conversations para chat general); envío en tiempo real mediante chat:send {conversationId,body,clientMessageId}, chat:join {conversationId}, chat:leave {conversationId}; servidor emite chat:message con mensaje persistido y ack con resultado. Unique (conversation_id,sender_id,client_message_id) para reintentos. Validar cookie access, sesión y Origin en handshake; revalidar sesión y pertenencia al entrar y enviar; retirar sockets al revocar acceso y verificar autorización antes de entregar mensajes. Reconectar tras refresh HTTP; no enviar JWT por query ni JS. No usar sockets para citas, auditoría o calendario. Un único proceso backend para MVP; alojamiento debe soportar conexiones persistentes WSS, no asumir que proxy REST de Vercel las soporta. Preferir dominios del mismo sitio y cookie host-only del backend con CORS exacto y credentials, o gateway HTTPS/WSS compatible.
Calendario FullCalendar: mes, semana, día y lista; filtros sede, servicio, empleado, motivo predefinido y estado de asignación; detalle con motivo, horario, estado, precio informativo y acceso al chat. Cliente solo citas propias, operador sedes autorizadas. Sin drag-and-drop obligatorio; acciones de bookings reutilizadas y refresco REST tras cambios. Chat por cita tiene prioridad visual sobre general. Precio opcional COP mostrado antes de enviar solicitud, sin pagos; snapshot al confirmar a partir de configuración aceptada.

## Frontend
Un cliente fetch central con credentials:'include', CSRF header en mutaciones, refresh controlado una vez ante 401 y sin bucles. No leer cookies HttpOnly. AuthContext guarda perfil, no tokens. React Router, componentes comunes, estado local y hooks; sin Redux salvo aprobación. DynamicForm propiedad de catalog, recibe schema/values/onChange/errors. Bookings posee BookingActions reutilizable por calendario. Cada feature tiene api.ts, types.ts, pages/, components/. Layout responsive, accesible, limpio; estados loading/error/empty; validación cliente complementaria. No duplicar reglas de disponibilidad.

## Docker, Git y calidad
Compose servicios frontend, backend, db; redes db_to_backend y app_network, volumen pgdata, healthcheck, backend usa host db. .env.example sin secretos reales: DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME, FRONTEND_ORIGIN, NODE_ENV, PORT, DB_SYNCHRONIZE y variables JWT/cookie/CSRF cuando correspondan. VITE_API_BASE_URL=/api/v1, sin secretos VITE_. npm lockfiles, npm ci, build, lint, tests. Sincronizar entidades al arrancar backend antes de seeds. Ramas feature/hu-01-auth etc., PR pequeño, revisión de otro integrante, no push directo a main. Cambios compartidos requieren coordinación. No instalar librerías nuevas sin justificación. Coordinar cambios de entidades y respaldar datos antes de cambios destructivos. Pruebas unitarias con fakes, integración PostgreSQL, E2E de permisos y concurrencia. Documentar comandos reales en README cuando existan.


### Base técnica de Foedus — HU-01

- Nombre comercial y visual: Foedus. PostgreSQL 17-alpine conserva usuario `agenda`, base `agendaDB` y volumen `pgdata`; no renombrarlos por motivos de marca. Base aislada de pruebas: `agendaDB_test`.
- Node.js 22 (mínimo 22.12 para Vite 7), NestJS 11, TypeORM 0.3, React con TypeScript, Vite 7, Tailwind CSS 4 mediante `@tailwindcss/vite`, React Router 7 y Jest 29 con ts-jest 29. Mantener lockfiles y comprobar versiones reales antes de cambiarlas.
- Backend: CommonJS, TypeScript estricto, decoradores y metadata; imports relativos sin extensión bajo esta configuración. Jest transforma `.ts` mediante ts-jest; `npm test` debe apuntar a la configuración real del repositorio (`jest.config.js` o `.cjs`, no ambas). No modificar tests para ocultar fallos de configuración.
- API REST `/api/v1`, Swagger `/api/docs` en desarrollo, health `GET /api/v1/health`. TypeORM usa variables DB_*; comprobar que el módulo de configuración y `.env.example` coinciden. `synchronize: true` solo en desarrollo/demo descartable y pruebas aisladas; false en producción.
- Compose: db en `db_to_backend`; backend en ambas redes; frontend en `app_network`. Declarar ambas redes bridge. Backend usa `DB_HOST=db`, `DB_PORT=5432`; PostgreSQL escucha internamente en 5432. Publicación local recomendada de DB `127.0.0.1:5432:5432` si se requiere acceso desde el host. Backend publica puerto host 3000 hacia `${PORT}`; frontend 5173:5173. Targets de desarrollo: backend `dev`, frontend `development`, verificar Dockerfiles reales.
- El montaje actual `./backend/src:/app/src` solo sincroniza código fuente. Cambios de dependencias/configuración requieren reconstruir la imagen o acordar montaje completo con volumen separado de node_modules. Frontend monta `./frontend:/app` y `frontend_node_modules:/app/node_modules`. No eliminar pgdata para resolver errores de código o red.
- Frontend local: `VITE_API_BASE_URL=/api/v1`, `API_PROXY_TARGET=http://127.0.0.1:3000`. En Docker, Compose sobrescribe `API_PROXY_TARGET=http://backend:${PORT}`. Vite escucha en 0.0.0.0:5173; el proxy /api mantiene mismo origen para el navegador. No ejecutar frontend local y contenedor en el mismo puerto simultáneamente.
- `src/main.tsx` inicializa React; `src/app/App.tsx` contiene rutas; `src/components/ui/` contiene Button e Input reutilizables; `src/lib/api.ts` centraliza fetch, cookies y errores; `src/features/auth/{api.ts,types.ts,pages/RegisterPage.tsx,components/RegisterForm.tsx}` implementa registro. Cambios compartidos coordinados por José con el equipo.
- Registro público `/register` (redirección provisional desde `/`), `POST /api/v1/auth/register`, cuerpo `{email,password}`, respuesta 201 `{id,email,createdAt}`. Normalizar correo, contraseña mínimo 12 caracteres y máximo 72 bytes para bcrypt; confirmar contraseña solo en UI. No aceptar roles ni devolver hash. Correo duplicado 409, validación 400. Mantener restricción única en DB para solicitudes concurrentes.
- El cliente HTTP usa `credentials: 'include'`; AuthContext y sesiones se incorporan en HU-03, protección CSRF en HU-10 y renovación/revocación en HU-16. No simular autenticación ni introducir tokens accesibles desde JavaScript.
- Verificar `docker compose config --quiet`, `docker compose ps -a`, logs backend, health directo y mediante proxy antes de diagnosticar fallos de registro. Pruebas unitarias pueden ejecutarse localmente sin DB; E2E requiere PostgreSQL y base aislada. Ejecutar build, lint y typecheck disponibles; documentar resultados reales. Nunca subir `.env`, node_modules, dist ni coverage.

## Instrucción para cada sesión de IA
1. Identifica HU y archivos propietarios según Plan_proyecto_integrador.md.
2. Lee contratos, entidades, package.json y código existente; no inventes APIs.
3. Propón cambios mínimos y señala dependencias o conflictos antes de editar.
4. Implementa por caso de uso, con validación, autorización y pruebas.
5. Ejecuta verificaciones disponibles; informa resultados reales y pendientes.
6. Entrega resumen de archivos, contratos afectados, entidades, pruebas y pasos de integración. No declares funcional algo que solo se probó con mocks.

Todas las decisiones de alcance y contratos de este documento son propuestas para aprobación del equipo el día 1; si se modifican, actualizar este archivo y el plan en el mismo PR.

## Backlog vigente y flujo de trabajo
La división anterior en seis historias queda sustituida por las 24 HU del plan; se mantienen seis módulos y todo el alcance técnico.

- HU-01: Registro de usuarios — José — P0 — 3 SP.
- HU-02: Creación y perfil público de empresas — Andrés — P0 — 5 SP.
- HU-03: Autenticación y sesiones — José — P0 — 5 SP.
- HU-04: Vinculaciones y permisos — Andrés — P0 — 8 SP.
- HU-05: Sedes y horarios — Andrés — P0 — 5 SP.
- HU-06: Servicios y precios informativos — Francisco — P0 — 3 SP.
- HU-07: Formularios dinámicos — Francisco — P0 — 5 SP.
- HU-08: Validación y versionado — Francisco — P0 — 5 SP.
- HU-09: Reglas de agendamiento — Francisco — P0 — 8 SP.
- HU-10: Autorización y protección — José — P0 — 5 SP.
- HU-11: Solicitudes — Saider — P0 — 5 SP.
- HU-12: Disponibilidad y concurrencia — Saider — P0 — 8 SP.
- HU-13: Confirmación de citas — Saider — P0 — 8 SP.
- HU-14: Infraestructura de auditoría — Luis — P0 — 5 SP.
- HU-15: Recursos empresariales — Andrés — P1 — 3 SP.
- HU-16: Renovación y revocación — José — P1 — 5 SP.
- HU-17: Asignación, reprogramación y cancelación — Saider — P1 — 3 SP.
- HU-18: Calendario empresarial — Andrea — P1 — 8 SP.
- HU-19: Calendario personal — Andrea — P1 — 5 SP.
- HU-20: Conversaciones e historial — Andrea — P1 — 5 SP.
- HU-21: Chat WebSocket — Andrea — P1 — 6 SP.
- HU-22: Consulta de auditoría — Luis — P1 — 5 SP.
- HU-23: Dashboard y estadísticas — Luis — P2 — 5 SP.
- HU-24: Exportación CSV — Luis — P2 — 3 SP.

## 12. Guía de implementación y documentación para cada desarrollador
1. Seleccionar HU asignada en Jira; leer este plan y AGENTS.md completos. Revisar contratos y criterios; comunicar dudas antes de cambiar alcance.
2. Actualizar develop, crear feature/HU-XX-descripcion. Usar base PostgreSQL local propia y Docker Compose; copiar .env.example sin subir secretos.
3. Documentar plan técnico en la historia: archivos, entidades, contratos consumidos/provistos, endpoints, reglas y pruebas. Acordar cambios compartidos con propietarios.
4. Implementar domain, application, infrastructure y presentation; luego UI de la feature. Usar mocks solo en pruebas/desarrollo explícito. No duplicar reglas de otros módulos.
5. Documentar Swagger: DTO, respuestas, errores, permisos y ejemplos ficticios; para chat documentar eventos, payloads, autorización y reconexión. Actualizar README si cambia configuración o ejecución.
6. Ejecutar lint, build, pruebas unitarias/integración y Docker; registrar comandos y resultados reales, evidencias UI y escenarios negativos. No declarar pruebas no ejecutadas.
7. Abrir PR hacia develop con HU-ID, resumen, archivos, cambios de esquema, contratos, pruebas, capturas y pendientes. Solicitar revisión de otro integrante; corregir y verificar criterios de aceptación y DoD.
8. Integrar, comprobar flujo real, actualizar Jira y cerrar únicamente cuando esté revisado y funcional. No modificar archivos de otros propietarios sin acuerdo.

Prompt IA: Lee AGENTS.md y Plan_proyecto_integrador.md. Soy [nombre], implemento [HU-ID]. Inspecciona repositorio y presenta plan, dependencias y archivos. Respeta contratos, arquitectura, seguridad y propiedad; no amplíes alcance. Implementa pruebas y documentación, e informa resultados reales y pendientes.

## Control de calidad e integración continua

Foedus utiliza Husky 9 en la raíz del repositorio y GitHub Actions para garantizar la calidad del código antes de integrar cambios.

### Instalación obligatoria

Después de clonar el repositorio, ejecutar desde la raíz:

```bash
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

### Validaciones locales

- Pre-commit: Typecheck del backend, Typecheck del frontend y ESLint del frontend.
- Pre-push: Validaciones anteriores, pruebas unitarias del backend y compilación del backend y frontend.
- CI: Todas las validaciones anteriores y pruebas E2E con PostgreSQL aislado.

Comandos centralizados:

```bash
npm run validate:commit
npm run validate:push
npm run validate:ci
```

La validación CI completa requiere una instancia PostgreSQL de pruebas y sus respectivas variables de entorno.

### Reglas obligatorias

- No omitir los hooks mediante `--no-verify` o `HUSKY=0` durante el desarrollo habitual.
- No realizar push directo a ramas protegidas.
- Toda integración debe realizarse mediante Pull Request.
- Todas las validaciones obligatorias de GitHub Actions deben ser exitosas.
- El Pull Request debe contar con al menos una aprobación.
- No eliminar, desactivar o modificar pruebas para ocultar errores.
- No utilizar bases de datos de producción para pruebas E2E.
- No modificar los workflows ni las reglas de validación sin autorización del equipo.
- Cada desarrollador es responsable de corregir las regresiones introducidas por su historia de usuario.
- la IA o cualquier agente no puede hacer commit, el responsable siempre debe ser el desarrollador, ya que la IA no puede aparecer como contributor
