# Notas — Módulo de Orden de Compra (diseño acordado y pendientes)

> Documento de trabajo (como `NOTAS-COTIZACIONES.md`). Creado el 27-nov-2026, **antes** de escribir código de la OC. NO es un registro de cambios (eso va en `CAMBIOS.md`). Si algo de la OC no gusta, el estado anterior está respaldado: ver «Punto de restauración» al final y en `CAMBIOS.md`.

## 1. Qué se quiere

Una **Orden de Compra (OC)** parecida a la **Cotización** (misma pantalla y mismo estilo de PDF), que toma los datos que ya existen y agrega solo lo que la OC necesita. Reglas dichas por el dueño:
- La OC es **siempre a una empresa** (el proveedor).
- Los datos de **quien compra (HLS) son siempre los mismos**; **solo cambia el ejecutivo** (el usuario logueado).
- Usar lo de la cotización como formato de presupuesto; **agregar lo que falte y sacar todo lo demás**.
- **Código escalable**, no interminable (archivos de ~400 líneas, hooks y utilidades, reutilizar).
- Dejar todo documentado y respaldado para poder volver.

## 2. Las imágenes de referencia (sistema antiguo; no viajan con el repositorio)

**Formulario de la OC (sistema antiguo):**
- **Cliente (proveedor):** Rut Proveedor (con búsqueda), Razón social, **Folio** (mostraba 1073), **Moneda** («CLP - Peso Chileno»), Dirección.
- **Contactos asignados al receptor:** Nombre, Fono, Email del contacto.
- **Trabajador asignado / Personal a cargo:** Nombre, Fono, Email (lo que acá es el ejecutivo).
- **Comentario Solicitud** (hasta 600 caracteres).
- **Ítems:** Tipo cod/código, Nombre Producto, Descuento (check), Cantidad, Valor Unit., % Desc., **Unidad**, Total Línea.
- **Pie:** Fecha Emisión, **Ejecutivo Aprobador**, Vencimiento, Monto Neto, **Tipo Compra (Afecta)**, Monto IVA, **Condición de Compra (Sin Condición)**, Total.

**PDF de la OC finalizada (folio 1072):**
- **Encabezado:** logo de HLS con su dirección («GARCIA REYES 55 F, SANTIAGO» y fono 226816368) a la izquierda y, a la derecha, un recuadro **«ORDEN DE COMPRA / Folio N° 1072 / 78121062-5 / HLS SOLUCIONES E.I.R.L.»**.
- **Dos tarjetas lado a lado:** **EJECUTIVO COMPRADOR** (nombre, dirección de HLS, fono, email) y **PROVEEDOR** (razón social y RUT, nombre del contacto, dirección, fono, email).
- **Tarjeta «OTROS DATOS»:** Estado del Documento (Pendiente), Fecha Emisión, Moneda (CLP), Centro de Costo (No asignado), Válido Hasta, Condición de Compra (Transferencia Previa).
- **Tabla:** SKU, Detalle, Cant., Uni., Neto, % Desc, Total.
- **Pie:** recuadro **«Favor facturar a:»** (RUT, Nombre, Dirección, Giro «REPARACION DE COMPONENTES ELECTRONICOS», Ciudad, Email, Teléfono, todos de HLS) junto a los totales **Neto, IVA(19%), Total**.

## 3. Decisiones acordadas (27-nov-2026)

- **Proveedor = un cliente de tipo EMPRESA** del mantenedor de Clientes, con sus contactos y direcciones. Sin tabla ni pantalla nueva de proveedores. (El sistema antiguo tenía 13 empresas marcadas como proveedor y las 655 OC eran a empresas.)
- **Estrategia de código:** extraer lo común a archivos compartidos **con red de seguridad**: respaldo con nombre y pruebas de que la **Cotización queda idéntica** antes y después.
- **Folio:** la OC nueva parte en **1073** (el formulario de la imagen mostraba 1073 y la OC finalizada era la 1072). Es un supuesto; se cambia en una constante.
- **Campos nuevos** (el dueño no marcó ninguno, así que se incluyen los de sus imágenes; cada uno se puede quitar): **Estado del documento** (PENDIENTE por defecto; APROBADA, RECIBIDA, ANULADA), **Centro de costo** («NO ASIGNADO»), **Unidad por ítem**, **Tipo de compra** (AFECTA = IVA 19 %; EXENTA = sin IVA), **Moneda** (CLP fija) y **«Favor facturar a»** (datos fijos de HLS). La «Glosa» pasa a ser el «Comentario / Solicitud».
- **Se quita** de la cotización: el vínculo con una OT (`orden_id`, «Con OT»), los Datos Bancarios y los textos legales; «Validez» se reutiliza como «Válido hasta».

## 4. Diseño (resumen del plan aprobado)

**Datos.** Tablas nuevas `ordenes_compra` y `ordenes_compra_items`. La cabecera usa **los mismos nombres de columna de tercero, contacto y dirección que la cotización** (`cliente`, `rut`, `fono_principal`, `email`, `cliente_tipo`, `cliente_id`, `contacto*`, `direccion`, `ciudad`, `comuna`, `direccion_id`; en la OC «cliente» = el proveedor): así se reutilizan sin cambios `resolverVinculos`, la sincronización con los mantenedores y los formularios. Ítems: como `cotizacion_items` más `unidad`. Montos calculados por el servidor (`utils/cotizacionTotales.js`, que ya acepta el porcentaje de IVA: Exenta = 0). Nada en JSON. La OC se suma a `CON_CONTACTO_Y_DIRECCION` (`routes/ordenesVinculos.js`) y al bucle de `routes/clientes.js` (en las dos ramas): **la tabla debe existir en Neon antes de desplegar el backend** o fallan las ediciones de clientes, contactos y direcciones.

**Backend compartido.** `utils/documentoComercial.js` (armar INSERT/UPDATE y conversores, hoy dentro de `camposCotizacion.js`) y una **fábrica de rutas** `routes/documentoComercial.js` (versión MySQL y versión PostgreSQL) con lo genérico de `routes/cotizaciones.js` (folio, ítems, GET paginado, GET `/:id`, POST, PUT, DELETE). Cotizaciones y OC quedan como configuración. `buscarClientesSql` acepta `?tipo=EMPRESA`.

**Frontend compartido.** `components/comunes/DocItems.jsx`, `MenuAcciones.jsx`, `DocumentoFormulario.jsx`, `DocumentoLista.jsx`; `hooks/useDocumentoFormulario.js` y `useDocumentoPagina.js`; `utils/documentoFormato.js` y `pdfDocumento.js`. `OrdenFormCliente`/`OrdenBuscadorCliente`/`OrdenDatosCliente` con las props `soloEmpresa` y `etiqueta` («Proveedor»). La OC propia queda en ~350–450 líneas (una copia ingenua duplicaría ~1.150).

**PDF.** Como la imagen, con los estilos de `pdfEstilos.js` (**`@page` margin SIEMPRE 0**). Datos fijos de HLS en `utils/empresa.js` (agregar `EMPRESA_GIRO` y `EMPRESA_CIUDAD`; el archivo tiene logos en base64: no abrirlo entero). Sin Datos Bancarios.

## 5. Pasos y estado

| Paso | Qué | Estado (27-nov-2026) |
|---|---|---|
| 0 | Punto de restauración (etiquetas + documentación) | **Hecho** |
| 1 | Extraer lo común; la Cotización debe quedar IDÉNTICA (API, capturas y PDF antes y después) | **Hecho en local — v2.235** (probado en MySQL) |
| 2 | OC backend: tablas, rutas finas, SQL de Neon; port a PostgreSQL probado con `embedded-postgres` | **Hecho en local — v2.236**, portado y probado en PostgreSQL (47/47) |
| 3 | OC frontend y PDF | **Hecho en local — v2.237** |
| 4 | Publicación: **SQL de Neon (lo corre el dueño) → push `deploy/cloud` → push `main`**, solo con orden expresa; actualizar documentación | **Pendiente: semana del 30-nov-2026** (pasos en `CAMBIOS.md`). Además se hizo v2.238: crear la OC desde la OT y limpieza del código común |

**Antes del Paso 1 hay que correr y guardar la línea base de la Cotización** (la comparación «antes y después» depende de ella). Método de prueba habitual: backend contra una base MySQL temporal en el puerto 5099 (preload que cambia el 5001), frontend con `VITE_API_URL`, Chrome headless (`puppeteer-core`), `pixelmatch`, PDF real con `page.pdf` + `pdf-to-img`, PostgreSQL real con `embedded-postgres`. **Probar también la impresión real del PDF** (con encabezados y pies del navegador): `page.pdf()` no los dibuja y ya hubo un error por eso (v2.232).

## 6. Punto de restauración (volver a antes de la OC)

- **Estado respaldado:** sistema completo y publicado en la versión **v2.234**: `main` = `e3a1ce4`, `deploy/cloud` = `4faf8ef`, Neon con sus 23 índices y la columna `cotizacion_items.descripcion`.
- **Etiquetas:** `respaldo-antes-orden-compra` (apunta a `e3a1ce4`, rama `main`) y `respaldo-nube-antes-orden-compra` (apunta a `4faf8ef`, rama `deploy/cloud`).
- **Volver a un archivo:** `git checkout respaldo-antes-orden-compra -- <archivo>` (en `main`) o `git checkout respaldo-nube-antes-orden-compra -- <archivo>` (en `deploy/cloud`).
- **Ver todo lo que cambió desde entonces:** `git diff respaldo-antes-orden-compra..main --stat`.
- **Volver entero** (decisión grave, pedir permiso): crear una rama desde la etiqueta, o deshacer con `git revert` los commits de la OC; no usar `--force`.
- **Base de datos:** la OC **solo agrega** las tablas `ordenes_compra` y `ordenes_compra_items`; no cambia ninguna tabla existente, así que volver atrás no pierde datos y las tablas pueden quedarse sin dañar nada. Para quitarlas (solo cuando no se vayan a usar): `DROP TABLE IF EXISTS ordenes_compra_items; DROP TABLE IF EXISTS ordenes_compra;` **Ojo:** si el código de la nube (`routes/clientes.js`, `routes/ordenesVinculos.js`) ya incluye la OC, las tablas deben existir; no borrarlas antes de volver el código.
