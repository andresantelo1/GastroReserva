# Guía móvil 10 — reservas reales y relación Cliente 1:N Reserva

Fecha: 2026-11-27. Adaptación de la guía 10 ParkFlow360 del docente al backend GastroReserva. Continúa el mismo proyecto Expo/React Native/TypeScript y sus versiones. Sin nuevas dependencias ni cambios Java, SQL, migraciones o web.

## Alcance y adaptación personal

**Datos reales → Gestionar reservas reales** consulta PostgreSQL mediante Spring Boot. Permite listar, abrir ficha/historial, crear una reserva operativa, corregir cliente/observaciones y cancelar con confirmación. Desde la ficha de un cliente se abre su lista de reservas filtrada por el servidor. No se mezclan los ejemplos locales ni sus contadores con estos registros.

| Concepto | GastroReserva |
|---|---|
| Padre | Cliente, tabla `clientes`, PK `id`. Editables: nombre, email, teléfono y activo. API `/api/clientes`. |
| Hijo | Reserva, tabla `reservas`, PK `id`, FK `cliente_id → clientes.id`. Además tiene FK hacia mesa, turno y creador. |
| Alta del hijo | clienteId, fecha, turnoId, mesaId, cantidadPersonas y observaciones. ID/estado/versión/fechas de auditoría los genera el servidor. |
| Cambio de propietario | Sólo SOLICITADA: clienteId, observaciones, motivo y versión vigente. Conserva fecha, intervalo, turno, mesa y personas. No es reasignación de mesa. |
| Placa única del ejemplo | No existe una placa aquí. Se demuestra RN-02: otra reserva de la misma mesa en un intervalo ocupado produce 422. No se elimina ninguna restricción. |
| DELETE físico del hijo | Se adapta a PATCH CANCELADA, respuesta 200 con DTO. No desaparece de la agenda: se conservan registro, vínculo e historial. |
| DELETE del padre con hijos | 204 y baja lógica. No crea huérfanos ni borra reservas/cuenta. Una nueva reserva para el cliente inactivo se rechaza con 422. |
| Versionado | Reserva sí tiene `version`. Una edición antigua **diferente** devuelve 409. Repetir exactamente el cambio ya aplicado es idempotente, sin duplicar eventos. Cliente sigue sin este control (pendiente de guía 09). |
| Acceso sin seguridad del ejemplo | Se conserva JWT y acceso ADMINISTRADOR/HOST. No se desactiva Spring Security. |

Es un laboratorio académico administrativo. No completa todavía la experiencia final de cliente/mesero; la administración principal sigue siendo web. El cliente final no tendrá acceso al directorio general.

## Archivos y contratos

| Archivo en `mobile/` | Responsabilidad |
|---|---|
| `src/infra/http/authenticatedRequest.ts` | Bearer y tratamiento común de 401, compartido con clientes sin duplicar lógica. |
| `src/infra/http/reservasApi.ts` | DTO validado, GET de listas/ficha/historial/catálogos, POST operativo, PUT de corrección y PATCH de cancelación. |
| `src/state/RemoteSessionContext.tsx` | Proporciona ambos adaptadores; token sólo en memoria y protección frente a 401 de una sesión anterior. |
| `src/hooks/useRemoteQuery.ts` | Carga al enfocar, aborto, descarte de respuestas antiguas, vacío/error/reintento. |
| `src/app/remoto/reservas/index.tsx` | Lista general o `clienteId` válido; nombre del cliente ya viene en cada DTO, sin petición por cada fila. |
| `src/app/remoto/reservas/nuevo.tsx` | Carga clientes, mesas y turnos de la API; impide alta si faltan opciones activas. |
| `src/app/remoto/reservas/[id].tsx` | Ficha, relación padre, historial y cancelación con motivo/confirmación. |
| `src/app/remoto/reservas/editar/[id].tsx` | Precarga reserva/versión/clientes reales y restringe corrección a SOLICITADA. |
| `src/components/ReservaForm.tsx` | Formulario reutilizado: estado controlado, validación, espera asíncrona, bloqueo de doble envío y conservación de campos ante error. |
| `__tests__/reservas-remotas-*.test.*` | Contratos y recorridos con red/Router/Alert simulados. |

Solicitudes reales:

| Acción | Método y ruta | Resultado esperado |
|---|---|---|
| Lista general/por cliente | GET `/api/reservas` o `/api/reservas?clienteId=42` | 200, lista; puede estar vacía |
| Ficha | GET `/api/reservas/{id}` | 200 o 404 |
| Historial | GET `/api/reservas/{id}/historial` | 200, eventos de auditoría |
| Opciones | GET `/api/clientes`, `/api/mesas?activa=true`, `/api/turnos?activo=true` | IDs reales y actividad |
| Alta operativa | POST `/api/reservas/operativas` | 201 y DTO del servidor |
| Corrección | PUT `/api/reservas/{id}/datos-cliente` | 200; 409 si otro cambio dejó vieja la versión |
| Cancelación | PATCH `/api/reservas/{id}/estado` | 200, estado CANCELADA, registro preservado |

Los cuerpos sólo contienen campos definidos por el backend. No se expone JPA ni se agrega un endpoint inventado. El DTO de historial del móvil es una proyección de los campos usados por la pantalla, no un reemplazo del contrato REST completo.

## Cómo probar y mostrar al docente

1. Dejar backend encendido en IntelliJ y Expo/Pixel 8 funcionando. En Android, URL pública de desarrollo: `http://10.0.2.2:8080/api`.
2. Recargar la app si estaba abierta antes de agregar rutas. Inicio → Datos reales. Ingresar personalmente con una cuenta ADMINISTRADOR o HOST de GastroReserva; no con el usuario PostgreSQL.
3. Gestionar clientes reales → abrir una ficha → Ver reservas de este cliente. La pantalla envía `clienteId`, no filtra semillas. Volver a todas las reservas muestra la agenda del servidor.
4. Crear reserva real. Elegir cliente, turno y mesa activos, fecha futura y cantidad dentro de la capacidad. Una mesa activa **no garantiza disponibilidad**: el servidor vuelve a revisar cupos y solapamientos. Esta guía no agrega un buscador previo de disponibilidad.
5. Guardar una única vez. Esperar el 201 y la ficha con ID, cliente, SOLICITADA, versión e historial. Volver a consultar y recargar la app/ingresar nuevamente: debe seguir guardada en la misma base.
6. Repetir misma mesa/fecha/turno: 422, sin duplicar reserva ni perder los campos. No cambiar reglas o restricciones para evitar ese rechazo.
7. En una reserva SOLICITADA, corregir cliente/observaciones y explicar el motivo. Al guardar, aumenta la versión; la ficha y ambas listas por cliente muestran el cambio. Fecha, mesa, turno y personas siguen iguales. El historial registra antes/después y actor.
8. Si otra pantalla cambió esa reserva, guardar un cambio diferente con la versión vieja debe dar 409. El formulario conserva el borrador. **Descartar cambios y recargar del servidor** es una decisión explícita; no se reintenta ni se sobrescribe automáticamente.
9. Sólo sobre una reserva ficticia propia: escribir motivo de cancelación y confirmar. Cancelada sigue visible y auditada; ya no ofrece cancelar ni corregir. No se puede reactivar desde este flujo.
10. En datos de prueba, desactivar el cliente padre conserva la reserva asociada. No debe esperarse el 409 de borrado físico de ParkFlow360.

Flujo de una pulsación: `TextInput/onChangeText → useState → validar → reservasApi → apiClient/fetch + JWT → seguridad → ReservaController → DTO → servicio/transacción → repositorio/JPA → PostgreSQL → DTO → recarga de ficha/lista`.

Lectura SQL opcional, sin modificar datos, para comparar IDs y relación:

```sql
SELECT r.id, r.cliente_id, c.nombre, c.activo,
       r.fecha, r.estado, r.version, r.observaciones
FROM reservas r
JOIN clientes c ON c.id = r.cliente_id
ORDER BY r.id;
```

Si falta el servidor, se muestra error de conexión y Reintentar. 404 significa que no se encontró el recurso; 409, versión conflictiva; 422, regla de negocio. No son listas vacías. Timeout de diez segundos y limpieza al salir. Una escritura con corte de red puede haberse guardado: consultar antes de repetir.

## Verificación y aceptación

- TypeScript correcto. **279 pruebas en 23 suites**: 241 previas y 38 nuevas. Pruebas de UI simulan Router/Alert/red, no equivalen a clics Android.
- Exportación Android correcta: **1.288 módulos, bundle 2,8 MB**; no es APK ni publicación.
- `scripts/verify-mobile-clientes.ps1 -Scenario reservas`: **40 solicitudes HTTP** de éxito/error contra Spring Boot y PostgreSQL 17 temporales, seguidas de **4** tras reiniciar esa API e iniciar otra sesión. Reserva corregida/cancelada, cliente inactivo e historial permanecieron guardados.
- Pruebas positivas reales: alta 201/ID, cambio A→B con versión e historial, filtros A/B, cancelación conservando registro, liberación de capacidad y persistencia tras reinicio.
- Pruebas negativas reales: 400 cantidad cero, 401 sin token, 403 CLIENTE, 404 cliente/FK inexistente, 404 reserva inexistente, 422 capacidad/solapamiento/cliente inactivo/estado que no permite corrección, 409 edición antigua diferente. No se modifica el contrato para fabricar los resultados del ejemplo.
- Evidencia temporal: `C:/Users/antel/AppData/Local/Temp/gastro-mobile10-b28d47d778a145f09799f24abac878c5`. Procesos temporales apagados al terminar; base habitual intacta. JAR existente comprobado más reciente que `src/main`; no se repitió Maven ni se presenta una suite backend histórica como recién ejecutada.
- Android, comprobación posterior con acceso ingresado por el usuario: se verificaron agenda real, ficha de una reserva CONFIRMADA/versión 1, historial CREACION y CAMBIO_ESTADO, enlace al cliente y retorno a sus reservas filtradas (sin mostrar las de otro cliente). El formulario de alta carga clientes reales, identifica inactivos y muestra turno/mesas de la API, fecha, cantidad y observaciones. Se salió sin guardar; una CONFIRMADA no ofrece corregir cliente/observaciones. **Altas, correcciones, cancelaciones y casos negativos completos desde Android siguen pendientes**. No se modificaron registros habituales ni se guardaron capturas con datos de contacto en el repositorio.
- TypeScript y las **279 pruebas/23 suites** se repitieron correctamente durante esta comprobación. No hubo cambios de código ni otra ejecución Maven/REST temporal; los 44 casos REST anteriores conservan su fecha y alcance.

| Caso docente | Resultado adaptado y evidencia |
|---|---|
| P01 lista de hijos | API real y pruebas aprobadas; Android comprobó lista, ficha/historial, cliente asociado y lista filtrada por cliente. |
| P02 selector de padre remoto | API y pruebas de opciones reales aprobadas; Android comprobó carga del formulario con clientes activos/inactivos, turno y mesas reales. Envío nativo pendiente. |
| P03 crear hijo | 201 real; UI espera respuesta y bloquea doble envío. Android pendiente. |
| P04 duplicado | Adaptado a solapamiento 422 real; formulario conserva campos. |
| P05 cambiar padre | PUT real, FK A→B, versión incrementada, filtros coherentes e historial. UI prueba 409 y recarga explícita. |
| P06 eliminar hijo | Adaptado a cancelar 200 y conservar registro; confirmación/rechazo probados en UI simulada. |
| P07 padre con hijos | Adaptado a baja lógica 204; referencias conservadas, alta con padre inactivo rechazada. |
| P08 red caída | Cliente HTTP/pantallas: error/reintento con simulación. No se apagó backend habitual; Android negativo pendiente. |
| N09 sin padres | UI impide alta y distingue vacío de error. No inventa IDs ni usa ejemplos. |
| N10 FK inexistente | 404 real al crear/corregir; no se crea asociación inválida. |
| N11 duplicado | RN-02/422, sin retirar restricciones. |
| N12 versión vieja | 409 real si intenta otro cambio; borrador conservado y recarga voluntaria probados. |

No se aprueba toda la guía únicamente por compilar: los puntos Android pendientes están separados de la evidencia automatizada y REST.

## Ocho respuestas sencillas para defenderla

1. **¿Qué pasa al entrar a Reservas reales?** `ReservasRemotas` llama a `reservasApi.listar` usando `useRemoteQuery`. Llega GET `/api/reservas` al backend, que lee PostgreSQL. Lo compruebo viendo los mismos IDs en la ficha, la API y la consulta SQL. Si no hay registros aparece vacío; si falla la red aparece error, no ejemplos.
2. **¿De dónde salen los clientes del formulario?** `NuevaReservaRemota` llama a `clientesApi.listar`, además de consultar mesas y turnos. `ReservaForm` muestra sus nombres y guarda el ID real elegido. Sin un cliente activo no se puede guardar; un ID inexistente enviado a la API se rechaza.
3. **¿Cómo creamos una reserva?** El formulario recuerda lo escrito, valida y llama a `reservasApi.crear`. POST envía cliente, fecha, turno, mesa, personas y observaciones. El backend comprueba las reglas, guarda y devuelve 201 con ID y estado. Sólo después abrimos la ficha. Una fecha mal escrita no se envía; una mesa ya ocupada es rechazada por el servidor.
4. **¿Qué pasa si la repito?** Aquí no hay placas: se prueba la misma mesa en el mismo horario. El backend responde 422 por solapamiento y no crea otra. `apiClient` comunica el rechazo y el formulario conserva mis datos. Puedo elegir otra combinación válida; no quitar la regla.
5. **¿Cómo cambio el cliente asociado?** En una SOLICITADA abro Corregir. `reservasApi.corregir` manda PUT con clienteId, observaciones, motivo y la versión cargada. El servidor cambia la relación, aumenta la versión y guarda quién lo hizo. Comparo las listas de ambos clientes y el historial. Si otro cambio dejó vieja mi versión recibo 409; si no está SOLICITADA no se permite corregir.
6. **¿Cómo elimino una reserva remota?** En nuestro proyecto no se borra: se cancela. En la ficha escribo un motivo, confirmo y `reservasApi.cancelar` envía PATCH. Espero 200 y recargo. Sigue guardada como CANCELADA y con historial. Volver en el diálogo no envía nada; un estado no permitido se rechaza.
7. **¿Qué pasa si desactivo un cliente con reservas?** `clientesApi.desactivar` manda DELETE, pero el backend hace baja lógica y devuelve 204. El cliente queda inactivo y las reservas siguen enlazadas: no hay huérfanos. Lo demuestro consultando la ficha y SQL. Intentar una nueva reserva para ese cliente devuelve 422, no el 409 de borrado físico del ejemplo.
8. **¿Qué pasa si apago el backend?** `apiClient` detecta el fallo o el tiempo agotado, y `useRemoteQuery` permite mostrar error y Reintentar. Al encenderlo consulto otra vez. No es lo mismo que 422: uno es conexión y el otro una regla que el servidor sí evaluó. Si falló justo al guardar, consulto primero porque la operación podría haberse completado.

## Trazabilidad, respaldos y límites

RF-01/RF-02/RF-03/RF-04/RF-05/RF-08/RF-15/RF-16, HU-06/HU-15, RNF-04/RNF-06/RNF-07 y BT-06: acceso, relación, formulario, errores, persistencia y pruebas del laboratorio. RN-01/RN-02/RN-03 se aplican en backend; no se altera RN-08 ni se ofrece reasignación de mesa. HU-03/HU-13/RNF-10 no se completan: falta autoservicio contextual del cliente y atención del mesero.

Respaldo previo reutilizado: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia09_Completa_2026-11-27/mobile`, cotejado antes de editar: 135 archivos de fuentes/pruebas/documentación idénticos. Copia de cierre: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia10_Completa_2026-11-27/mobile`. La copia interrumpida se completó posteriormente: 39.895 archivos, cero fallos, sin borrar archivos ni respaldos anteriores. El nombre de la copia no certifica los casos nativos pendientes.

JWT sólo en memoria, sin guardar contraseña. HTTP únicamente para laboratorio local; distribución necesita HTTPS. No se cambian permisos, migraciones ni datos habituales. P08/versión de Cliente sigue pendiente de guía 09. Sin sesión persistente/refresh token, registro móvil, pedidos, carta, opiniones, notificaciones, IA, Docker, CI, APK ni despliegue en este incremento. No se hizo commit ni push.
