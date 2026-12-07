# Guía móvil 04 — Formulario de reserva y validación

Verificación: 2026-11-27. Continuación del mismo proyecto Expo 57, sin reinstalar ni actualizar dependencias. Adaptación del material `GUIA_04_PARKFLOW360_REHECHA.pdf` a **Cliente (1) → Reserva (N)**.

## Qué hace y qué no hace

Inicio → Explorar reservas → **Formulario nueva reserva** abre `/reservas/nuevo`.
El formulario permite elegir cliente activo, turno y mesa de ejemplo; escribir fecha, personas y observaciones. Al pulsar **Revisar datos** muestra errores o **Formulario correcto (sin guardar)**. No inserta en los arreglos, no hace HTTP y no modifica PostgreSQL. Al volver siguen las cinco reservas.

Esta es una práctica académica, no el autoservicio final: elegir otro cliente corresponde al contrato operativo de ADMINISTRADOR/HOST. Cuando integremos la app de CLIENTE, el backend obtendrá su identidad de la sesión y no se enviará un cliente arbitrario. No se agregaron login, CRUD, edición, borrado ni servicios anticipados.

## Continuidad y respaldo

Copia completa anterior a la edición, incluidas las dependencias, en:
`C:/Users/antel/Documents/Respaldos/GastroReserva_AntesGuia04_2026-11-27/mobile`.

Las configuraciones y lockfile permanecen iguales. La navegación previa, cuatro clientes, cinco reservas y los seis estados se conservan. Antes de la próxima guía, respaldar esta nueva etapa. No subir copias locales/dependencias ni secretos a GitHub.

## Archivos y adaptación del contrato

| Archivo dentro de mobile/ | Responsabilidad |
|---|---|
| `src/domain/validaciones.ts` | Tipos de formulario, validación pura y normalización; validación de Cliente preparada para la siguiente etapa |
| `src/components/ReservaForm.tsx` | Campos controlados, opciones, errores y callback `alGuardar` |
| `src/app/reservas/nuevo.tsx` | Pantalla nueva; decide mostrar Alert, no guardar |
| `src/app/reservas/index.tsx` | Conserva listado y añade acceso al formulario |
| `src/app/_layout.tsx` | Registra la ruta nueva en el Stack existente |
| `src/data/reservaFormOptions.ts` | Mesas/turnos ficticios, separados del historial de reservas |
| `src/app/index.tsx` | Actualiza únicamente el rótulo de la etapa |

Los cinco archivos centrales del material se adaptan a reservas; el catálogo adicional evita incrustar opciones dentro del componente. No hay placa, marca ni modelo inventados.

- Padre: `Cliente`, PK `id`. DTO administrativo: nombre, email, teléfono; al actualizar, activo. Rutas futuras `/api/clientes` y `/api/clientes/{id}`.
- Hija: `Reserva`, PK `id`, FK `clienteId`. El formulario reproduce los campos de `ReservaOperativaCreateRequest`: `clienteId`, `fecha`, `turnoId`, `mesaId`, `cantidadPersonas`, `observaciones`. Ruta futura `POST /api/reservas/operativas`, sólo ADMINISTRADOR/HOST.
- Autoservicio futuro: `POST /api/reservas`, con `ReservaCreateRequest`, sin `clienteId`. No intercambiar ambos contratos.
- Mesa 1 tiene ID ficticio **11** y Almuerzo ID **21**: número visible e ID son cosas distintas. No se asumen los IDs de la base real.
- Fecha exige formato `AAAA-MM-DD` y día existente; por ejemplo rechaza `20261220`, `2026-02-30` y un febrero no bisiesto. No inventamos una prohibición de fecha pasada que el contrato actual no impone.
- Personas: entero positivo compatible con Integer del DTO; no admite `2.5`, `1e1` ni `4abc`. Capacidad individual según mesa ficticia; observaciones opcionales de hasta 500 caracteres.
- Cliente/mesa/turno deben pertenecer al catálogo y estar activos. Marta conserva su historial pero no permite nuevas reservas; Diego sí se puede elegir.
- La normalización quita espacios externos y convierte personas a número. No pone observaciones en mayúsculas: esa regla de placas no corresponde al restaurante.
- No se valida disponibilidad real, solapamientos, cupo acumulado ni permisos de servidor. Son responsabilidad de Spring Boot. Una asociación local rechazada **no es una prueba SQL de FK**.

Trazabilidad: RF-03/RF-05/RF-08, RNF-10 y BT-06 como avance local. Se refleja capacidad individual RN-01; RN-02/RN-03 y demás reglas no cambian. No se marca HU-13 ni el flujo móvil conectado como terminados.

## Verificación y aceptación

Comandos desde `mobile`: `npm.cmd run typecheck`, `npm.cmd test -- --silent` y `npm.cmd run export:android`. La exportación es un bundle, no APK. Metro existente en 8093 y Pixel_8 con Expo Go continúan abiertos. Si se inicia desde cero: `npm.cmd run android -- --localhost --port 8093 --clear`; no levantar otra sesión en un puerto ocupado.

**93 pruebas en nueve suites**: se preservan las 61 de la guía 03 y se añaden 32. Se comprueban tres clientes activos, cliente inexistente/inactivo, fecha, números, capacidad, normalización, errores que se corrigen sin borrar campos, alertas y ausencia de HTTP/mutaciones. Las pruebas unitarias no sustituyen la prueba nativa del teclado.

Capturas reales: [evidencias/guia-04](evidencias/guia-04).

| Caso adaptado del material | Resultado / evidencia |
|---|---|
| P01 Abrir formulario desde Reservas | Ruta independiente verificada en Pixel 8; `01-acceso.png`, `02-formulario.png` |
| P02 Revisar vacío | Mensajes de cliente, turno, mesa, fecha y personas; `03-errores.png`, `04-relaciones-obligatorias.png`; callback bloqueado en prueba automatizada |
| P03 Fecha sin guiones, equivalente al formato de placa | `20261220` rechazado en Android; `05-fecha-invalida-teclado.png` |
| P04 Ana + datos válidos con espacios | IDs 1/21/11, fecha 2026-12-20, 4 personas, Cerca de ventana; alerta normalizada en `07-confirmacion-sin-guardar.png` |
| P05 Volver después de confirmar | Lista mantiene 5, `08-lista-sin-cambios.png`; comparación de datos y ausencia de fetch verificadas automáticamente |
| P06 Diego válido | Prueba automatizada de pantalla: alerta con cliente 4, sin persistencia. También Luis 2 y Ana 1. No se afirma otro recorrido manual completo |
| P07 Valores inválidos conservando texto | Prueba de pantalla con cliente 999 y personas 0 conserva fecha/observaciones; corrección elimina sólo errores resueltos. Capacidad 2 rechaza 4 personas |
| P08 Teclado y desplazamiento | Android: teclado numérico/texto, desplazamiento hasta observaciones y botón; `06-desplazamiento-con-teclado.png` |
| P09 Explicar validación/presentación | Rutas y respuestas más abajo; defensa oral corresponde al estudiante |
| N10 Ruta/export/import faltante | TypeScript y apertura real comprueban la configuración válida. No se provocó una pantalla rota deliberadamente |
| N11 Botón faltante | Prueba de enlace y apertura Android; no se quitó el botón deliberadamente |
| N12 Entrada congelada | Prueba de onChangeText y escritura Android. No se dejó un literal fijo como value |
| N13 Error que no desaparece | Prueba automatizada: fecha corregida elimina su error y conserva los otros; también observado al corregir la fecha en Android |

Limitaciones: sin pruebas iOS, rotación, TalkBack completo, API/SQL ni APK propio. P08 se cumple por teclado/desplazamiento, no por rotación. Los pasos de adaptación que mencionan edición/eliminación/API son la dirección de etapas posteriores: esta guía dice explícitamente que sólo confirma y no persiste. No se simulan operaciones reales de esas etapas.

## Problema encontrado y corrección

Con el teclado abierto, Android ocultaba observaciones y el botón porque el contenedor no ajustaba su altura. Se activó `KeyboardAvoidingView` con `height` en Android y `padding` en iOS, midiendo la posición real del contenedor para compensar la cabecera. Se repitió la escritura, el desplazamiento y el toque de Revisar datos sin cerrar el teclado: alerta visible y regreso correcto. No se instaló ninguna biblioteca nueva. [Referencia oficial](https://reactnative.dev/docs/keyboardavoidingview).

Los avisos transitivos de dependencias registrados en guía 03 siguen pendientes; no se hizo una nueva auditoría ni se afirma que desaparecieron. No se modificaron Java, SQL, backend, web, datos reales, Docker, CI, IA ni GitHub.

## Nueve respuestas sencillas para defenderlo

1. **¿Cómo se abre?** El Link del listado abre `/reservas/nuevo`; el Stack muestra otra pantalla con su título. No es una tarjeta escondida.
2. **¿Qué pasa si está vacío?** Revisar datos llama a `validarReserva`. Devuelve mensajes por campo y no llama a `alGuardar`.
3. **¿Por qué rechaza 20261220?** La fecha debe tener guiones y existir en el calendario. La regla está fuera de la pantalla, en validaciones.ts.
4. **¿Qué pasa con datos correctos?** Se quitan espacios externos, personas se convierte en número y la pantalla muestra una alerta. El formulario no decide cómo guardar.
5. **¿Por qué siguen cinco reservas?** Alert sólo muestra un mensaje. No se añadió nada a la lista ni se envió un POST.
6. **¿Diego puede elegirse?** Sí, está activo aunque tenga cero reservas. Se entrega su ID 4; no su nombre como relación. Marta inactiva no se puede elegir.
7. **¿Por qué no se pierde lo escrito?** `useState` conserva los valores. Los errores tienen su propio estado y corregirlos no limpia los campos.
8. **¿Cómo funciona con teclado?** ScrollView permite desplazarse y KeyboardAvoidingView deja espacio. `keyboardShouldPersistTaps="handled"` permite tocar Revisar datos con el teclado abierto.
9. **¿Quién produce y quién muestra el error?** `validarReserva` produce el mensaje; el Text con rol alert lo muestra en ReservaForm. Hoy el camino termina en Alert; más adelante seguirá por HTTP → Spring Boot → PostgreSQL → actualización de pantalla.
