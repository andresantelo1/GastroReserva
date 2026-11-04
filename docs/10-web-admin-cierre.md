# Cierre web administrativo y preparación móvil

Fecha: 2026-10-28. Código canónico: `frontend/` dentro de este repositorio. No se modificó la copia antigua de WebStorm, ni se hizo commit/push o publicación.

## Distribución acordada

| Canal | Responsable y alcance |
|---|---|
| Web React + TypeScript | ADMINISTRADOR configura restaurante/usuarios/carta; ADMINISTRADOR/HOST gestionan clientes, reservas, recepción, aperturas y reportes. Supervisión de pedidos y asignación de mesero por administrador. |
| App React Native + TypeScript | Pendiente: CLIENTE se registra, consulta carta/disponibilidad, reserva, ve/cancela sus reservas, consulta cambios y opina tras finalizar. MESERO consulta atención asignada, toma pedidos y avanza estados. |
| Spring Boot / PostgreSQL | Un único backend compartido; permisos, capacidad, solapamientos, estados, auditoría y precios históricos siguen siendo su autoridad. No hay acceso directo a PostgreSQL desde web/móvil. |

Se conserva la consulta limitada existente de reservas/salón para MESERO en web. No se ofrece un portal de cliente web. Android Studio será el entorno de ejecución/emulador Android; no se cambia el stack obligatorio a Kotlin/Java nativo. No se incorporaron pagos, facturación ni contabilidad.

## Incremento y aceptación

| Requisitos | Entrega y criterio comprobable |
|---|---|
| RF-01–03 | Menú y rutas por rol, sesión en memoria, DTO explícitos, validación, mensajes HTTP, vacío/carga/reintento y bloqueo mientras se guarda. La edición propia avisa y cierra sesión para evitar identidad/rol visual obsoleto. El backend comprueba permisos en cada petición. |
| RF-05–07 | CRUD de clientes preservado. Alta, GET detalle, edición, baja/reactivación lógica de zonas, mesas y turnos; no se edita manualmente la ocupación de una mesa. Usuarios con contraseña inicial/cambio separado, sin exponer hash. |
| RF-08/15/16, RN-01/02 | Formulario operativo consulta disponibilidad por fecha/turno/personas. Cambiar esos datos invalida la mesa elegida; sólo permite enviar una ofrecida. El backend resuelve conflictos posteriores. |
| RF-04/09/17, RN-03/08 | Recepción: confirmar SOLICITADA, check-in de CONFIRMADA, reasignar CONFIRMADA/SENTADA, no-show de CONFIRMADA y finalizar SENTADA. Estados terminales sin acciones. Motivo y auditoría muestran mesa anterior/nueva, actor y fecha. Cancelación sigue en Reservas. |
| RF-10 | Administración de carta/productos con precio decimal, disponibilidad y nombre único; el servicio devuelve errores sin borrar lo escrito. |
| RF-11/12/18, RN-04–06 | Apertura sin reserva y cierre confirmado; supervisión de pedidos con ítems, precio histórico, total del servidor e historial. Asignación de mesero sólo administrador. Se rechaza cierre de visita con pedido pendiente. Crear ítems/avanzar estados todavía requiere API y se implementará en móvil. |
| RF-13, RN-07 | Consulta administrativa de opiniones por puntuación/fechas, como texto seguro. Formulario cliente pendiente de móvil; sin IA. |
| RF-14/20 | Reportes reales de ocupación y reservas/no-show por rango, con datos vacíos/ceros, fórmula visible y desglose por fecha/turno. No son métricas push/en tiempo real. |

## Evidencia ejecutada

- Backend: JDK 21, `mvnw.cmd verify` (caché Maven local, modo offline), **129 pruebas**, cero fallos/errores/omitidas, BUILD SUCCESS. Esta suite se ejecutó en H2; no se presenta como suite completa PostgreSQL de esta fecha.
- Frontend: **79 pruebas Node + 57 Vitest/Testing Library**, lint sin avisos y build de producción correcto. Vitest se ejecutó con `--maxWorkers=1`; TEMP/TMP locales de prueba por restricción del entorno. No se cambió configuración global.
- Pruebas nuevas: contratos de catálogos, validaciones/DTO, permisos y URLs directas, 400/401/403/404/409/422/500, edición vigente, errores sin perder valores, edición propia, secuencia de recepción, doble envío, historial de mesa, aperturas, supervisión HOST sin pedir usuarios, reportes sin división por cero y opiniones como texto.
- PostgreSQL 17 aislado: puerto 55486, Spring Boot 18086, Vite 5186, todos locales. Flyway V1–V9 desde cero y Hibernate validate. No se modificó el PostgreSQL habitual ni las migraciones ni el Java del proyecto.
- `scripts/smoke-web-admin.mjs`: **47 peticiones verificadas**. Registro/login, roles, catálogo, disponibilidad, reserva duplicada rechazada, confirmación/check-in/reasignación, historial, pedido/ítems, precio histórico tras cambiar producto, asignación, cierre bloqueado, avance/cierre de pedido, finalización, opinión, reportes, rango inválido y apertura/cierre presencial. No imprime JWT ni contraseñas.
- Navegador real sobre esa base: alta de zona y duplicado 409 preservando texto; confirmación, llegada, reasignación auditada y finalización; reporte vacío y reporte con dos visitas atendidas; nueva reserva mediante disponibilidad real. Evidencias en `frontend/docs/evidencias/cierre-web-admin/`.
- Revisión de escritorio 1366×900 y pantalla estrecha 390×844: formularios adaptables, tablas con desplazamiento horizontal, sin desbordamiento horizontal del documento. Es web adaptable, no una app móvil.

Las cuentas/datos usados son ficticios y exclusivos de la base temporal. No se guardaron sus contraseñas en archivos del proyecto. No se hicieron pruebas manuales sobre los registros reales del restaurante. Las capturas muestran datos temporales, no datos de negocio. Al finalizar se apagaron Vite, Spring y PostgreSQL de prueba; se conservan los logs/datos temporales para diagnóstico. La consola del navegador no registró errores en el recorrido final.

### Repetir la prueba HTTP de forma segura

Preparar **otra base desechable** y una API en `http://127.0.0.1:18086/api`. El script agrega registros; no limpia ni debe ejecutarse contra una base real. Requiere `SMOKE_API_URL`, `SMOKE_DISPOSABLE=YES`, `SMOKE_ADMIN_EMAIL` y `SMOKE_ADMIN_PASSWORD` por entorno. Ejecutar desde la raíz `node scripts/smoke-web-admin.mjs`. La protección de puerto no sustituye verificar que el backend apunta a una base temporal.

## Ver los cambios

Abrir `frontend/` en WebStorm. Arrancar PostgreSQL y el backend habitual con las variables privadas ya configuradas; en la terminal de `frontend/`, ejecutar `npm.cmd run dev`. Abrir la URL que indique Vite (normalmente puerto 5173) e ingresar con una cuenta ADMINISTRADOR o HOST de GastroReserva, no con el usuario PostgreSQL. El puerto 5186 fue sólo para prueba aislada.

## Siguiente etapa: Android Studio

1. Comprobar Android Studio/SDK/emulador y crear el proyecto React Native + TypeScript en una carpeta móvil separada. No se ha creado aún.
2. Implementar navegación, cliente HTTP y acceso por roles con las mismas cuentas/API. En el emulador estándar Android, configurar la dirección del equipo anfitrión apropiada; `localhost` dentro del teléfono no es el backend del PC. La configuración exacta se verificará al preparar el entorno.
3. Primer recorrido cliente: registro/login → disponibilidad → crear reserva → mis reservas/cancelación. Luego carta, perfil, cambios y feedback.
4. Recorrido mesero: pedidos asignados → ítems → preparación/servicio/cierre, manteniendo precios históricos y permisos del backend.
5. Probar web y móvil sobre una base compartida, incluyendo permisos, errores y concurrencia; sólo entonces cerrar el alcance móvil.

**Cierre de esta etapa:** web administrativa/recepción disponible y probada para iniciar Android. No significa 100% del proyecto completo. Permanecen pendientes móvil, integración IA, Docker, CI y despliegue; no hay push ni sitio publicado por este incremento. Sesión web sólo en memoria y paginación local; no se promete rendimiento de producción, pruebas en todos los navegadores ni una auditoría exhaustiva de accesibilidad.
