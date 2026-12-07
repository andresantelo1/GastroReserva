# GastroReserva Mobile — entrega del laboratorio

**Actualización 2026-12-06:** el inicio y las funciones CLIENTE/MESERO se completaron después del laboratorio. Ver [entrega funcional 1.1.0, pruebas y recorrido](docs/cliente-mesero-2026-12-06.md). Su APK ya se compiló, verificó e instaló como actualización en Pixel 8; falta el recorrido autenticado completo. La instalación y observaciones citadas abajo corresponden al APK anterior 1.0.0. Para la demostración actual, seguir primero el recorrido de cliente → recepción web → mesero → opinión. El laboratorio sigue accesible desde Prácticas del equipo.

## Identificación

- Estudiante/equipo: completar con los nombres del grupo.
- Proyecto: GastroReserva. Relación **Cliente 1:N Reserva** (`clientes.id → reservas.cliente_id`).
- Repositorio: andresantelo1/GastroReserva. Commit de entrega: **pendiente de revisar y publicar**; estos cambios aún son locales.
- Tecnologías verificadas: Node 26.10.0, Expo 57, React Native 0.86.3, React 19.2.3, TypeScript 6.0.3; Spring Boot/Java 21 y PostgreSQL 17.
- Expo: vinculado a `@aantelos-team/andres-antelo` (ID `4b257628-e304-4937-af76-bd3969cb5f26`). **APK de prueba generado e instalado en Pixel 8**, descargado en `output/apk/GastroReserva-emulador-5e617830.apk` desde la raíz; firma y configuración verificadas. Arranque con Metro apagado y diagnóstico HTTP 200 comprobados; recorrido autenticado pendiente. [Build, alcance y SHA-256](docs/build-apk-2026-12-06.md); pasos en [guía 15](docs/guia-15.md).
- Backend local: `http://10.0.2.2:8080/api` desde Android Emulator. Backend externo HTTPS: pendiente.
- Evidencia detallada: [CONTROL_QA](CONTROL_QA.md), [guía 13](docs/guia-13.md), [guía 14](docs/guia-14.md).

## Recorrido de defensa, 5–8 minutos

1. Inicio/local: abrir Clientes, detalle de cliente y sus reservas. Explicar que estos ejemplos viven en memoria y se reinician.
2. Datos reales: ingresar con cuenta ADMINISTRADOR/HOST. No mostrar contraseña ni token en pantalla.
3. Abrir un cliente y sus reservas; mostrar IDs/FK. Las escrituras reales pasan por Spring y PostgreSQL.
4. Explicar un error: capacidad/solapamiento → 422; campo inválido → 400; sin sesión → 401; rol no autorizado → 403; ID ausente → 404; versión antigua → 409. No inventar el 409 para todas las reglas.
5. SQLite: descargar clientes, leer copia y explicar pendiente vs sincronizado. Si se edita, usar un cliente ficticio y confirmar antes de sincronizar. No hay reservas offline ni alta offline.
6. Cámara y fotos: elegir reserva, Galería, vista LOCAL, envío explícito y consulta de adjuntos. Sin foto o sin permiso no se cae. Un archivo está confirmado sólo cuando el servidor lo devuelve.
7. Abrir `tests/validaciones.test.ts`, ejecutar `npm run test:domain`, explicar un caso válido y uno inválido. Mostrar que 20 tests de dominio y los de configuración no sustituyen el emulador.
8. Abrir `eas.json`: APK frente a AAB. Mostrar el build de Expo terminado y abrir el APK instalado desde su propio ícono, sin Metro. Se comprobó inicio y diagnóstico HTTP 200; el recorrido autenticado completo todavía está pendiente. Las pruebas nativas anteriores fueron en Expo Go y no sustituyen repetirlas en el APK.

## Explicación en palabras simples

**Pantalla → API → reglas → base:** tocás un botón, React recoge los datos y los envía. Spring comprueba quién sos y si la operación está permitida. JPA guarda en PostgreSQL. El servidor responde y la pantalla muestra el resultado. Una pantalla verde no sustituye comprobar que la base lo guardó.

**Dónde vive cada cosa:** memoria para la demo y el formulario; SecureStore para token; SQLite para copia de clientes/pendientes por cuenta; PostgreSQL para datos definitivos y versiones; carpeta privada del servidor para las fotos, relacionadas mediante FK. Borrar la app no borra PostgreSQL, pero puede eliminar su copia y sesión locales.

**No confundir alcance:** este documento describe la entrega académica anterior. El autoservicio CLIENTE y la experiencia MESERO ya están implementados y probados automáticamente/en API en la versión 1.1.0; queda observar su recorrido autenticado completo en el APK. La administración principal está en la web. Docker, CI, despliegue e IA no se completan por preparar un APK.
