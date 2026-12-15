# Plan de desarrollo — Foedus

Duración: dos semanas (10 jornadas de trabajo asumidas). Equipo: José, Andrés, Francisco, Saider, Andrea y Luis. Propuesta de MVP basada en el documento funcional inicial; las decisiones nuevas requieren aprobación del equipo.

## 1. Objetivo y alcance
Demostrar un flujo completo: gestor crea empresa, autoriza administrador, administrador configura sede y servicio, cliente envía solicitud, empresa o sistema confirma cita, cliente y empresa consultan calendario, se registra el movimiento. Mantener aislamiento multiempresa y permisos por sede.

Prioridades de integración según el backlog de 24 historias; todas forman parte del alcance previsto. Fuera del MVP: pagos, notificaciones externas, recurrencias, reservas temporales, verificación documental de titularidad, recuperación avanzada, tiempo real fuera de chats y capacidad configurable compleja. No presentar la entrega completa como garantizada.

## 2. Tecnologías
NestJS, TypeScript, React + Vite + TypeScript, Tailwind CSS 4, PostgreSQL 17, TypeORM (synchronize: true en desarrollo/demo), Socket.IO, FullCalendar, bcrypt, JWT en cookie HttpOnly, Swagger, class-validator, Jest, Docker Compose, GitHub. Monolito modular con Clean Architecture interna. Frontend y backend en carpetas independientes. Vercel para frontend; backend Docker y PostgreSQL en servicios compatibles por definir. HTTPS debe cubrir todos los saltos externos; Vercel no protege automáticamente un backend externo. Preferir proxy de mismo origen /api hacia backend y verificar cookies en producción.

## 3. Backlog de 24 historias

Estimación relativa: 1, 2, 3, 5, 8, 13 SP. Se conserva excepcionalmente 6 SP en HU-21 (validar 5 u 8 en refinamiento). P0 fundamental, P1 necesario, P2 complementario; todos previstos, no garantizados.

| ID | Historia | Responsable | Prioridad | SP | Sprint |
|---|---|---|---|---:|---:|
| HU-01 | Registro de usuarios | José | P0 | 3 | 1 |
| HU-02 | Creación y perfil público de empresas | Andrés | P0 | 5 | 1 |
| HU-03 | Autenticación y sesiones | José | P0 | 5 | 1 |
| HU-04 | Vinculaciones y permisos | Andrés | P0 | 8 | 1 |
| HU-05 | Sedes y horarios | Andrés | P0 | 5 | 1 |
| HU-06 | Servicios y precios informativos | Francisco | P0 | 3 | 1 |
| HU-07 | Formularios dinámicos | Francisco | P0 | 5 | 1 |
| HU-08 | Validación y versionado | Francisco | P0 | 5 | 1 |
| HU-09 | Reglas de agendamiento | Francisco | P0 | 8 | 2 |
| HU-10 | Autorización y protección | José | P0 | 5 | 1 |
| HU-11 | Solicitudes | Saider | P0 | 5 | 1 |
| HU-12 | Disponibilidad y concurrencia | Saider | P0 | 8 | 1 |
| HU-13 | Confirmación de citas | Saider | P0 | 8 | 2 |
| HU-14 | Infraestructura de auditoría | Luis | P0 | 5 | 1 |
| HU-15 | Recursos empresariales | Andrés | P1 | 3 | 2 |
| HU-16 | Renovación y revocación | José | P1 | 5 | 2 |
| HU-17 | Asignación, reprogramación y cancelación | Saider | P1 | 3 | 2 |
| HU-18 | Calendario empresarial | Andrea | P1 | 8 | 1 |
| HU-19 | Calendario personal | Andrea | P1 | 5 | 2 |
| HU-20 | Conversaciones e historial | Andrea | P1 | 5 | 1 |
| HU-21 | Chat WebSocket | Andrea | P1 | 6 | 2 |
| HU-22 | Consulta de auditoría | Luis | P1 | 5 | 1 |
| HU-23 | Dashboard y estadísticas | Luis | P2 | 5 | 2 |
| HU-24 | Exportación CSV | Luis | P2 | 3 | 2 |

### Detalle por responsable

### José — auth — 18 SP

#### HU-01 — Registro de usuarios (P0, 3 SP)

**Objetivo:** Registro de usuarios para el usuario autorizado de la plataforma.

**Tareas:** Crear User y repositorio; registro, email único, bcrypt; formulario y Swagger.

**Aceptación:** Registro sin permisos empresariales ni contraseña expuesta.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

**Implementación técnica de HU-01:** Inicializar infraestructura NestJS/TypeORM/PostgreSQL y React/Vite/TypeScript/Tailwind/React Router. Crear entidad User, repositorio, caso de uso de registro, adaptador bcrypt, DTOs, controlador y Swagger. Crear cliente HTTP compartido, componentes Input/Button y feature auth con formulario `/register`. Consumir `POST /api/v1/auth/register` con email y password; confirmar contraseña solo en UI; mostrar carga, éxito, validación y conflicto 409. No implementar login ni permisos empresariales en esta HU.

**Evidencias de cierre:** pruebas unitarias y E2E en `agendaDB_test`; registro real desde navegador, correo duplicado, campos inválidos, contraseñas diferentes, ausencia de contraseña/hash/roles en respuesta, persistencia en `agendaDB`, compilación y lint/typecheck disponibles, funcionamiento Compose y revisión del PR. Estado de estas verificaciones: pendiente de confirmar con resultados reales; no cerrar automáticamente.

**Estimación:** se conservan los 3 SP originales; la infraestructura transversal añadida debe revisarse con el Scrum Master si afecta capacidad del sprint.


#### HU-03 — Autenticación y sesiones (P0, 5 SP)

**Objetivo:** Autenticación y sesiones para el usuario autorizado de la plataforma.

**Tareas:** Login, JWT en cookies HttpOnly, Session, me, contexto React.

**Aceptación:** Login sin tokens accesibles desde JavaScript.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-10 — Autorización y protección (P0, 5 SP)

**Objetivo:** Autorización y protección para el usuario autorizado de la plataforma.

**Tareas:** AuthGuard, CurrentUser, integración TenantAccess, CORS, Helmet, CSRF y rutas protegidas.

**Aceptación:** Identidad y permisos comprobados en backend.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-16 — Renovación y revocación (P1, 5 SP)

**Objetivo:** Renovación y revocación para el usuario autorizado de la plataforma.

**Tareas:** Refresh rotativo, expiración, logout, revocación y renovación React.

**Aceptación:** Sesión revocada no permite acceso.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

### Andrés — organizations — 21 SP

#### HU-02 — Creación y perfil público de empresas (P0, 5 SP)

**Objetivo:** Creación y perfil público de empresas para el usuario autorizado de la plataforma.

**Tareas:** Company, alta con gestor, edición por administrador, consulta pública y pantallas.

**Aceptación:** Empresa independiente y gestor limitado a su organización.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-04 — Vinculaciones y permisos (P0, 8 SP)

**Objetivo:** Vinculaciones y permisos para el usuario autorizado de la plataforma.

**Tareas:** Membership y MembershipBranch; solicitud, aprobación, rechazo, revocación; TenantAccess y panel.

**Aceptación:** Gestor autoriza administradores; administrador autoriza empleados; pendientes sin acceso.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-05 — Sedes y horarios (P0, 5 SP)

**Objetivo:** Sedes y horarios para el usuario autorizado de la plataforma.

**Tareas:** Branch, BusinessHours, cierres, CRUD, BranchScheduleReader y pantallas.

**Aceptación:** Horarios independientes por sede y consultables por bookings.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-15 — Recursos empresariales (P1, 3 SP)

**Objetivo:** Recursos empresariales para el usuario autorizado de la plataforma.

**Tareas:** Resource, CRUD por sede, habilitación, ResourceReader y pantalla.

**Aceptación:** Bookings consulta recursos habilitados.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

### Francisco — catalog — 21 SP

#### HU-06 — Servicios y precios informativos (P0, 3 SP)

**Objetivo:** Servicios y precios informativos para el usuario autorizado de la plataforma.

**Tareas:** Service y ServiceBranch, CRUD, publicación, precio opcional, catálogo y panel.

**Aceptación:** Cliente conoce precio antes de asistir; sin pagos.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-07 — Formularios dinámicos (P0, 5 SP)

**Objetivo:** Formularios dinámicos para el usuario autorizado de la plataforma.

**Tareas:** Definición JSONB, texto, número, fecha, booleano y selección; editor y DynamicForm.

**Aceptación:** Campos configurables sin cambiar código.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-08 — Validación y versionado (P0, 5 SP)

**Objetivo:** Validación y versionado para el usuario autorizado de la plataforma.

**Tareas:** FormVersion, validación de tipos, opciones y requeridos, FormValidator y errores UI.

**Aceptación:** Respuestas inválidas rechazadas; versiones históricas intactas.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-09 — Reglas de agendamiento (P0, 8 SP)

**Objetivo:** Reglas de agendamiento para el usuario autorizado de la plataforma.

**Tareas:** Modo manual/auto/híbrido, duración, capacidad, requisitos de empleado/recurso, motivos, ServiceConfigReader y UI.

**Aceptación:** Motor interpreta configuración sin lógica específica por empresa.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

### Saider — bookings — 24 SP

#### HU-11 — Solicitudes (P0, 5 SP)

**Objetivo:** Solicitudes para el usuario autorizado de la plataforma.

**Tareas:** BookingRequest, respuestas JSONB, versión, envío, consulta, aprobación/rechazo y bandeja UI.

**Aceptación:** Cliente envía solicitud válida; empresa autorizada la gestiona.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-12 — Disponibilidad y concurrencia (P0, 8 SP)

**Objetivo:** Disponibilidad y concurrencia para el usuario autorizado de la plataforma.

**Tareas:** Jornadas, cierres, capacidad, solapamientos, transacciones y bloqueos pesimistas; pruebas PostgreSQL.

**Aceptación:** Operaciones simultáneas no superan capacidad ni duplican asignaciones.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-13 — Confirmación de citas (P0, 8 SP)

**Objetivo:** Confirmación de citas para el usuario autorizado de la plataforma.

**Tareas:** Appointment, confirmación manual/auto/híbrida, estados, snapshot de precio/configuración, AppointmentReader y UI.

**Aceptación:** Una solicitud genera máximo una cita; puede quedar por asignar.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-17 — Asignación, reprogramación y cancelación (P1, 3 SP)

**Objetivo:** Asignación, reprogramación y cancelación para el usuario autorizado de la plataforma.

**Tareas:** Asignar/cambiar empleado manualmente, reprogramar y cancelar con motivo, reutilizar disponibilidad y auditoría; BookingActions.

**Aceptación:** Permisos, historial y disponibilidad preservados.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

### Andrea — communication — 24 SP

#### HU-18 — Calendario empresarial (P1, 8 SP)

**Objetivo:** Calendario empresarial para el usuario autorizado de la plataforma.

**Tareas:** AppointmentReader, FullCalendar mes/semana/día/lista, filtros sede/servicio/empleado/motivo/asignación, detalle, BookingActions y chat.

**Aceptación:** Solo sedes autorizadas; gestión desde calendario.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-19 — Calendario personal (P1, 5 SP)

**Objetivo:** Calendario personal para el usuario autorizado de la plataforma.

**Tareas:** Reutilizar FullCalendar, citas propias de varias empresas, detalle, precio, cancelación y chat.

**Aceptación:** Solo citas propias.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-20 — Conversaciones e historial (P1, 5 SP)

**Objetivo:** Conversaciones e historial para el usuario autorizado de la plataforma.

**Tareas:** Conversation, Message, chat general y por cita prioritario, REST, permisos y UI.

**Aceptación:** Solo participantes autorizados consultan mensajes.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-21 — Chat WebSocket (P1, 6 SP)

**Objetivo:** Chat WebSocket para el usuario autorizado de la plataforma.

**Tareas:** Gateway Socket.IO, sesión, salas, permisos por mensaje, persistir antes de emitir, cliente y reconexión.

**Aceptación:** Tiempo real e historial persistente sin acceso cruzado.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

### Luis — reporting — 18 SP

#### HU-14 — Infraestructura de auditoría (P0, 5 SP)

**Objetivo:** Infraestructura de auditoría para el usuario autorizado de la plataforma.

**Tareas:** AuditEvent append-only, AuditWriter, actor, empresa, sede, fecha y cambios JSONB en misma transacción.

**Aceptación:** Registro atómico sin secretos ni edición de auditoría.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-22 — Consulta de auditoría (P1, 5 SP)

**Objetivo:** Consulta de auditoría para el usuario autorizado de la plataforma.

**Tareas:** Paginación, filtros fecha/sede/servicio/movimiento, permisos y tabla.

**Aceptación:** Solo movimientos del alcance autorizado.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-23 — Dashboard y estadísticas (P2, 5 SP)

**Objetivo:** Dashboard y estadísticas para el usuario autorizado de la plataforma.

**Tareas:** Solicitudes, citas, cancelaciones, reprogramaciones, demanda por servicio/sede/motivo, periodos y gráficos.

**Aceptación:** Distingue citas de movimientos.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

#### HU-24 — Exportación CSV (P2, 3 SP)

**Objetivo:** Exportación CSV para el usuario autorizado de la plataforma.

**Tareas:** Filtros, permisos, minimización de datos, protección contra fórmulas y descarga.

**Aceptación:** CSV limitado al alcance y filtros autorizados.

**Pruebas:** escenario exitoso, errores y permisos aplicables; verificar integración real y UI cuando corresponda.

Total: 126 SP; promedio 21 por integrante. HU-17 presupone reutilización del motor; revisar a 5 SP si no es suficiente.

## 4. Trabajo paralelo
| Productor | Contrato | Consumidores |
|---|---|---|
| José | CurrentUser, AuthGuard | Todos |
| Andrés | TenantAccess, BranchScheduleReader | Francisco, Saider, Andrea, Luis |
| Francisco | ServiceConfigReader, FormValidator, DynamicForm | Saider |
| Saider | AppointmentReader, BookingActions | Andrea, Luis |
| Luis | AuditWriter | Todos |

Día 1: acordar contratos, IDs UUID, rutas, estados, esquema y entidades iniciales, fixtures, layout, Docker. Cada consumidor usa fake del contrato en pruebas; nunca un bypass de autenticación en producción. Integrar adaptadores reales en cuanto estén disponibles. Una persona por módulo y sus entidades; cambios a contratos requieren revisión de consumidores. José coordina integración inicial (propuesta, no asignación confirmada).

## 5. Cronograma
| Día | Resultado verificable |
|---|---|
| 1 | Repositorio, Docker, contratos, entidades base, mocks, diseño UI |
| 2 | Casos de uso P0 y pantallas con fixtures |
| 3 | Persistencia, endpoints, pruebas unitarias |
| 4 | Integración identidad/empresa/catálogo y formulario |
| 5 | Flujo manual completo y consulta de citas, auditoría básica |
| 6 | Resolver fallos P0; iniciar P1 solo si P0 estable |
| 7 | Auto/híbrido, calendario, chat y reportes en paralelo |
| 8 | Integración P1, concurrencia, aislamiento y pruebas E2E |
| 9 | Despliegue, HTTPS/WSS/cookies, pruebas de aceptación |
| 10 | Correcciones, documentación y demostración; congelar alcance |

## 6. Diseño frontend
Estilo limpio, responsive, accesible; navegación según permisos, sidebar empresarial, catálogo público, tarjetas de servicios, formularios dinámicos, estados visibles, calendario completo y agradable, tablas con filtros. Diferencial: personalización del servicio sin cambiar código. Sin animaciones complejas. Componentes comunes: Button, Input, Select, Modal, StatusBadge, EmptyState, ErrorState, Layout. Cada responsable implementa sus páginas; Andrea propone layout compartido día 1. No almacenar JWT en localStorage/sessionStorage.

## 7. Definición de terminado
Caso de uso y validaciones backend, entidades revisadas y sincronización comprobada, Swagger, pruebas positivas y negativas, UI funcional con carga/error/vacío, permisos verificados, sin secretos, PR revisado, Docker reproducible. Demo con dos empresas, gestor, admin, empleado y cliente; intentar acceso cruzado y doble reserva. No considerar terminado un flujo basado solo en mocks.

## 8. Decisiones a validar
Duración interna obligatoria incluso si no se muestra fin; capacidad configurable por sede/servicio con valor inicial 1; asignación exclusivamente manual de empleados, incluso en citas automáticas; recurso obligatorio asignado al confirmar; AUTO sin disponibilidad conserva solicitud pendiente con conflicto; HYBRID conserva aprobación si falla disponibilidad; precio COP informativo; gestor con alcance organizacional; horarios en zona IANA de sede; sin expiración automática de solicitudes en MVP. Estas son simplificaciones propuestas, no requisitos ya aprobados. Confirmar proveedor backend/DB, presupuesto, disponibilidad del equipo y política de titularidad antes de producción.

## 9. Ajustes acordados
WebSockets exclusivamente para chats; REST para lo demás. synchronize: true para desarrollo/demo con datos descartables, sin migraciones; riesgo de cambios destructivos en datos reales. Precio opcional informativo antes de solicitar, sin pagos. Confirmar cita no implica asignar empleado: si requerido queda por asignar, consume capacidad y permite asignación/cambio posterior bajo transacción. FullCalendar con vistas mes/semana/día/lista y filtros del documento funcional. Backend de despliegue debe admitir WSS persistente. Las funcionalidades P1/P2 son objetivo de entrega, no garantía; priorizar flujo completo y pruebas.

## 10. Sprints y propiedad
Sprint 1 (días 1–5): José 01/03/10 (13 SP); Andrés 02/04/05 (18); Francisco 06/07/08 (13); Saider 11/12 (13); Andrea 18/20 (13); Luis 14/22 (10). Total 80 SP, 15 historias.

Sprint 2 (días 6–10): José 16 (5); Andrés 15 (3); Francisco 09 (8); Saider 13/17 (11); Andrea 19/21 (11); Luis 23/24 (8). Total 46 SP, 9 historias. El contrato y configuración mínima HU-09 y recursos deben estar listos el día 1. El flujo manual del día 5 es un hito parcial de HU-13, no su cierre. Reservar días 9–10 para pruebas y entrega.

Cada integrante posee exclusivamente backend/src/modules/<módulo> y frontend/src/features/<módulo>. José coordina archivos globales (propuesta). Andrés publica ResourceReader además de TenantAccess y BranchScheduleReader. Luis publica AuditWriter sin dependencia circular. Las entidades conservan los nombres técnicos del AGENTS.md existente (BusinessHours y AuditEvent); no duplicar entidades por diferencias de nomenclatura.

## 11. Guía para Scrum Master y Jira
Crear proyecto Scrum, backlog y dos sprints de cinco jornadas. Crear seis épicas: Auth, Organizations, Catalog, Bookings, Communication y Reporting. Crear las 24 historias de la tabla, asignar responsable, prioridad P0/P1/P2 (etiqueta si no existe campo), Story Points, sprint y épica. Mantener HU-ID en el resumen aunque Jira genere otra clave. Copiar objetivo, tareas y aceptación en descripción; convertir tareas en subtareas sin duplicar SP. Vincular dependencias reales con blocks/is blocked by; distinguir contrato disponible de implementación terminada. Flujo sugerido: Por hacer → En progreso → En revisión → Pruebas → Terminado. Registrar impedimentos y revisar avance diariamente; no cerrar historias solo con mocks. Refinar estimaciones con el equipo antes de comprometer capacidad. No se ha creado un proyecto Jira real.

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


## 13. Base de infraestructura y ejecución — Foedus

Nombre oficial: Foedus. Se mantienen usuario PostgreSQL `agenda`, base `agendaDB`, base de pruebas `agendaDB_test` y volumen `pgdata`. PostgreSQL 17-alpine; redes bridge `db_to_backend` (db/backend) y `app_network` (backend/frontend). Backend interno `db:5432`; API host `localhost:3000`; frontend `localhost:5173`. Proxy Vite local `http://127.0.0.1:3000`, en Docker `http://backend:${PORT}`. API base `/api/v1`. La configuración de entorno usa DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME y PORT; mantener `.env.example` actualizado sin secretos reales.

La estructura y convenciones completas de implementación se encuentran en AGENTS.md, apartado Base técnica de Foedus — HU-01. José coordina la infraestructura compartida (propuesta del plan), sin sustituir la propiedad de módulos de los demás integrantes. La identidad visual inicial y la redirección a `/register` son provisionales.

### Verificación y entrega

Desde la raíz, validar `docker compose config --quiet`, iniciar `docker compose up -d db backend`, revisar `docker compose ps -a` y `docker compose logs --tail=100 backend`. Verificar `/api/v1/health` y `/api/docs` en puerto 3000. Desde frontend, `npm ci`, `npm run dev`, `npm run typecheck`, `npm run lint`, `npm run build`. Para ejecución Docker completa, detener Vite local y ejecutar `docker compose up -d --build`. Desde backend, ejecutar `npm test`, `npm run typecheck`, `npm run build` y las pruebas E2E con base aislada según configuración real. No borrar volúmenes para solucionar problemas de conexión.

Estado documental al 15/12/2026: infraestructura y código de HU-01 guiados durante el desarrollo; se informó un error ECONNREFUSED del proxy y se identificó una red Compose sin declarar. Se propuso la corrección, pero no se ha verificado su aplicación ni el resultado final de las pruebas. Registrar evidencias y resultados en Jira/PR antes de marcar HU-01 terminada. No se modifican las restantes 23 historias, sus responsables, prioridades, puntos ni sprints.
