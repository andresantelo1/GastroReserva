# GastroReserva (PA-03)

**Preparación Render, 2026-12-08:** `Dockerfile` del backend Java 21, contexto
limitado por `.dockerignore` y soporte de `PORT`. [Configuración y pendientes](docs/12-render-backend.md).
Preparar estos archivos no publica el servicio ni cambia la APK Wi-Fi.

## Entrega para el grupo: código y APK

- **Código:** backend en la raíz (`src/`, `pom.xml`), web administrativa en `frontend/` y app Android React Native en `mobile/`.
- **[Descargar APK GastroReserva Wi-Fi 1.1.1](https://github.com/andresantelo1/GastroReserva/releases/download/v1.1.1-wifi/GastroReserva-WiFi-1.1.1.apk)**. [Release y huella de verificación](https://github.com/andresantelo1/GastroReserva/releases/tag/v1.1.1-wifi).
- **[Instalar y ejecutar en otra computadora](INICIO-EQUIPO.md)**. Abrir `frontend/` del repositorio en WebStorm, no una copia antigua externa.
- [Resumen de entrega y límites](docs/11-entrega-github.md). Descargar el ZIP del código **no incluye el APK**: se descarga por el enlace anterior.

**APK para celular por Wi-Fi local, 2026-12-06:** [descarga, instalación y evidencia](mobile/docs/wifi-local.md). Versión 1.1.1/código 3 generada y verificada; el usuario confirmó que pudo solicitar una reserva desde su teléfono. Usa `192.168.0.143:8080/api`, no `10.0.2.2`. Sólo prueba HTTP en red de confianza; mantener PC/backend encendidos. No se certifican todos los recorridos físicos ni se publica el servidor en Internet.

Las actualizaciones fechadas siguientes conservan la evidencia y los pendientes de cada etapa; para el estado actual usar la entrega enlazada arriba.

**Vigente, 2026-12-06 — cliente y mesero móvil:** registro, reserva propia/cancelación, carta, perfil, opiniones y avisos; atención/pedidos/ítems/estados/finalización para MESERO. Inicio por rol, prácticas aparte. **437 Jest + 36 Vitest móvil, 145 pruebas backend, 136 web y 67 solicitudes con adaptadores móviles reales sobre PostgreSQL temporal aprobadas.** [Alcance, prueba conjunta y límites](mobile/docs/cliente-mesero-2026-12-06.md). **APK 1.1.0 compilado, firma/configuración verificadas e instalado como actualización en Pixel 8**; recorrido nativo autenticado y despliegue externo no certificados aún. Las actualizaciones siguientes son históricas.

**Actualización móvil, guías 13–15 (2026-12-06):** cámara/galería y adjuntos privados de reserva, pruebas Vitest y APK/AAB configurados. Backend ampliado con V11 y `POST /api/reservas/{id}/foto`; JPEG/PNG de hasta 4 MiB, sólo ADMINISTRADOR/HOST. No cambia estados ni historial de reservas. Ver [entrega móvil](mobile/ENTREGA_FINAL.md) y [matriz QA](mobile/CONTROL_QA.md). **APK generado en Expo e instalado en Pixel 8; firma/configuración, arranque sin Metro y diagnóstico HTTP 200 verificados. Recorrido autenticado pendiente, sin publicación en tiendas.** Sólo se envió a Expo el paquete móvil revisado; [registro y SHA-256](mobile/docs/build-apk-2026-12-06.md). Los conteos siguientes conservan el cierre histórico de cada guía.

Fotos: `FOTOS_DIRECTORIO` configura el directorio privado (predeterminado `archivos-dev/`, ignorado por Git). Reiniciar Spring aplica V11 sin borrar datos. Respaldar PostgreSQL y la carpeta conjuntamente; no usar almacenamiento efímero para despliegue. Lista privada: `GET /api/reservas/{id}/fotos`; contenido privado: `GET /api/reservas/{id}/fotos/{uuid}` con Bearer. El móvil final cliente/mesero sigue pendiente; cerrar el laboratorio no equivale a cerrar todo el MVP.

**Actualización móvil, guía 12 (2026-12-06):** [SQLite y sincronización manual](mobile/docs/guia-12.md): copia de clientes por cuenta/servidor, edición pendiente y PUT con versión. Backend ampliado con Flyway V10 y `/api/clientes/{id}/sincronizar`; contrato online previo compatible. 357 pruebas móviles, 136 backend en H2 y PostgreSQL, 136 web y 71 solicitudes temporales aprobadas; tipos y bundle Android correctos. La matriz distingue evidencia automática de recorrido nativo y sus pendientes. La guía 11 siguiente conserva su cierre histórico.

**Actualización móvil, guía 11 (2026-11-27):** [login y sesión segura](mobile/docs/guia-11.md) con SecureStore, restauración validada por `/auth/me`, expiración y logout con borrado. 305 pruebas móviles, 129 backend, 79 Node + 57 Vitest web y 101 solicitudes API temporales correctas. Tipos/builds correctos. Android: recuperación tras recarga, clientes reales y cierre persistente comprobados. Sin cambios Java/SQL/web ni datos habituales. El alcance final cliente/mesero y las escrituras completas del CRUD en recorrido nativo siguen pendientes.

## Para descargar y probar en grupo

Este repositorio reúne **backend + frontend + app móvil cliente/mesero y sus prácticas**: Spring Boot permanece en la raíz, React está en [`frontend/`](frontend/README.md) y React Native/Expo está en [`mobile/`](mobile/README.md). Empezar por **[INICIO-EQUIPO.md](INICIO-EQUIPO.md)** para instalar dependencias, configurar la base propia e ingresar. La entrega actual no incluye la base de datos ni credenciales locales; el aviso sobre una credencial en el historial antiguo se conserva en la sección de seguridad de esa guía. Descargar el repositorio no publica la aplicación en Internet.

El incremento previo de [guía 10](mobile/docs/guia-10.md) agregó reservas persistidas, filtro por cliente, corrección versionada e historial y cancelación sin borrado. Sigue separado de la práctica en memoria. No sustituye la experiencia móvil final cliente/mesero. Desde V10, Cliente tiene versión y el endpoint de sincronización la exige; el PUT online clásico sigue sin exigirla.

La carpeta `GastroReserva/` contiene documentación inicial del curso, no otro backend. Las rutas personales citadas en evidencias históricas describen dónde se verificó el proyecto; cada compañero debe usar su propia carpeta de descarga.

Backend incremental del proyecto integrador **GastroReserva**. El contrato completo exige Java 21, Spring Boot, PostgreSQL, React + TypeScript, React Native + TypeScript, Docker y GitHub Actions. Los entregables académicos están indexados en [`docs/README.md`](docs/README.md) y el estado de cobertura se mantiene en [`docs/PA-03-status.md`](docs/PA-03-status.md).

El backend principal incluye el recorrido completo hasta pedidos, finalización y feedback. El 2026-10-28 se cierra el **alcance web de administración y recepción**, con supervisión de pedidos; ver [`docs/10-web-admin-cierre.md`](docs/10-web-admin-cierre.md). El 2026-11-27 se agrega la **demo móvil local de clientes/reservas**, sin API, con navegación Expo Router, 61 pruebas y exportación Android. En el Pixel 8 se verificaron listas, fichas, regreso, vacíos, errores y Fast Refresh; ver [`mobile/docs/guia-03.md`](mobile/docs/guia-03.md). **La experiencia móvil final, Docker, GitHub Actions, despliegue e IA siguen pendientes**. Crear/modificar ítems y avanzar estados de pedidos serán funciones de la app del mesero, no de esta pantalla de supervisión. Los contratos compartidos están en [`docs/09-backend-handoff.md`](docs/09-backend-handoff.md).

## Requisitos locales

- JDK 21.
- PostgreSQL accesible (por defecto en `localhost:5432`).
- Una base de datos llamada `gastroreserva`.

En este equipo IntelliJ ya tiene configurado Temurin 21 en `C:\Users\antel\.jdks\temurin-21.0.12`, aunque el `java` global sigue apuntando a Java 8. Para una sesión de PowerShell:

```powershell
$env:JAVA_HOME = 'C:\Users\antel\.jdks\temurin-21.0.12'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
```

Compruebe la versión activa:

```powershell
java -version
.\mvnw.cmd -version
```

## Configuración

La aplicación lee estas variables de entorno:

| Variable | Obligatoria | Valor por defecto |
|---|---:|---|
| `DB_PASSWORD` | Sí | — |
| `DB_URL` | No | `jdbc:postgresql://localhost:5432/gastroreserva` |
| `DB_USERNAME` | No | `postgres` |
| `PORT` | No | Puerto asignado por Render; sin definir usa 8080 o SERVER_PORT |
| `SERVER_PORT` | No | `8080` |
| `JPA_SHOW_SQL` | No | `false` |
| `JWT_SECRET` | Sí | —; mínimo 32 caracteres aleatorios |
| `JWT_EXPIRATION_SECONDS` | No | `3600` |
| `RESTAURANT_TIME_ZONE` | No | `America/La_Paz`; horarios operativos locales |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:5173,http://127.0.0.1:5173`; lista separada por comas |
| `ADMIN_NAME` | No | `Administrador` |
| `ADMIN_EMAIL` | Sólo para crear el primer administrador | Vacío |
| `ADMIN_PASSWORD` | Sólo para crear el primer administrador | Vacío; entre 8 y 72 caracteres |

Use `.env.example` sólo como referencia; Spring Boot no carga archivos `.env` por sí mismo. En PowerShell:

```powershell
$env:DB_PASSWORD = 'su_clave_local'
$env:JWT_SECRET = 'una-clave-aleatoria-de-al-menos-32-caracteres'
$env:ADMIN_EMAIL = 'admin@gastroreserva.local'
$env:ADMIN_PASSWORD = 'una-contraseña-administrativa-segura'
```

No confirme credenciales reales en el repositorio.

`ADMIN_EMAIL` y `ADMIN_PASSWORD` se usan juntos para crear el primer administrador si ese correo todavía no existe. Después del primer arranque correcto puede retirarlos de la configuración; `DB_PASSWORD` y `JWT_SECRET` sí deben permanecer disponibles en cada inicio.

## Base de datos y arranque

Flyway administra el esquema y Hibernate lo valida; la aplicación ya no modifica tablas con `ddl-auto=update`. Las migraciones V1 a V9 crean usuarios, clientes, zonas, mesas, turnos, reservas, carta, mesas abiertas, pedidos, ítems, historiales y feedback. V9 amplía el historial para auditar correcciones de cliente/observaciones de reservas solicitadas. No se reescriben migraciones aplicadas; la actualización V8→V9 conserva reservas y eventos anteriores. Para instalaciones heredadas de Hibernate, una base no vacía sin historial usa baseline en V1; esto presupone que su esquema V1 ya es compatible. No se debe usar baseline para saltar errores de una base desconocida. Respaldar datos importantes antes de actualizar y reiniciar Spring Boot para aplicar las migraciones pendientes.

```powershell
.\mvnw.cmd spring-boot:run
```

Comprobación de salud:

```text
GET http://localhost:8080/api/health
```

## Pruebas

Las pruebas usan una base H2 efímera en modo PostgreSQL y ejecutan la migración desde cero; no requieren la contraseña ni alteran la base local.

```powershell
.\mvnw.cmd test
```

La verificación de entrega es `.\mvnw.cmd verify` con JDK 21. También se incluye una verificación **con PostgreSQL real temporal**, sin Docker y sin modificar el servicio ni la base habitual:

```powershell
.\scripts\verify-postgres.ps1
```

El script permite indicar `-PostgresBin`, `-JavaHome`, `-MavenRepository` y `-Offline`. Crea una instancia aislada sólo en loopback con puerto temporal, ejecuta las pruebas y la apaga en `finally`; conserva los datos/logs de prueba en la ruta temporal que informa. Nunca use el perfil `postgres-test` contra su base real: algunas pruebas limpian sus tablas de prueba.

## API actual

Los controladores usan DTO y servicios; las entidades JPA no forman parte del contrato HTTP.

| Método y ruta | Propósito |
|---|---|
| `GET /api/health` | Comprobar que el backend responde. |
| `POST /api/auth/register` | Registrar una cuenta `CLIENTE` y crear/vincular su perfil de negocio. |
| `POST /api/auth/login` | Autenticar y emitir un JWT Bearer. |
| `GET /api/auth/me` | Recuperar identidad y rol vigentes, sin contraseña. |
| `GET/POST /api/usuarios` | Listar/crear usuarios; sólo administrador. |
| `GET/PUT /api/usuarios/{id}` | Consultar/actualizar usuario; sólo administrador. |
| `PATCH /api/usuarios/{id}/password` | Reemplazar contraseña; sólo administrador. |
| `GET /api/clientes?activo=true&nombre=ana&email=example.com` | Listar y filtrar clientes; administrador o host. |
| `POST /api/clientes` | Crear un cliente; administrador o host. |
| `GET/PUT /api/clientes/{id}` | Consultar o actualizar clientes; administrador o host. |
| `DELETE /api/clientes/{id}` | Baja lógica de cliente; administrador o host. 204 sin body, conserva reservas/historial/cuenta. GET sigue disponible; PUT con activo=true reactiva. |
| `GET/POST/PUT /api/clientes/me` | Consultar, asegurar o actualizar el perfil propio; sólo cliente. |
| `GET /api/zonas?activa=true&nombre=terra` | Listar y filtrar zonas. |
| `GET /api/zonas/{id}` | Consultar una zona. |
| `POST /api/zonas` | Crear una zona activa. |
| `PUT /api/zonas/{id}` | Actualizar una zona. |
| `GET /api/mesas?zonaId=1&activa=true&capacidadMinima=4&estado=DISPONIBLE` | Listar y filtrar mesas. |
| `GET /api/mesas/{id}` | Consultar una mesa. |
| `POST /api/mesas` | Crear una mesa disponible mediante `zonaId`. |
| `PUT /api/mesas/{id}` | Actualizar datos administrativos de una mesa. |
| `GET /api/turnos?activo=true&nombre=almuerzo` | Listar y filtrar turnos; administrador, host o mesero. |
| `GET /api/turnos/{id}` | Consultar un turno. |
| `POST /api/turnos` | Crear un turno; sólo administrador. |
| `PUT /api/turnos/{id}` | Actualizar horario, capacidad y estado; sólo administrador. |
| `GET /api/disponibilidad?fecha=2026-12-20&turnoId=1&cantidadPersonas=4&zonaId=1` | Consultar capacidad de turno y mesas libres; cualquier usuario autenticado. |
| `GET /api/disponibilidad/turnos` y `/zonas` | Opciones activas para el formulario de reservas; cualquier usuario autenticado. |
| `POST /api/reservas` | Crear una reserva para el cliente autenticado. |
| `GET /api/reservas/mias` | Consultar las reservas del cliente autenticado. |
| `PATCH /api/reservas/{id}/cancelar` | Cancelar una reserva propia solicitada o confirmada. |
| `GET /api/reservas?...` | Consultar la agenda con filtros; administrador, host o mesero. |
| `GET /api/reservas/{id}` | Consultar detalle vigente; administrador, host o mesero. Incluye `version`. |
| `POST /api/reservas/operativas` | Registrar una reserva para un cliente; administrador o host. |
| `PUT /api/reservas/{id}/datos-cliente` | Corregir cliente/observaciones sólo en SOLICITADA; administrador o host. Exige cliente activo, motivo y versión vigente; audita antes/después. No reprograma. |
| `PATCH /api/reservas/{id}/estado` | Aplicar una transición de estado válida; administrador, host o mesero. |
| `PATCH /api/reservas/{id}/check-in` | Pasar una reserva confirmada a sentada, conservando o cambiando la mesa; administrador o host. |
| `PATCH /api/reservas/{id}/mesa` | Reasignar una reserva confirmada o sentada con motivo y trazabilidad; administrador o host. |
| `GET /api/reservas/{id}/historial` | Consultar quién realizó cada cambio de estado y cuándo. |
| `GET /api/carta?nombre=hamburguesa` | Consultar sólo productos disponibles; cualquier rol autenticado. |
| `GET /api/carta/{id}` | Consultar un producto disponible; `404` si no existe o no está disponible. |
| `GET /api/productos-menu?disponible=false&nombre=hamburguesa` | Catálogo administrativo, incluidos los no disponibles; sólo administrador. |
| `GET /api/productos-menu/{id}` | Consultar un producto del catálogo; sólo administrador. |
| `POST /api/productos-menu` | Crear un producto disponible; sólo administrador. |
| `PUT /api/productos-menu/{id}` | Actualizar nombre, descripción, precio y disponibilidad; sólo administrador. |
| `GET/POST /api/mesas-abiertas` | Consultar/abrir atención sin reserva; administrador, host o mesero. |
| `GET /api/mesas-abiertas/{id}` | Consultar una atención presencial. |
| `PATCH /api/mesas-abiertas/{id}/finalizar` | Cerrar atención y liberar mesa si no tiene pedido pendiente. |
| `GET /api/pedidos`, `/mios`, `/{id}`, `/{id}/historial` | Consultar pedidos y auditoría; administrador, host o mesero. |
| `POST /api/pedidos` | Crear pedido para reserva sentada o mesa abierta; administrador o mesero. |
| `POST /api/pedidos/{id}/items` | Agregar producto, cantidad y precio histórico. |
| `PUT/DELETE /api/pedidos/{id}/items/{itemId}` | Cambiar cantidad/retirar ítem mientras está abierto. |
| `PATCH /api/pedidos/{id}/estado` | Transición permitida; administrador o mesero responsable. |
| `PATCH /api/pedidos/{id}/responsable` | Asignar a un mesero activo; sólo administrador. |
| `POST /api/feedback` | Valoración única de reserva propia finalizada; cliente. |
| `GET /api/feedback/mios` | Opiniones propias; cliente. |
| `GET /api/feedback` | Filtros por puntuación y fecha de comentario; administrador. |
| `GET /api/feedback/{id}` | Administrador o autor; otro cliente recibe 404. |
| `GET /api/reportes/ocupacion-actual` | Mesas activas/ocupadas y porcentaje; administrador o host. |
| `GET /api/reportes/reservas?desde=2030-01-01&hasta=2030-01-31` | Reservas por fecha/turno/estado y tasa de no-show; administrador o host. |
| `GET /api/notificaciones?despuesDeId=0&limite=50` | Consultar cambios de reservas propias por cursor; cliente. No es push. |

Los cuerpos inválidos producen `400`, los recursos inexistentes `404`, los nombres/correos/números duplicados `409` y las reglas de negocio incumplidas `422`. El formato uniforme incluye `code`, `message`, `path` y, cuando corresponde, `fieldErrors`.

```json
{
  "code": "VALIDATION_ERROR",
  "message": "La solicitud contiene datos inválidos",
  "path": "/api/mesas",
  "fieldErrors": {
    "capacidad": "La capacidad debe ser mayor que cero"
  }
}
```

Los ejemplos están en `auth.http`, `usuarios.http`, `clientes.http`, `zonas.http`, `mesas.http`, `turnos.http`, `reservas.http`, [`carta.http`](carta.http), [`recorrido-backend.http`](recorrido-backend.http) y [`mesas-abiertas.http`](mesas-abiertas.http). Los dos últimos contienen los pasos de cierre; guardan ids automáticamente y no incluyen contraseñas reales.

### Carta básica (RF-10, HU-08 y HU-16)

La carta es un catálogo, no un pedido ni un pago. Un producto tiene `nombre` (obligatorio, hasta 120 caracteres), `descripcion` opcional (hasta 500), `precio` decimal positivo (hasta 10 enteros y 2 decimales) y `disponible`. Al crearlo queda disponible. Al actualizarlo mediante PUT se deben enviar nombre, precio y disponibilidad; omitir la descripción la deja vacía. No se redondean precios inválidos: se rechazan con `400`.

Sólo el administrador accede al catálogo completo `/api/productos-menu`. Cliente, mesero y host consultan `/api/carta`, que siempre aplica disponibilidad, incluso si se envía `disponible=false`. Los filtros sin coincidencias devuelven `200` con `[]`. Los nombres repetidos se rechazan con `409`, ignorando mayúsculas y espacios exteriores, incluso si el producto existente no está disponible. Una clave normalizada única en base de datos también protege frente a altas concurrentes; no se expone en el DTO.

No hay eliminación física de productos: para retirar uno se actualiza `disponible` a `false`. Los ítems de pedido copian nombre y precio al agregarse; modificar después el catálogo no altera el consumo registrado (RN-05). RN-04 a RN-06 se implementan en `PedidoService` y V7.

Para probar: reinicie el backend, ejecute los logins de administrador y cliente, y siga [`carta.http`](carta.http) en orden. La primera solicitud guarda automáticamente el id del producto. Los ejemplos modifican su base local sólo cuando usted los ejecuta.

Las reservas nacen en `SOLICITADA` y sólo aceptan las transiciones definidas por RN-03. El paso `CONFIRMADA → SENTADA` se realiza exclusivamente mediante check-in, que vuelve a bloquear la reserva y las mesas involucradas, valida actividad, capacidad y solapamiento, y marca la mesa como `OCUPADA`. Al finalizar la visita queda `DISPONIBLE`. Cada reasignación registra mesa anterior/nueva, motivo, actor y fecha. Los estados que ocupan capacidad del turno son `SOLICITADA`, `CONFIRMADA` y `SENTADA`; al cancelar, finalizar o marcar `NO_SHOW`, esa capacidad vuelve a quedar libre.

## Autenticación y permisos

Las contraseñas se almacenan con BCrypt y nunca se devuelven en la API. Los tokens JWT usan HS256, duran una hora por defecto y cada petición vuelve a comprobar en PostgreSQL el estado y rol vigentes del usuario.

| Operación | ADMINISTRADOR | HOST | MESERO | CLIENTE / anónimo |
|---|---:|---:|---:|---:|
| Salud, login y registro de cliente | Sí | Sí | Sí | Sí |
| Consultar zonas y mesas | Sí | Sí | Sí | No |
| Crear o actualizar zonas/mesas | Sí | No | No | No |
| Administrar usuarios | Sí | No | No | No |
| Consultar y administrar clientes | Sí | Sí | No | Sólo su propio perfil |
| Consultar turnos | Sí | Sí | Sí | No |
| Crear o actualizar turnos | Sí | No | No | No |
| Consultar disponibilidad | Sí | Sí | Sí | Sí, autenticado |
| Consultar agenda de reservas | Sí | Sí | Sí | Sólo sus reservas |
| Crear reserva | Para un cliente | Para un cliente | No | Para sí mismo |
| Corregir cliente/observaciones en SOLICITADA | Sí, con motivo y versión | Sí, con motivo y versión | No | No |
| Cambiar estado de reserva | Sí | Sí | Sí | Sólo cancelar la propia |
| Check-in y reasignar mesa | Sí | Sí | No | No |
| Consultar carta disponible | Sí | Sí | Sí | Sí, autenticado |
| Gestionar catálogo completo de productos | Sí | No | No | No |
| Consultar pedidos/historial | Sí | Sí | Sí | No |
| Crear pedidos | Sí | No | Sí | No |
| Modificar ítems/estados de pedido | Sí | No | Sólo responsable | No |
| Asignar responsable de pedido | Sí | No | No | No |
| Abrir/cerrar atención sin reserva | Sí | Sí | Sí | No |
| Crear feedback | No | No | No | Sólo reserva propia finalizada |
| Consultar feedback | Todos | No | No | Sólo propio |
| Consultar reportes | Sí | Sí | No | No |
| Consultar notificaciones propias | No | No | No | Sí, autenticado |

Para probar desde IntelliJ:

1. Copie `http-client.private.env.json.example` a `http-client.private.env.json`, complete allí sus credenciales locales y elija **Run with: local** en IntelliJ. Ese archivo privado está ignorado por Git. Ejecute el login de `auth.http`; su script guarda `auth_token` como variable global del cliente HTTP.
2. Ejecute solicitudes de `usuarios.http`, `clientes.http`, `zonas.http`, `mesas.http`, `turnos.http` o `reservas.http`, que envían `Authorization: Bearer {{auth_token}}`.
3. Para probar el autoservicio, registre el cliente con `auth.http` y ejecute primero el login de `clientes.http`; éste guarda `client_token` para las rutas `/api/clientes/me`.

Una respuesta `401` significa que falta un token válido. Una respuesta `403` significa que el usuario sí está autenticado, pero su rol no permite la operación.
