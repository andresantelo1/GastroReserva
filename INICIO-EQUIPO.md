# GastroReserva — probar en la computadora de cada compañero

## 1. Descargar

En GitHub, abrir [andresantelo1/GastroReserva](https://github.com/andresantelo1/GastroReserva), elegir la rama `main` y **Code → Download ZIP**. Extraer el ZIP antes de abrirlo. Si ya usan Git:

```powershell
git clone https://github.com/andresantelo1/GastroReserva.git
cd GastroReserva
```

Backend en la raíz (`pom.xml`, `src/`, `mvnw.cmd`); frontend en `frontend/` (`package.json`, `src/`). `GastroReserva/` es documentación histórica, no la carpeta que se ejecuta.

**Entrega web administrativa actualizada: 2026-11-04.** Si ya clonaste el repositorio, guardá tus cambios antes de ejecutar `git pull --ff-only` desde su raíz. Si Git informa un conflicto o ramas divergentes, consultá al grupo: no borres cambios ni uses `--force`. Después ejecutá nuevamente `npm.cmd ci` dentro de `frontend/`. Si descargaste un ZIP anterior, descargá la versión nueva en otra carpeta para conservar tu trabajo local.

## 2. Preparar los programas

- JDK **21** para Spring Boot. Seleccionarlo en IntelliJ y comprobar `java -version` si se usa terminal.
- PostgreSQL en ejecución; se verificó con PostgreSQL 17.
- Node.js/npm para React; se verificó con Node **26.10.0**, incluido el runner TypeScript de las pruebas Node. No se garantiza ese runner en versiones anteriores.
- IntelliJ y WebStorm son opcionales: también se puede usar terminal y otro editor.

No se necesitan Docker ni Maven global para este arranque: el proyecto incluye Maven Wrapper. El primer arranque requiere Internet para descargar dependencias.

## 3. Base propia y backend

En PostgreSQL/DataGrip crear una **base vacía** llamada `gastroreserva` en tu instancia local. Si aún no existe, ejecutar como un usuario que pueda crear bases:

```sql
CREATE DATABASE gastroreserva;
```

No crear tablas manualmente ni importar una base ajena. Al arrancar, Flyway aplica V1–V9 y Hibernate valida el esquema. Si ya tienen una base con datos, hacer respaldo antes de actualizar; no borrar ni forzar migraciones para ocultar errores.

Abrir la raíz en IntelliJ y configurar las variables del proceso Spring Boot en **Run → Edit Configurations → Environment variables**:

| Variable | Qué poner |
|---|---|
| DB_URL | `jdbc:postgresql://localhost:5432/gastroreserva` (ajustar si tu puerto/base es otro). |
| DB_USERNAME | Tu usuario PostgreSQL local. |
| DB_PASSWORD | La contraseña de ese usuario PostgreSQL. |
| JWT_SECRET | Un secreto aleatorio propio de al menos 32 caracteres; no compartir ni subir. |
| ADMIN_EMAIL | El correo del administrador de prueba que quieras crear. |
| ADMIN_PASSWORD | Una contraseña propia, entre 8 y 72 caracteres. |
| ADMIN_NAME | Nombre visible, por ejemplo Administrador. |

`.env.example` sólo explica las variables: **Spring Boot no lo carga automáticamente**. No dejar vacíos los secretos obligatorios. El administrador se crea si ese correo no existe; cambiar las variables después no cambia la contraseña de una cuenta existente.

Ejecutar `GastroreservaBackend1Application`. Alternativamente, con JDK 21 y las variables ya definidas en esa terminal:

```powershell
.\mvnw.cmd spring-boot:run
```

Dejarlo funcionando. Abrir http://localhost:8080/api/health: debe responder que la API funciona.

## 4. Frontend

Abrir **la carpeta frontend** en WebStorm, o una segunda terminal desde la raíz:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Abrir la dirección de Vite, normalmente http://localhost:5173. La URL de API pública está configurada en `.env.development` como `http://localhost:8080/api`. Si se cambia, reiniciar Vite.

Ingresar con **ADMIN_EMAIL/ADMIN_PASSWORD de GastroReserva**, no con las credenciales de PostgreSQL. La sesión se mantiene en memoria; recargar exige iniciar sesión otra vez.

Si Vite cambia a otro puerto porque 5173 está ocupado, liberar tu proceso anterior o configurar ese origen exacto en `CORS_ALLOWED_ORIGINS` del backend y reiniciar Spring. Los orígenes iniciales permitidos son localhost y 127.0.0.1 en 5173. No abrir CORS a cualquier origen.

## 5. Qué probar y cómo preparar datos

La base de cada compañero empieza vacía, salvo su administrador. **No se copiaron la base, cuentas, reservas ni contraseñas del autor.** Las tablas iguales vienen de Flyway; los registros se crean en cada equipo.

1. Como ADMINISTRADOR, preparar **Zonas → Mesas → Turnos** desde el menú web. Crear una zona, una mesa con capacidad suficiente y un turno activos. Los archivos HTTP siguen disponibles como alternativa, pero ya no son necesarios para crear estos catálogos.
2. **Clientes:** crear y editar un perfil. Crear un perfil no crea una cuenta de acceso. **Usuarios** administra cuentas y roles; **Carta y productos** administra el menú del restaurante.
3. **Reservas → Nueva reserva:** elegir cliente, fecha futura, turno y personas; luego seleccionar una mesa de la disponibilidad real. Consultar detalle/historial, filtrar o corregir cliente/observaciones de una SOLICITADA con motivo.
4. **Recepción:** confirmar, registrar llegada, reasignar mesa o finalizar según el estado de la reserva. **Mesas abiertas** permite atender sin reserva. No se puede cerrar una visita con un pedido pendiente.
5. **Supervisar pedidos:** consultar consumo, precios históricos e historial; el administrador puede asignar mesero. Esta web no crea ítems ni avanza estados del pedido: esas acciones se prueban con la API mientras se desarrolla la app móvil.
6. **Inicio / Reportes / Opiniones:** consultar resumen, ocupación y reservas por fechas; el administrador puede consultar opiniones. En una base nueva algunos listados estarán vacíos hasta registrar datos de prueba. La creación de opiniones corresponde al cliente por API, con una reserva propia finalizada.
7. Cancelar una reserva es terminal; dar de baja un cliente es lógico y permite reactivarlo. Usar datos ficticios para estudiar: **Guardar escribe en tu base real local**, no en una simulación. El backend valida capacidad, solapamiento, permisos y estado.

Para los archivos HTTP, copiar `http-client.private.env.json.example` como `http-client.private.env.json`, completar credenciales propias y seleccionar **Run with: local**. Ejecutar primero el login de `auth.http`. Para probar como cliente, registrar con `auth.http` y luego iniciar sesión con `clientes.http`. El archivo privado y `*.local.http` no se suben a Git.

Guías y 50 respuestas: [frontend/docs/guia-10.md](frontend/docs/guia-10.md). Alcance web y evidencias: [docs/10-web-admin-cierre.md](docs/10-web-admin-cierre.md). Estado real: [docs/PA-03-status.md](docs/PA-03-status.md). Esta entrega cubre la web administrativa y recepción; la experiencia móvil de cliente/mesero, Docker, CI, despliegue e IA siguen pendientes.

## 6. Verificación

Backend desde la raíz con JDK 21:

```powershell
.\mvnw.cmd verify
```

Frontend desde `frontend/`:

```powershell
npm.cmd run check
```

Verificación frontend repetida el 2026-11-04: **136 pruebas (79 Node + 57 Vitest)** aprobadas, lint y build correctos. Si hace falta limitar trabajadores: `npm.cmd run test:run -- --maxWorkers=1`. La evidencia backend del cierre anterior es de 129 pruebas H2 y un recorrido HTTP sobre PostgreSQL temporal; no se repitió el backend en esta entrega, que no cambia Java/SQL. Las pruebas automáticas no usan la base habitual. `npm run build` sólo genera `dist`; para ver código mientras trabajan se usa `npm run dev`.

## 7. Trabajo en equipo y seguridad

- No subir `node_modules`, `dist`, `target`, `.idea`, archivos privados ni credenciales. Las dependencias se reconstruyen con `npm ci` y Maven Wrapper.
- Quien use ZIP puede descargarlo otra vez para recibir cambios; quien use Git puede actualizar con `git pull` cuando no tenga cambios locales sin guardar. No usar force push ni borrar el trabajo de otro compañero.
- GitHub comparte el **código**, no hospeda automáticamente Spring Boot/PostgreSQL ni sincroniza las bases de las computadoras.
- La carpeta **`frontend/` del repositorio es la versión vigente para todo el grupo**. La copia antigua personal de WebStorm no se sincroniza automáticamente y no contiene necesariamente los últimos módulos; abrir y trabajar sobre `frontend/`.
- Se retiraron credenciales de los ejemplos compartidos, pero una contraseña administrativa estaba en el historial anterior. Si sigue vigente, su titular debe cambiarla desde el procedimiento autorizado de la aplicación. No se reescribió el historial ni se cambiaron contraseñas automáticamente.
