# GastroReserva — probar en la computadora de cada compañero

## Entrega actual: 2026-12-06

- [Código de backend, web y móvil](https://github.com/andresantelo1/GastroReserva), rama `main`. Descargar ZIP o clonar; conservar los cambios propios antes de actualizar.
- [Descargar APK Wi-Fi 1.1.1](https://github.com/andresantelo1/GastroReserva/releases/download/v1.1.1-wifi/GastroReserva-WiFi-1.1.1.apk), separado del ZIP. [Release y SHA-256](https://github.com/andresantelo1/GastroReserva/releases/tag/v1.1.1-wifi).
- Esta APK se conecta a **192.168.0.143:8080**, la PC del autor, desde el **mismo router**. No funcionará desde otra casa sólo por instalarla. Para usar el backend propio, configurar la URL móvil y generar el APK propio según [Wi-Fi local](mobile/docs/wifi-local.md); durante desarrollo también se puede usar Expo Go con la URL propia.
- Backend: abrir la raíz en IntelliJ. Web actualizada: abrir **`frontend/` de este repositorio en WebStorm**. Móvil: `mobile/`. No usar la carpeta personal antigua `WebstormProjects/gastroreserva1`.
- Pruebas repetidas: 145 backend, 136 web y 498 móvil, todas correctas. El usuario confirmó solicitud de reserva desde su teléfono; no equivale a certificar todas las pantallas y errores físicos.

**Celular Android real en la red del autor:** ver [GastroReserva Wi-Fi y descarga del APK](mobile/docs/wifi-local.md). El usuario confirmó que su celular alcanza `http://192.168.0.143:8080/api/health`; el APK LAN 1.1.1 apunta a esa PC, está generado y verificado. Mantener backend, base y PC encendidos, celular en Wi-Fi del mismo router. No usar cuentas ni contraseñas sensibles: es HTTP de demostración. Esta dirección no es un servidor público ni sirve automáticamente en la casa de otro compañero; en otro equipo/red hay que ajustar la URL y recompilar el perfil `preview-lan`.

**Móvil actual, 2026-12-06:** ver [cliente/mesero y recorrido completo](mobile/docs/cliente-mesero-2026-12-06.md) y [mobile/README.md](mobile/README.md). Instalar desde `mobile/` con `npm ci`; no copiar `node_modules` de otro equipo. `npm start` abre Expo/Metro, Android Studio aporta el emulador. Desde el inicio, crear una cuenta de cliente y luego iniciar sesión: permite reservar, consultar carta, perfil, opiniones y avisos. Para atención usar una cuenta MESERO creada por administrador desde la web. Las prácticas anteriores están separadas en Prácticas del equipo.

Backend actualizado a V11. Las fotos de las prácticas requieren ADMINISTRADOR/HOST; configurar `FOTOS_DIRECTORIO` si no se desea la carpeta privada `archivos-dev/`. No enviar contraseñas ni fotos reales al grupo. El APK anterior 1.1.0 era para el emulador Pixel 8 y usaba `10.0.2.2:8080`; la descarga actual 1.1.1 es para teléfono en la red local indicada arriba. Para uso remoto se necesita un servidor HTTPS.

## 1. Descargar

En GitHub, abrir [andresantelo1/GastroReserva](https://github.com/andresantelo1/GastroReserva), elegir la rama `main` y **Code → Download ZIP**. Extraer el ZIP antes de abrirlo. Si ya usan Git:

```powershell
git clone https://github.com/andresantelo1/GastroReserva.git
cd GastroReserva
```

Backend en la raíz (`pom.xml`, `src/`, `mvnw.cmd`); frontend en `frontend/` (`package.json`, `src/`); app móvil en `mobile/`. `GastroReserva/` es documentación histórica, no la carpeta que se ejecuta.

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

No crear tablas manualmente ni importar una base ajena. Al arrancar, Flyway aplica V1–V11 y Hibernate valida el esquema. Si ya tienen una base con datos, hacer respaldo antes de actualizar; no borrar ni forzar migraciones para ocultar errores.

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
5. **Supervisar pedidos:** consultar consumo, precios históricos e historial; el administrador puede asignar mesero. Esta web no crea ítems ni avanza estados del pedido: esas acciones están en la app móvil con una cuenta MESERO.
6. **Inicio / Reportes / Opiniones:** consultar resumen, ocupación y reservas por fechas; el administrador puede consultar opiniones. En una base nueva algunos listados estarán vacíos hasta registrar datos de prueba. El CLIENTE crea su opinión desde la app, sólo para una reserva propia finalizada.
7. Cancelar una reserva es terminal; dar de baja un cliente es lógico y permite reactivarlo. Usar datos ficticios para estudiar: **Guardar escribe en tu base real local**, no en una simulación. El backend valida capacidad, solapamiento, permisos y estado.

Para los archivos HTTP, copiar `http-client.private.env.json.example` como `http-client.private.env.json`, completar credenciales propias y seleccionar **Run with: local**. Ejecutar primero el login de `auth.http`. Para probar como cliente, registrar con `auth.http` y luego iniciar sesión con `clientes.http`. El archivo privado y `*.local.http` no se suben a Git.

Guías y 50 respuestas: [frontend/docs/guia-10.md](frontend/docs/guia-10.md). Alcance web: [docs/10-web-admin-cierre.md](docs/10-web-admin-cierre.md). Experiencia cliente/mesero: [mobile/README.md](mobile/README.md). Estado y límites: [docs/PA-03-status.md](docs/PA-03-status.md). Docker, CI, despliegue e IA siguen aplazados.

## 6. Verificación

Móvil desde `mobile/`: ejecutar `npm ci` y `npm run check` para verificar; `npm start` para desarrollo con Expo Go compatible con SDK 57. Copiar `.env.example` como `.env` y configurar `EXPO_PUBLIC_API_URL`: `http://10.0.2.2:8080/api` para emulador Android o la IP privada de la PC para teléfono real. Nunca introducir una contraseña en variables públicas. Ver [guía 12](mobile/docs/guia-12.md) para las prácticas SQLite: requieren ADMINISTRADOR/HOST y sólo descargan/modifican clientes existentes. El backend actual incluye también V11 para fotos.

Verificación de esta etapa: 357 tests móviles, 136 backend H2 y 136 PostgreSQL, 136 web, 71 peticiones temporales y tipos/builds correctos. Los conteos siguientes describen una entrega anterior.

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
