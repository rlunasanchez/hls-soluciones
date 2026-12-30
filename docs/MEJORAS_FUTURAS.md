# Mejoras futuras (acordadas el 29-dic-2026)

Lista de lo que conviene hacer **más adelante**, ordenada por importancia. Nada de esto está hecho todavía. Cada punto dice qué es, por qué y cómo se haría. Antes de empezar uno, preguntar al dueño y hacerlo primero en local (reglas de `AGENTS.md`).

## Alcance acordado (29-dic-2026) y avance
**No se agregan módulos nuevos.** Las mejoras son de **código, rendimiento, CSS y consultas** (más la revisión de la demo y el respaldo). Lo que sea un módulo o una función nueva (por ejemplo el historial de quién cambió qué) queda **fuera de alcance por ahora**.

**Hecho el 29-dic-2026:**
- **Respaldo probado (punto 2):** restaurado y comparado fila por fila en **MySQL (17 de 17 comprobaciones)** y en **PostgreSQL (16 de 16, con los vínculos cliente-contacto y cliente-dirección con datos y con creación de registros nuevos tras restaurar)**. Detalle y método en `docs/RESPALDO.md`, sección «Prueba de restauración».
- **Consultas y rendimiento (medido con 20.001 OT, 9.002 cotizaciones y 6.001 clientes en MySQL):** todos los listados y búsquedas responden en **3 a 44 ms** (OT página 1: 19 ms; OT página 1.500: 44 ms; cotizaciones con filtro por cliente: 15 ms). Los tres conteos de documentos asociados que lleva cada OT (`cotizaciones_count`, `ordenes_compra_count`, `informes_count`) usan sus índices (`idx_orden_id`, `idx_oc_orden_id`, `idx_inf_orden_id`). **No hace falta tocar las consultas por ahora.**
- **Código sin uso:** se quitó `handleLogout` de `App.jsx` (no lo usaba nadie; `Home` no recibe esa propiedad).
- **CSS (v2.338 y v2.339):** 24 clases sin uso y 77 selectores fuera (CSS compilado 57.016 → 51.588 bytes) y las 4 reglas que dependían del orden de carga quedaron con un solo valor; 22 de 22 capturas idénticas en ambas pasadas. **Lo que queda (opcional, bajo beneficio):** que cada componente importe el CSS que usa (hoy Contactos, Direcciones, Equipos y los documentos se apoyan en `clientes-componentes.css`, que solo importa `Clientes.jsx`) y recién entonces dividir las pantallas con `React.lazy` (JavaScript inicial 514 → 217 kB). Para una red local no es necesario; sí podría servir a la demo del portafolio. Hay además unos 218 estilos en línea. **Plan paso a paso de la carga por pantallas, con el método de comparación de capturas, en `docs/PLAN_CARGA_POR_PANTALLAS.md`** (herramientas en `docs/herramientas/`: `capturas-pantallas.mjs` y `conflictos-css.mjs`). Se hace **después de entregar** el programa.
- **ESLint (v2.337):** instalado en el frontend (`npm run lint`). 151 archivos revisados: 0 errores y 0 avisos; se quitó un import sin uso y los 5 `useEffect` que ESLint objetaba se revisaron: todos son a propósito y quedaron con un comentario que explica por qué. El backend se revisó una vez (MySQL y PostgreSQL): sin problemas reales.

**Hallazgo: carga de pantallas (rendimiento del frontend).** Todas las pantallas viajan juntas en un solo archivo de ~514 kB (57 kB de CSS), incluso para ver el Login. Probado el 29-dic: cargar cada pantalla solo cuando se entra (`React.lazy` en `App.jsx`) baja el JavaScript inicial a **~217 kB**, pero **cambia el orden en que se cargan los CSS y descuadra varias pantallas** (la barra de filtros de las listas de Clientes, Contactos, Direcciones, Equipos, Cotizaciones, OC, Informes y Usuarios, entre otras: 17 de 22 capturas distintas píxel a píxel; incluso dejando todo el CSS en un solo archivo hubo 15 capturas distintas). **Se descartó y no se aplicó.** Para hacerlo bien, primero hay que **ordenar el CSS** (punto 8: que cada clase se defina en un solo lugar y sin depender del orden de carga), y recién después dividir las pantallas, comprobando con capturas antes y después (método: compilar dos versiones y compararlas con `vite preview` y capturas de todas las pantallas a 1366 y 375 px).

## Cómo están las bases de datos (para no confundirse)
- **MySQL local = la del cliente** (rama `main`; la instalación del cliente corre en `C:\HLS`).
- **PostgreSQL en Neon = el portafolio del dueño** (rama `deploy/cloud`, Render + Vercel): es una demostración en la web, **no** el sistema del cliente.
- Por eso **se mantienen las dos versiones del backend**; no se unifican. El riesgo es olvidar portar un cambio: seguir la lista de archivos que difieren de `AGENTS.md` sección 2 y probar en PostgreSQL real (`embedded-postgres`) antes de subir.

## Prioridad alta

### 1. Datos de la demostración (portafolio): sin datos reales del cliente
- **Por qué:** la web pública no debe mostrar nombres, RUT, contactos ni el logo de la empresa real. Es un tema de privacidad y de confianza del cliente.
- **Qué hacer:**
  - Revisar que la base de Neon solo tenga datos inventados (el dueño corre las consultas en el SQL Editor de Neon; Claude no tiene acceso).
  - Crear un usuario demo con permisos limitados para mostrar el programa; no publicar el admin real.
  - Que nadie pueda dañar la demo: solo el admin elimina (ya está), y conviene un reinicio periódico de los datos de ejemplo.
  - Un aviso visible: «Demostración con datos ficticios».
  - Revisar que no se vea el nombre ni el logo del cliente en la demo.

### 2. Respaldo automático probado y plan de restauración — HECHO el 29-dic-2026 (MySQL y PostgreSQL; resultado en `docs/RESPALDO.md`). Queda a futuro: repetirla tras cambios de esquema y, si se quiere, probarla en una base de Neon aparte
- **Por qué:** hoy hay respaldo diario a las 18:00 en el cliente y el botón «Respaldar base de datos», pero conviene **probar una restauración completa** y dejar el procedimiento escrito.
- **Qué hacer:** restaurar un respaldo en una base de prueba, comprobar que el programa arranca con él, y dejar el resultado en `docs/RESPALDO.md`. Revisar dónde se guardan las copias del cliente (no solo en el mismo disco) y que el respaldo incluya los adjuntos si hace falta.

## Prioridad media

### 3. Pruebas automáticas de lo más delicado
- **Por qué:** hoy los cambios de pantalla se prueban a mano o con scripts sueltos; un cambio puede romper algo lejano.
- **Qué hacer:** pruebas automáticas (por ejemplo con Vitest para las utilidades y con pruebas de la API) de: numeración de folios (OT 2800, cotización 3800, informe 1800, OC 4800), permisos (solo el admin elimina), cálculo de montos de cotización y OC, y los PDF (firma «Técnico», nombre del cliente en una línea). Dejarlas en una carpeta `tests/` e incluirlas en el flujo antes de subir.

### 4. Historial de quién cambió qué (trazabilidad) — FUERA DE ALCANCE POR AHORA (es una función nueva)
- **Por qué:** hoy solo se guarda la fecha de creación y de actualización, sin el usuario. Si hay una disputa, no queda rastro.
- **Qué hacer:** retomar el diseño de `docs/TRAZABILIDAD.md` (se eliminó del código el 9-dic-2026 y nunca se publicó): tabla de historial con usuario, fecha y cambios campo por campo, apartado plegado y de solo lectura en la OT y la cotización. Hay etiquetas y parches guardados para recuperarlo. Decidir con el dueño si registra también las eliminaciones.

### 5. Actualizar al cliente de forma más segura
- **Por qué:** hoy se copian archivos por TeamViewer y cada usuario debe refrescar; un paso olvidado deja versiones mezcladas (pasó con los PC de los usuarios el 28-dic).
- **Qué hacer:** un script de actualización (copia solo lo que cambió, respalda lo anterior y reinicia con `schtasks`); que el servidor mande `index.html` con `Cache-Control: no-cache`; y un número de versión visible en pantalla para saber qué versión tiene cada PC.

## Prioridad baja

### 6. Sesión y seguridad
- Cierre de sesión por inactividad y/o renovación de la sesión (hoy dura 8 horas fijas).
- Doble verificación para el administrador (opcional).
- Revisar límites de intentos de ingreso y registro de ingresos fallidos.

### 7. UF y datos externos
- Guardar el último valor de la UF en un archivo para que sobreviva a reinicios sin internet (hoy se pierde al reiniciar).
- Definir una fuente de respaldo adicional o un valor manual si fallan las dos fuentes gratuitas.

### 8. Orden y mantenimiento del código (CSS, código sin uso) — SIGUIENTE TRAMO; es el requisito para poder dividir las pantallas (ver «Hallazgo» arriba)
- Reducir estilos en línea en los formularios y llevarlos a clases compartidas.
- Pasada de revisión de código sin uso y de archivos cercanos a 400 líneas.
- Instalar ESLint en el proyecto (hoy no está) para detectar nombres sin definir y variables sin usar.

## Si algún día se vende a más clientes (varias empresas)
- Hoy el programa es **una instalación por cliente**. Opciones: (a) instalar una copia en cada cliente (lo más simple); (b) hacer una versión multiempresa en la nube (cambio grande: separar datos por empresa en todas las tablas y rutas).
- Preparar un **contrato de licencia y soporte** (propiedad del código, qué incluye el soporte, qué se cobra aparte) y una **plantilla de propuesta** con precio y forma de pago.
- Referencia de precios conversada el 29-dic-2026 (orientativa, no oficial): sistema instalado a medida entre $4.500.000 y $8.000.000 CLP; soporte mensual entre $50.000 y $150.000 CLP; migración de datos aparte.

## Pendientes del cliente (a la fecha)
- Copiar al cliente la v2.332 a v2.336 (plan en `docs/CLIENTE_INSTALACION_ESTADO.md`) y que cada usuario refresque con Ctrl+F5.
- Confirmar con una captura si el cliente aún ve pegado el espacio entre «Ejecutivo» y «Datos de equipo» en los PDF tras refrescar.
- Datos antiguos: el Excel sin duplicados quedó en el Escritorio del dueño (`clientes-22-12-sin-duplicados.xlsx`); la base `ods_2212` quedó restaurada en su SQL Server local y puede borrarse.
