# Backend en Render: preparacion local

Estado al 2026-12-08: archivos preparados; no implica imagen Docker construida,
push a GitHub ni servicio desplegado. No se cambia la base local ni la APK.

## Archivos y alcance

- `Dockerfile`: compila con JDK 21 y Maven Wrapper; ejecuta solamente el JAR con
  JRE 21, usuario sin privilegios y heap limitado al 60 % de la memoria disponible.
- `.dockerignore`: permite solamente las fuentes Java, YAML principal,
  migraciones y archivos de compilacion necesarios. Si se agregan otros recursos
  publicables, revisar esta lista. No se envian `.git`, entornos privados,
  fotos, frontend, mobile, APK, bases, pruebas ni compilados locales.
- `PORT` permite usar el puerto asignado por Render. Sin variables se conserva
  8080. `SERVER_PORT` sigue disponible para instalaciones existentes y tiene la
  precedencia explicita de Spring; **no definir SERVER_PORT en Render**.
- Avance parcial de BT-03/RNF-11; soporte de RNF-01/03/07/08. RF-01 a RF-20,
  RN-01 a RN-08, permisos, contratos y migraciones V1-V11 no cambian. No incluye
  Docker Compose ni GitHub Actions ni completa sus criterios de aceptacion.

## Configuracion manual pendiente

Primero subir los cambios revisados a GitHub, con autorizacion del usuario.
En el Web Service:

| Campo | Valor |
|---|---|
| Language | Docker |
| Branch | main |
| Root Directory | Vacio (raiz del repositorio, no src) |
| Dockerfile Path | ./Dockerfile |
| Docker Build Context | . (si aparece) |
| Docker Command | Vacio; usa el comando del Dockerfile |
| Region | La misma de PostgreSQL; en esta preparacion Ohio |
| Compute | Free, segun lo elegido por el usuario |
| Health Check Path | /api/health |

Configurar en **Environment**, nunca en el Dockerfile ni en el chat:

| Variable | Valor que debe ingresar el propietario |
|---|---|
| DB_URL | `jdbc:postgresql://HOST_INTERNO:5432/NOMBRE_BASE` con los datos reales de Render |
| DB_USERNAME | Usuario de la nueva base Render |
| DB_PASSWORD | Contrasena de esa base |
| JWT_SECRET | Secreto nuevo aleatorio de al menos 32 caracteres |
| ADMIN_EMAIL | Correo elegido para el administrador inicial de esta nueva base |
| ADMIN_PASSWORD | Contrasena nueva, no reutilizada; entre 8 y 72 caracteres |
| CORS_ALLOWED_ORIGINS | Origen exacto de la web administrativa; mientras sea local, se conservan los defaults de localhost:5173 |

No pegar una URL `postgresql://usuario:clave@host/...` directamente en DB_URL:
el controlador Java espera formato **jdbc:postgresql://** y las credenciales
van por separado. Usar el host interno solo entre servicios de la misma region.
No configurar DB_URL con localhost ni con la IP Wi-Fi de la PC.

Render proporciona PORT; no se necesita copiar contrasenas ni JWT al build.
Tras el primer arranque y login correctos, retirar ADMIN_EMAIL/ADMIN_PASSWORD
del servicio; DB_PASSWORD/JWT_SECRET deben permanecer para siguientes reinicios.
Las variables del bootstrap crean el administrador si no existe: cambiarlas
despues **no actualiza** una contrasena ya guardada.

## Antes de desplegar y verificar

Verificacion local de esta preparacion: Java 21 / Maven verify, **150 pruebas H2
aprobadas**, incluidas cinco nuevas de configuracion de puerto; JAR generado.
No se ejecuto Docker, PostgreSQL real, frontend ni movil en esta verificacion.

1. Cambiar cualquier clave reutilizada que aparezca en el historial antiguo del
   repositorio. Esta preparacion no rota claves ni borra el historial.
2. Ejecutar `mvnw.cmd verify` con Java 21 (pruebas H2 aisladas). Docker compila
   con `-DskipTests`; el empaquetado remoto no reemplaza esta verificacion.
3. Cuando haya Docker disponible, ejecutar desde la raiz
   `docker build -t gastroreserva-api .`. Aqui no se instala Docker ni se afirma
   haber construido o iniciado ese contenedor.
4. Desplegar solo despues de configurar las variables. Revisar logs de Flyway,
   arranque y `GET https://DOMINIO_DEL_SERVICIO/api/health`. El endpoint de salud
   no comprueba continuamente PostgreSQL: comprobar tambien login y un listado
   autenticado. Probar datos ficticios con autorizacion.
5. Las migraciones crearan el esquema en la base nueva. Los datos de la PC no se
   transfieren; configurar salon/mesas/turnos y cuentas desde la web conectada
   a esa API. No enviar contrasenas ni URLs con credenciales en capturas.

## Limites importantes

- El disco del servicio Free es efimero: `/app/fotos` no conserva adjuntos entre
  reemplazos/reinicios. No usar fotos importantes alli. Almacenamiento duradero
  para fotos sigue pendiente; no se contrata un disco ni servicio de pago.
- La APK Wi-Fi publicada sigue apuntando a `192.168.0.143`. Hace falta un nuevo
  build con la URL HTTPS publica; este cambio no actualiza una APK instalada.
- El frontend tampoco cambia de API automaticamente: configurar su URL publica
  y el origen permitido por CORS cuando se prepare su despliegue.
- El plan gratuito tiene suspension por inactividad y limites; su arranque en
  frio puede superar el timeout de la app. La base gratuita expira a los 30 dias
  segun la documentacion consultada: no usarla como almacenamiento permanente.
- Build, primer arranque, conectividad PostgreSQL y consumo desde otra red siguen
  pendientes; no se declara el proyecto desplegado ni listo para produccion.

Referencias consultadas: [Docker en Render](https://render.com/docs/docker),
[puertos de servicios web](https://render.com/docs/web-services#port-binding),
[limites gratuitos](https://render.com/docs/free).
