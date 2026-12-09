# Trazabilidad (historial «quién hizo qué y cuándo») — ELIMINADA del código el 9-dic-2026

> **Estado:** se construyó completa (v2.271 a v2.273) y se probó, pero **nunca se publicó**: el cliente dijo el 9-dic-2026 que **no la necesita por ahora** y el dueño decidió quitarla del código «por si cambio de idea». Este documento guarda todo lo necesario para recuperarla o rehacerla. **Neon nunca recibió sus tablas** (el SQL no se corrió); el MySQL local del dueño sí tiene `historial` e `historial_cambios`, sin uso (se pueden borrar con `DROP TABLE historial_cambios; DROP TABLE historial;`).

## 1. Qué hacía (resumen)

Guardaba **quién creó, modificó, terminó, entregó o eliminó** cada registro, con fecha y hora y **cada campo cambiado («anterior → nuevo»)**, en toda la aplicación: OT (con hitos de ingreso, término y entrega), cotizaciones, órdenes de compra, informes, clientes (con sus contactos y direcciones vinculados), contactos, direcciones, equipos, usuarios y adjuntos. Cada ficha tenía un apartado plegable **«Historial»** (con un resumen en la cabecera de la OT: «Creó: Pedro · Término: Ana · Entrega: Luis») visible para cualquier usuario, y los **administradores** tenían además la pantalla global **«Trazabilidad»** con filtros (usuario, registro, módulo, acción, fechas) y «Ver» que abre la ficha y vuelve con los mismos filtros. Decisiones del dueño (3-dic-2026): todo el programa; quién, cuándo y qué cambió; cada ficha la ve cualquiera y el global solo el administrador; eliminar borra como siempre pero deja el rastro.

## 2. Cómo recuperarla (tres caminos, del más fácil al más difícil)

**A) Etiquetas de git (solo existen en la PC del dueño mientras no se suban con `git push origin <etiqueta>`):**
- `trazabilidad-completa` (rama `main`, MySQL, commit `3c43e68`) y `nube-trazabilidad-completa` (rama `deploy/cloud`, PostgreSQL, commit `a509678`): el programa **completo del 9-dic-2026 con la trazabilidad**.
- Para mirarlas sin tocar nada: `git worktree add ../hls-traz trazabilidad-completa` (y `git worktree remove ../hls-traz` al terminar).

**B) Parches incluidos en este repositorio (viajan con el código a cualquier PC):**
- `docs/trazabilidad/trazabilidad-main.patch` (código para `main`/MySQL, 16 archivos nuevos y 38 modificados) y `docs/trazabilidad/trazabilidad-cloud.patch` (para `deploy/cloud`/PostgreSQL, 16 nuevos y 40 modificados). Son exactamente lo que se quitó el 9-dic-2026 (el código quedó como el publicado en la agenda v2.276).
- Recuperar: en una rama limpia (idealmente un `git worktree`), `git apply --check docs/trazabilidad/trazabilidad-main.patch` y, si no avisa de errores, `git apply docs/trazabilidad/trazabilidad-main.patch`. **Si el código cambió desde el 9-dic-2026 puede dar conflictos**: `git apply --3way` o `git apply --reject` y resolver a mano; después compilar (Vite) y revisar con ESLint (`no-undef`).
- Lo mismo en `deploy/cloud` con el parche `-cloud`. **Cada rama necesita su propio parche** (las rutas de `backend/routes/` están escritas en MySQL o en PostgreSQL; un merge limpio mezcla sintaxis: ver los OJO de abajo).

**C) Rehacerla desde el diseño:** las secciones 3 y 4 de este documento (decisiones, tablas, mecanismo, endpoints, pantalla, seguridad y pruebas) alcanzan para reconstruirla con el mismo criterio; las pruebas descritas sirven de lista de verificación.

## 3. Para volver a publicarla (cuando se quiera)

1. Recuperar el código (A o B) en `main` y en `deploy/cloud`, probar con una base MySQL temporal y con PostgreSQL real (`embedded-postgres`, ver `AGENTS.md`).
2. **SQL de Neon (lo corre el dueño, antes del push):** los dos bloques de abajo (v2.271 tablas e índices; v2.273 `pg_trgm` e índices del listado global). Sin las tablas, guardar una OT daría error 500.
3. Crear las etiquetas de respaldo del estado publicado de ese día, y subir en el orden de siempre: `deploy/cloud` (Render; `/api/historial/global` debe dar 401, no 404) y luego `main` (Vercel). Nunca viernes ni la semana de Navidad.
4. Para MySQL local, `backend/crear_tablas.sql` (dentro del parche) trae las tablas; en una base ya creada hay que correr el `CREATE TABLE` a mano.

## 4. Archivos que tenía

**Nuevos en `main` (MySQL):**
  - `backend/routes/historial.js`
  - `backend/utils/etiquetasHistorial.js`
  - `backend/utils/filtrosHistorial.js`
  - `backend/utils/historial.js`
  - `backend/utils/historialOrden.js`
  - `frontend/src/components/comunes/HistorialFicha.jsx`
  - `frontend/src/components/trazabilidad/TrazabilidadAcciones.jsx`
  - `frontend/src/components/trazabilidad/TrazabilidadFiltros.jsx`
  - `frontend/src/components/trazabilidad/TrazabilidadTabla.jsx`
  - `frontend/src/hooks/useFichaDesdeNavegacion.js`
  - `frontend/src/hooks/useHistorial.js`
  - `frontend/src/hooks/useTrazabilidadListado.js`
  - `frontend/src/pages/Trazabilidad.jsx`
  - `frontend/src/styles/historial.css`
  - `frontend/src/utils/destinos.js`
  - `frontend/src/utils/historialFormato.js`

**Modificados en `main`:**
  - `backend/crear_tablas.sql`
  - `backend/routes/adjuntos.js`
  - `backend/routes/auth.js`
  - `backend/routes/clientes.js`
  - `backend/routes/contactos.js`
  - `backend/routes/cotizaciones.js`
  - `backend/routes/direcciones.js`
  - `backend/routes/documentoComercial.js`
  - `backend/routes/equipos.js`
  - `backend/routes/informes.js`
  - `backend/routes/ordenes.js`
  - `backend/routes/ordenesCompra.js`
  - `backend/server.js`
  - `frontend/src/App.jsx`
  - `frontend/src/components/clientes/ClienteFormulario.jsx`
  - `frontend/src/components/comunes/DocumentoFormulario.jsx`
  - `frontend/src/components/comunes/HeaderModulo.jsx`
  - `frontend/src/components/contactos/ContactoFormulario.jsx`
  - `frontend/src/components/cotizaciones/CotizacionFormulario.jsx`
  - `frontend/src/components/direcciones/DireccionFormulario.jsx`
  - `frontend/src/components/equipos/EquipoFormulario.jsx`
  - `frontend/src/components/usuarios/UsuarioFormulario.jsx`
  - `frontend/src/hooks/useCotizacionDesdeNavegacion.js`
  - `frontend/src/hooks/useCotizacionFormulario.js`
  - `frontend/src/hooks/useInformeDesdeNavegacion.js`
  - `frontend/src/hooks/useOrdenCompraDesdeNavegacion.js`
  - `frontend/src/hooks/useOrdenDesdeNavegacion.js`
  - `frontend/src/hooks/useOrigenOT.js`
  - `frontend/src/pages/Clientes.jsx`
  - `frontend/src/pages/Contactos.jsx`
  - `frontend/src/pages/Direcciones.jsx`
  - `frontend/src/pages/Equipos.jsx`
  - `frontend/src/pages/Home.jsx`
  - `frontend/src/pages/Informes.jsx`
  - `frontend/src/pages/OrdenCompra.jsx`
  - `frontend/src/pages/OrdenTrabajo.jsx`
  - `frontend/src/utils/helpers.js`
  - `frontend/src/utils/menuModulos.js`

**Nuevos en `deploy/cloud` (PostgreSQL):**
  - `backend/routes/historial.js`
  - `backend/utils/etiquetasHistorial.js`
  - `backend/utils/filtrosHistorial.js`
  - `backend/utils/historial.js`
  - `backend/utils/historialOrden.js`
  - `frontend/src/components/comunes/HistorialFicha.jsx`
  - `frontend/src/components/trazabilidad/TrazabilidadAcciones.jsx`
  - `frontend/src/components/trazabilidad/TrazabilidadFiltros.jsx`
  - `frontend/src/components/trazabilidad/TrazabilidadTabla.jsx`
  - `frontend/src/hooks/useFichaDesdeNavegacion.js`
  - `frontend/src/hooks/useHistorial.js`
  - `frontend/src/hooks/useTrazabilidadListado.js`
  - `frontend/src/pages/Trazabilidad.jsx`
  - `frontend/src/styles/historial.css`
  - `frontend/src/utils/destinos.js`
  - `frontend/src/utils/historialFormato.js`

**Modificados en `deploy/cloud`:**
  - `backend/crear_tablas.sql`
  - `backend/routes/adjuntos.js`
  - `backend/routes/auth.js`
  - `backend/routes/clientes.js`
  - `backend/routes/contactos.js`
  - `backend/routes/cotizaciones.js`
  - `backend/routes/direcciones.js`
  - `backend/routes/documentoComercial.js`
  - `backend/routes/equipos.js`
  - `backend/routes/informes.js`
  - `backend/routes/ordenes.js`
  - `backend/routes/ordenesCompra.js`
  - `backend/server.js`
  - `frontend/src/App.jsx`
  - `frontend/src/components/clientes/ClienteFormulario.jsx`
  - `frontend/src/components/comunes/DocumentoFormulario.jsx`
  - `frontend/src/components/comunes/HeaderModulo.jsx`
  - `frontend/src/components/contactos/ContactoFormulario.jsx`
  - `frontend/src/components/cotizaciones/CotizacionFormulario.jsx`
  - `frontend/src/components/direcciones/DireccionFormulario.jsx`
  - `frontend/src/components/equipos/EquipoFormulario.jsx`
  - `frontend/src/components/inicio/PanelDia.jsx`
  - `frontend/src/components/usuarios/UsuarioFormulario.jsx`
  - `frontend/src/hooks/useCotizacionDesdeNavegacion.js`
  - `frontend/src/hooks/useCotizacionFormulario.js`
  - `frontend/src/hooks/useInformeDesdeNavegacion.js`
  - `frontend/src/hooks/useOrdenCompraDesdeNavegacion.js`
  - `frontend/src/hooks/useOrdenDesdeNavegacion.js`
  - `frontend/src/hooks/useOrigenOT.js`
  - `frontend/src/pages/Clientes.jsx`
  - `frontend/src/pages/Contactos.jsx`
  - `frontend/src/pages/Direcciones.jsx`
  - `frontend/src/pages/Equipos.jsx`
  - `frontend/src/pages/Home.jsx`
  - `frontend/src/pages/Informes.jsx`
  - `frontend/src/pages/OrdenCompra.jsx`
  - `frontend/src/pages/OrdenTrabajo.jsx`
  - `frontend/src/styles/calendario.css`
  - `frontend/src/utils/helpers.js`
  - `frontend/src/utils/menuModulos.js`

## 5. Detalle original (copiado de `CAMBIOS.md` el 9-dic-2026)

> Las fechas de publicación «16-dic» que aparecen abajo quedaron sin efecto. El orden de las secciones es el cronológico inverso: primero la auditoría de rendimiento, luego v2.273, v2.272 y v2.271.

### Auditoría de las consultas de lo nuevo (3-dic-2026, mismo criterio de v2.223 a v2.225 y v2.267)

Medida con 200.000 eventos, 200.000 cambios, 20.000 apuntes y 60.000 OT en MySQL (y 200.000 eventos en PostgreSQL con los índices de Neon):
- **Todas las consultas usan índice**: la ficha de un registro (`idx_hist_entidad`, 5 filas), los cambios de los eventos (`idx_hist_cambios`), los apuntes de un mes (`idx_apuntes_usuario_fecha`), las cinco fechas del calendario (`idx_ot_fecha_*`, `idx_cot_valido_hasta`, `idx_oc_valido_hasta`) y el listado global (`idx_hist_fecha`, `idx_hist_entidad_fecha`, `idx_hist_accion`, `idx_hist_usuario`).
- **Tiempos por la API (MySQL):** ficha 6 a 8 ms, apuntes 6 a 10 ms, calendario de 6 semanas con 60.000 OT 36 a 121 ms, listado global 14 a 60 ms (la primera llamada en frío, hasta ~420 ms). PostgreSQL: 5 a 95 ms.
- **Costo de escribir:** guardar una OT **sin cambios** 3 a 4 ms (no registra nada); con un cambio ~35 a 60 ms (un `SELECT … FOR UPDATE`, el `UPDATE` y 2 inserciones del historial en **una sola transacción**, un solo commit). Sin consultas repetidas por fila (no hay N+1): los cambios de todos los eventos de una página se piden en una sola consulta.
- **Se dejó así a propósito:** el filtro de texto «contiene» (`LIKE '%…%'`) recorre la tabla en MySQL (~500 ms con 200.000 eventos; en Neon lo cubre `pg_trgm`) y `COUNT(*)` por página; **si el historial pasa de ~1.000.000 de eventos** conviene archivar los antiguos o paginar por cursor (idea anotada, no necesaria hoy).

### v2.273: pantalla global «Trazabilidad» (solo administradores) y revisión de seguridad — SOLO LOCAL (se sube junto con la v2.271 y la v2.272 el MIÉRCOLES 16-DIC-2026; **requiere el SQL de índices de abajo**, además del de la v2.271)

**Qué es:** una pantalla nueva «Trazabilidad» que lista **todo el historial del programa** (quién hizo qué y cuándo, con los cambios «anterior → nuevo»), paginada en el servidor. **Solo la ven los administradores**: el menú superior y las tarjetas del inicio la muestran solo con rol admin, quien escriba la dirección sin serlo vuelve al inicio **sin que ni siquiera se pida el listado**, y el servidor responde **403** a cualquier otro rol (`adminOnly`).
- **Mismo estilo que las demás listas (pedido del dueño: «misma fuente, estilo, ubicación y paginación, no uses otros recursos»):** la pantalla reutiliza **la barra de filtros de la lista de OT** (`table-header`, `filtro-fila-selects`, nombre sobre cada campo, listas, fechas, Limpiar y la paginación en la misma fila), la misma tabla y tarjetas de celular (`table-wrapper`, `cards-table`, `data-card`) y el **menú «Acciones» estándar de las filas** (`useMenuFlotante`), todo con la letra normal del sistema; no se creó ninguna clase CSS nueva y `BarraFiltros` quedó como estaba. Filtros: Usuario (login o nombre), Registro (N° de OT, folio o código), Módulo, Acción, Desde y Hasta (ambos días incluidos). Los filtros se recuerdan mientras la pestaña esté abierta (`sessionStorage`).
- **«Ver» y volver:** cada fila de un registro que existe (OT, cotización, OC, informe, **cliente, contacto, dirección y equipo**) tiene en «Acciones» la opción **Ver**, que abre la ficha en modo Ver (con su propio Historial); **al cerrarla se vuelve a la Trazabilidad con los mismos filtros y página**. Los registros eliminados y las cuentas de usuario no se abren. Para eso el mecanismo de «volver» se generalizó: el estado de navegación trae `volverA: { ruta, state }` (antes solo existía «volver al inicio» del calendario) y lo usan la OT, la cotización, la OC y el informe (`useOrigenOT` y los `use…DesdeNavegacion`); las fichas de los mantenedores lo leen con el nuevo `hooks/useFichaDesdeNavegacion.js` (`navigate('/equipos', { state: { verId, volverA } })`; si el registro ya no existe avisa y vuelve).
- **Backend:** `GET /api/historial/global?pagina=&limite=&usuario=&q=&entidad=&accion=&desde=&hasta=` (`routes/historial.js`, máximo 100 por página) y `utils/filtrosHistorial.js` (filtros con marcadores, `%` y `_` buscados tal cual, valores inválidos ignorados). Frontend: `pages/Trazabilidad.jsx`, `components/trazabilidad/TrazabilidadTabla.jsx`, `hooks/useTrazabilidadListado.js`; `utils/menuModulos.js` suma `soloAdmin`; nuevos `components/trazabilidad/TrazabilidadFiltros.jsx` y `TrazabilidadAcciones.jsx`.
- **Seguridad (revisión pedida por el dueño: «que la app no se pueda hackear, no expongas datos»):** (1) **el historial de las cuentas de usuario** (cambios de rol, correos, activaciones) ahora es **solo para administradores** también en la ficha, antes lo podía leer cualquier técnico con sesión; (2) todos los endpoints nuevos (calendario, apuntes, historial) exigen sesión y los apuntes solo devuelven los del propio usuario; (3) el usuario de cada evento sale del token, nunca del cuerpo del pedido; (4) las contraseñas jamás se guardan ni se muestran; (5) filtros con parámetros (probada una inyección SQL: sin efecto) y React escapa todo el texto (ningún `innerHTML`); (6) **no hay exportación masiva de datos** (ni Excel ni CSV) y el listado nunca devuelve más de 100 filas por pedido; (7) no hay claves ni `.env` en el repositorio, el código fuente ni el compilado (verificado).
- **Prueba:** API **24/24 en MySQL y 24/24 en PostgreSQL real** (más las baterías anteriores: 36, 26 y 35 sin cambios); **rendimiento con 200.000 eventos**: MySQL 8 a 330 ms (el filtro de texto «contiene» recorre la tabla: ~500 ms) y PostgreSQL 5 a 95 ms usando los índices; pantalla en Chrome **40/40** (administrador con todos los filtros, «Ver» abre y «Cerrar» vuelve con el mismo filtro para la OT, cotización, OC, informe, cliente, contacto, dirección y equipo, celular sin desborde; técnico sin tarjeta ni botón en el menú, redirigido y sin pedir datos, y 403 directo al servidor). Build y ESLint sin errores nuevos.
- **Neon — lo corre el dueño en el SQL Editor** (línea en blanco al inicio; repetible; **junto con el de la v2.271**, antes de publicar `deploy/cloud`): los índices del listado global (módulo+fecha y búsqueda por texto con `pg_trgm`):
```sql

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_hist_entidad_fecha ON historial (entidad, fecha);
CREATE INDEX IF NOT EXISTS idx_hist_referencia_trgm ON historial USING gin (lower(referencia) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_hist_usuario_trgm ON historial USING gin (lower(usuario) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_hist_nombre_trgm ON historial USING gin (lower(nombre) gin_trgm_ops);
```
- **OJO al fusionar `main` en `deploy/cloud`:** `routes/historial.js` también es distinto en cada rama. **El 3-dic-2026 un merge limpio mezcló la ruta MySQL dentro del archivo PostgreSQL** (error `syntax error at or near "OFFSET"`): después de cada merge hay que **abrir ese archivo y reescribirlo en PostgreSQL**, no fiarse de que no haya conflicto.
- **Para entender el «volver» general:** el calendario ahora manda `volverA: { ruta: "/home", state: { dia } }` (antes `volverAInicio: dia`) y la Trazabilidad `volverA: { ruta: "/trazabilidad" }`; si se agrega otra pantalla que abra documentos, basta que mande su `volverA`.
- **Cómo volver:** quitar la ruta `/trazabilidad` de `App.jsx`, la entrada de `menuModulos.js` y la tarjeta de `Home.jsx` (el resto del historial sigue en las fichas) y/o `git revert` de los commits de la versión; los índices pueden quedarse.

### v2.272: trazabilidad de Clientes, Contactos, Direcciones, Equipos, Usuarios y Adjuntos — SOLO LOCAL (se sube junto con la v2.271 el MIÉRCOLES 16-DIC-2026; **sin SQL nuevo de Neon**: usa las mismas tablas `historial` e `historial_cambios` de la v2.271)

**Qué cambia:** el historial («quién hizo qué y cuándo», campo por campo) llega al resto del programa, con el mismo mecanismo de la v2.271.
- **Qué se registra:** **Clientes** (alta, edición campo por campo, baja, y los contactos y direcciones que se vinculan o desvinculan, tanto desde la ficha («Contactos vinculados: CO-0001 → CO-0001, CO-0002») como con los botones de agregar/quitar), **Contactos**, **Direcciones** y **Equipos** (alta, edición y baja; reutilizar uno que ya existe no cuenta como alta), **Usuarios** (alta, cambio de nombre/usuario/rol/correo, activar o desactivar, restablecer o cambiar la contraseña **sin guardar nunca la contraseña**, baja) y **Adjuntos** (subir y quitar un archivo queda en el **historial de la OT**: «Adjuntó un archivo: foto.png»). Guardar sin cambios no registra nada; el usuario sale siempre del token.
- **Backend:** atajos `registrarAlta`, `registrarBaja` y `registrarModificacion` en `utils/historial.js` (para las rutas sin transacción; el alta y la edición del cliente, que sí la tienen, registran dentro de ella) y una línea o dos en `routes/contactos.js`, `direcciones.js`, `equipos.js`, `clientes.js`, `auth.js` y `adjuntos.js`. Las eliminaciones guardan los datos que tenía el registro (código, nombre, RUT…).
- **Pantalla:** el apartado «Historial» (`HistorialFicha`) en las fichas de Cliente, Contacto, Dirección, Equipo y Usuario (solo al editar o ver uno existente; un registro nuevo no lo muestra). Los eventos de adjuntar y de vincular muestran el dato; los de quitar y desvincular, lo que había (`utils/historialFormato.js`).
- **Prueba:** API **26/26 en MySQL y 26/26 en PostgreSQL real** (más las baterías de la v2.271 y del calendario sin cambios: 36/36 y 35/35); pantalla en Chrome **17/17** (cabecera con quién creó y quién modificó, líneas «anterior → nuevo», vínculo de un contacto, usuario, ficha nueva sin apartado, celular sin desborde, sin errores de JavaScript). Build y ESLint sin errores nuevos.
- **OJO al fusionar `main` en `deploy/cloud`:** ahora también son distintos en cada rama `routes/contactos.js`, `direcciones.js`, `equipos.js`, `clientes.js`, `auth.js` y `adjuntos.js` (siempre lo fueron; el merge da conflicto): conservar la versión de `deploy/cloud` (`git checkout --ours`) y portar a mano el cambio.
- **Cómo volver:** quitar los `<HistorialFicha …>` de las cinco fichas y/o `git revert` de los commits de la versión; las llamadas a `registrarAlta/Baja/Modificacion` se pueden quitar sin tocar nada más.

### v2.271: trazabilidad base — historial de la OT, cotización, orden de compra e informe — SOLO LOCAL (se sube el MIÉRCOLES 16-DIC-2026, después del calendario; falta el SQL de Neon)

**Qué es (pedido del dueño, 3-dic-2026):** saber **quién creó, modificó, terminó, entregó o eliminó** cada registro. Ejemplo: Pedro crea una OT, Ana registra el término y Luis la entrega → cada uno queda con su nombre, fecha y hora, y con cada campo que cambió («Falla: NO IMPRIME → NO IMPRIME NEGRO»). Decisiones: **todo el programa** (esta versión cubre la OT y los tres documentos; la v2.272 los mantenedores, usuarios y adjuntos y la v2.273 la pantalla global «Trazabilidad» para administradores), **campo por campo con valor anterior y nuevo**, **cada ficha muestra su historial a cualquier usuario**, **eliminar borra como hoy pero deja el rastro** (quién, cuándo y qué era).
- **Qué había antes:** solo `fecha_creacion` y `fecha_actualizacion` (sin usuario), `ejecutivo` de la cotización/OC/informe (solo quien la creó) y `tecnico_asignado` de la OT; **no se podía saber quién cerró o entregó una OT ni quién eliminó nada**.
- **Base de datos:** tablas `historial` (un evento: entidad, id, referencia legible, acción, usuario, nombre, fecha) e `historial_cambios` (campo, anterior, nuevo: texto, **nada como JSON**), con índices por registro, usuario, fecha y acción (en `crear_tablas.sql`).
- **Mecanismo común:** `utils/historial.js` (`registrarHistorial`, `diferencias`, `nuevosDesdeCampos`, `datosDe`: compara la fila anterior con lo que se guarda usando las mismas listas `CAMPOS`, normaliza fechas, casillas, decimales y vacíos para que **guardar sin cambios no genere nada**), `utils/etiquetasHistorial.js` (nombres y formato legibles) y `utils/historialOrden.js` (**hitos de la OT**: ingreso, término y entrega son eventos propios cuando se marcan o cambian de fecha; el resto va en «modificó»). **El usuario sale siempre del token** (`req.user`): no se puede falsear por el cuerpo del pedido. Se registra **dentro de la transacción** del guardado (si falla el registro, falla el guardado; en las eliminaciones, que no tienen transacción, un fallo solo se escribe en el log).
- **Dónde:** `routes/ordenes.js` (crear, modificar con hitos, eliminar) y `routes/documentoComercial.js` (cotización, OC e informe de una vez; los ítems se resumen en un solo cambio «Detalle (ítems): 1 ítems · total 1190 → 2 ítems · total 2190»). Ruta nueva `routes/historial.js`: `GET /api/historial?entidad=&id=` (los eventos con sus cambios, tope de 200). No se registran las actualizaciones automáticas de las OT al editar un cliente/contacto/dirección/equipo (queda el evento del registro de origen), contraseñas ni el contenido de adjuntos.
- **Pantalla:** apartado **«Historial»** plegado y de solo lectura (`components/comunes/HistorialFicha.jsx`, `hooks/useHistorial.js`, `utils/historialFormato.js`, `styles/historial.css`), en la OT (bajo los chips «Asociadas») y en cotización, OC e informe (`DocumentoFormulario`, prop `entidad`); solo al editar o ver un registro existente. La **cabecera muestra siempre el resumen**: «Creó: Pedro Soto · Término: Ana Rojas · Entrega: Luis Mora · Última modificación: Luis Mora», y al abrirlo la línea de tiempo (altura máxima con scroll). Las fechas salen en hora de Chile (`fechaHoraCL`), igual que «Creada». Se actualiza solo al guardar. Si el servidor no tiene la ruta (sin reiniciar) el apartado avisa y la ficha sigue funcionando.
- **Prueba:** API con 4 usuarios en **MySQL y en PostgreSQL real: 36/36 en cada uno** (crear/término/entrega/modificar/eliminar de la OT; guardar sin cambios no registra; el usuario no se puede falsear; desmarcar la entrega queda como modificación; cotización, OC e informe: crear, modificar, ítems, eliminar); pantalla en Chrome **20/20** (resumen de cabecera, línea de tiempo, «anterior → nuevo», guardar desde la pantalla y ver el evento a nombre de quien guardó, OT nueva sin apartado, cotización, celular sin desborde, servidor sin la ruta). Build y ESLint sin errores nuevos.
- **Neon — lo corre el dueño en el SQL Editor** (línea en blanco al inicio; repetible). **Va ANTES de publicar** `deploy/cloud` (sin las tablas, guardar una OT daría error 500):
```sql

CREATE TABLE IF NOT EXISTS historial (
  id SERIAL PRIMARY KEY,
  entidad VARCHAR(30) NOT NULL,
  entidad_id INTEGER,
  referencia VARCHAR(150),
  accion VARCHAR(20) NOT NULL,
  usuario VARCHAR(50) NOT NULL,
  nombre VARCHAR(150),
  fecha TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_hist_entidad ON historial (entidad, entidad_id, fecha);
CREATE INDEX IF NOT EXISTS idx_hist_usuario ON historial (usuario, fecha);
CREATE INDEX IF NOT EXISTS idx_hist_fecha ON historial (fecha);
CREATE INDEX IF NOT EXISTS idx_hist_accion ON historial (accion, fecha);

CREATE TABLE IF NOT EXISTS historial_cambios (
  id SERIAL PRIMARY KEY,
  historial_id INTEGER NOT NULL REFERENCES historial(id) ON DELETE CASCADE,
  campo VARCHAR(100) NOT NULL,
  anterior TEXT,
  nuevo TEXT
);
CREATE INDEX IF NOT EXISTS idx_hist_cambios ON historial_cambios (historial_id);
```
- **Los registros anteriores a la función no tienen historial** (no existe el dato de quién): el apartado dice «Sin registro anterior».
- **OJO al fusionar `main` en `deploy/cloud`:** `routes/ordenes.js`, `routes/documentoComercial.js` y `routes/historial.js` son distintos en cada rama (MySQL / PostgreSQL). Conservar siempre la versión de `deploy/cloud` (`git checkout --ours`) y portar a mano los cambios nuevos (`$1…`, `RETURNING id`, `.rows`, `= ANY($1::int[])`).
- **Cómo volver:** quitar `<HistorialFicha …>` de `pages/OrdenTrabajo.jsx` y la prop `entidad` de los tres documentos (la ficha queda como antes) y/o `git revert` de los commits de la versión; las llamadas a `registrarHistorial` de las rutas se pueden quitar sin tocar nada más; las tablas pueden quedarse sin uso. Punto de restauración: `respaldo-antes-trazabilidad` (se crea el 16-dic antes de subir).
