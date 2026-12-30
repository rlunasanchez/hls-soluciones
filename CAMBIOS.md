# Registro de Cambios - HLS Soluciones

## Fecha: 2026-11-27

(Las versiones v2.231 a v2.234, de este día, están más abajo bajo la fecha anterior.)

### v2.243: revisión de lo nuevo en otros tamaños de pantalla y navegador del celular — solo local

**Qué se revisó:** Orden de Compra (lista, nueva, editar), la OT (lista con los puntos, formulario con chips, menús Acciones y «Más») en **320, 375, 414, 768, 1024 y 1366 px** (emulación de celular con Chrome) y la anchura de las tablas de OT, Cotizaciones, OC y Clientes entre 769 y 1366 px. 42 vistas medidas (desborde horizontal) y revisadas a ojo. **Se encontraron y corrigieron 4 problemas:**

1. **Encabezado azul de los formularios (OT, OC, Cotización) a 320–375 px:** el título, las insignias («Técnico», «Ejecutivo», contadores, «asociada a OT») y el cierre se apretaban o se salían. Ahora se acomodan en varias líneas (`.of-head` con `flex-wrap`, insignias sin cortar el texto) — `styles/OrdenTrabajo.css`.
2. **Buscador de cliente/proveedor en el celular:** el campo quedaba recortado («Bús…») por los botones Editar; ahora el campo tiene un ancho mínimo y los botones bajan a la línea siguiente cuando no caben — `OrdenBuscadorCliente.jsx` (lo usan OT, Cotización y OC).
3. **Tablas entre 769 y 1100 px:** la de OT se cortaba en «Acciones» (ya lo hacía por 5 px a 1024 px y mi columna «Con OC» lo llevó a 64 px; la lista de OC también a 769–800 px). Celdas más compactas en ese rango (`styles/tablas.css`, sobre `.table-wrapper table` por la fuerza de los estilos existentes): ahora las cuatro listas caben sin cortar desde 769 px.
4. **OT guardada a 320 px:** todo el formulario se ensanchaba ~23 px más que la tarjeta; la columna única usa ahora `minmax(0, 1fr)` en vez de `1fr` (`OrdenTrabajo.css`).

- **Prueba:** tras los arreglos las 42 vistas salen sin desborde horizontal; Cotización en escritorio sin cambios (editar y ver idénticos a la línea base; las otras dos capturas solo difieren por la fecha de hoy); en el celular la Cotización editable queda 32 px más alta porque los botones del buscador bajan de línea (esperado). Build sin errores. **Límite:** es emulación de Chrome, no un teléfono real; conviene mirarlo en el celular del dueño tras publicar.
- **Cómo era antes y cómo volver:** `git checkout af5f41a -- frontend/src/styles/OrdenTrabajo.css frontend/src/styles/tablas.css frontend/src/components/ordenes/OrdenBuscadorCliente.jsx`.

### v2.242: «Cotización» y «Orden de Compra» con el color de su módulo en los menús de la OT — solo local

**Qué es:** en el botón «Más» del formulario de la OT y en el menú Acciones de la lista de OT, **Cotización** va en el rosado de su módulo (`#DB2777`) y **Orden de Compra** en el azul del suyo (`#1E40AF`); antes la OC reutilizaba la clase de la cotización y salía rosada. Clase nueva `acciones-item ordencompra` en `styles/tablas.css` (mismo patrón que las demás: color y fondo al pasar el cursor). Verificado en Chrome (colores calculados de ambos menús).

- **Cómo era antes y cómo volver:** `git checkout 05f37bc -- frontend/src/styles/tablas.css frontend/src/components/ordenes/OrdenAcciones.jsx frontend/src/components/ordenes/OrdenFormAcciones.jsx`.

### v2.241: la cabecera de la Orden de Compra muestra quién la hizo — solo local

**Qué es:** en la franja azul del formulario de la OC (nueva, ver y editar) aparece, a la derecha, **«Ejecutivo: Nombre Apellido»** (quien la creó), igual que la OT muestra «Técnico: …». Una OC nueva muestra al usuario logueado; una guardada muestra el ejecutivo que quedó guardado.

- **Código:** `DocumentoFormulario` acepta la prop `autor` ({ etiqueta, nombre }); solo la Orden de Compra la usa, así que la Cotización queda como estaba (sin esa insignia). Si se quiere el mismo dato en la Cotización basta pasarle `autor`.
- **Prueba:** capturas de la OC nueva y editada en Chrome; build y ESLint sin errores. En la regresión de la Cotización solo cambian la fecha de hoy y los datos que dependen de ella (el día cambió desde la línea base); el flujo no se tocó.
- **Cómo era antes y cómo volver:** `git checkout e15b1ef -- frontend/src/components/comunes/DocumentoFormulario.jsx frontend/src/pages/OrdenCompra.jsx`.

### v2.240: punto «Con OC» en la lista de OT — solo local

**Qué es:** la lista de OT (tabla y tarjetas móviles) muestra, junto al punto rosado «Cotizado», un **punto azul «Con OC»** (color del módulo Orden de Compra) cuando la OT tiene órdenes de compra asociadas; el texto al pasar el cursor dice cuántas. Completa el flujo OT ⇄ OC: crear la OC desde la OT (v2.238), chip dentro de la OT (v2.239) y este punto.

- **Servidor:** `GET /api/ordenes` suma `ordenes_compra_count` (subconsulta sobre `ordenes_compra.orden_id`, que tiene índice). Versión MySQL en `main` y PostgreSQL en `deploy/cloud`. **No requiere SQL nuevo de Neon** (las columnas ya están en el bloque de v2.236).
- **Pantalla:** columna «Con OC» en `OrdenLista.jsx` y clase `oc-dot` en `styles/ordenes-componentes.css` (igual a `cot-dot` con el color del módulo).
- **Prueba:** una OT con 2 OC y 1 cotización muestra los dos puntos (escritorio y móvil); API con `cotizaciones_count` 1 y `ordenes_compra_count` 2. Build y ESLint sin errores.
- **Cómo era antes y cómo volver:** antes solo existía el punto «Cotizado». `git checkout b10ecd6 -- backend/routes/ordenes.js frontend/src/components/ordenes/OrdenLista.jsx frontend/src/styles/ordenes-componentes.css`.

### v2.239: chip «Órdenes de Compra Asociadas» dentro de la OT — solo local

**Qué es:** completa la Orden de Compra desde la OT (v2.238). En el formulario de la OT, junto al chip «Cotizaciones Asociadas», aparece **«Órdenes de Compra Asociadas»** con su contador (se despliega; hasta 3 chips y «Ver N más»); cada chip «N° 1075» abre esa OC (Ver o Editar según el modo de la OT) y al cerrar o guardar **vuelve a la OT**. La cabecera azul de la OT suma «Órdenes de compra: N». Solo frontend; el servidor ya tenía el filtro `?orden_id=` (v2.238).

- **Código:** el chip de cotizaciones se generalizó: `components/ordenes/OrdenDocumentosAsociados.jsx` (un chip de cualquier documento) y `OrdenAsociados.jsx` (los dos chips), con `hooks/useAsociadosDeOrden.js` (cotizaciones y órdenes de compra de la OT). Reemplazan a `OrdenCotizaciones.jsx` y `useCotizacionesDeOrden.js` (borrados); `OrdenTrabajo.jsx` sigue en 384 líneas.
- **Prueba (MySQL, Chrome):** una OT con 4 OC y 1 cotización asociadas muestra los dos chips con su contador; el chip de OC abre «Editar Orden de Compra · asociada a OT N° 02800» y Cancelar vuelve a la OT; el chip de cotización sigue abriendo la cotización. ESLint (`no-undef`) y build sin errores.
- **Pendiente (opcional, no pedido):** punto «Con OC» en la lista de OT (como el de «Cotizado»).
- **Cómo era antes y cómo volver:** antes la OT solo mostraba el chip de cotizaciones. `git checkout 8ce6b76 -- frontend/src` y borrar los 3 archivos nuevos de arriba.

### v2.253: «Favor facturar a» de la OC con la Ciudad otra vez como campo — publicada el 2-dic-2026 (reemplazada por v2.254)

**Qué cambia:** en v2.252 la ciudad había quedado solo dentro de la dirección; ahora vuelve como campo **Ciudad**, al lado de la **Dirección** (que muestra la calle sin repetir la ciudad). El recuadro queda: **RUT | Razón social**, **Giro**, **Dirección | Ciudad**, **Email | Teléfono**, con las segundas columnas alineadas. Solo `utils/ordenCompraDoc.js`. Verificado con un PDF real.
- **Cómo volver:** `git checkout 1985ee4 -- frontend/src/utils/ordenCompraDoc.js` (deja v2.252).

### v2.261: sello del informe separado de la línea de firma — publicada el 3-dic-2026

**Qué cambia:** en el PDF del Informe Técnico, el sello automático quedaba pegado a la línea de la firma; ahora flota unos 6 mm por encima (`.firma .sello-pos`, `top: -34mm`, y el bloque de firma baja 4 mm). Solo CSS en `utils/informeDoc.js`. Si se quiere más cerca o más lejos, se cambia ese `top`.
- **Cómo volver:** `git checkout 35c3acf -- frontend/src/utils/informeDoc.js`.

### Cómo eliminar un campo (columna) de la base — regla para las dos ramas

Ejemplo real: el campo «Uni.» de la Orden de Compra (v2.263). Lo normal es hacerlo en **dos tiempos**, para no romper la web mientras se despliega:
1. **Quitar el campo del código** (formulario, PDF, rutas del servidor, lista `CAMPOS`/`columnasItems` y `crear_tablas.sql`) y publicar como siempre (`deploy/cloud` y luego `main`). **Neon no necesita nada:** el código nuevo deja de leer y escribir la columna, que queda vacía y sin uso, y no molesta. Así se publicó v2.263, sin SQL de Neon.
2. **Borrar la columna después (opcional, solo con el código nuevo ya desplegado en Render):** en el SQL Editor de Neon `ALTER TABLE ordenes_compra_items DROP COLUMN IF EXISTS unidad;` y, para el MySQL local, `ALTER TABLE ordenes_compra_items DROP COLUMN unidad;`. **Nunca antes de desplegar:** el servidor viejo todavía escribe esa columna y daría error 500 al guardar una orden de compra. **Es irreversible:** se pierden los datos de esa columna (en `unidad` no hay datos útiles: el campo estaba vacío o en «UN»). Si no hay apuro, conviene dejarla: no cuesta nada.
3. **Agregar** una columna es al revés: primero el SQL en Neon y después el código (como en Informes y Orden de Compra).

**Hecho el 4-dic-2026:** la columna `unidad` de `ordenes_compra_items` ya fue borrada en Neon (por el dueño) y en el MySQL local, con Render sirviendo v2.263 o posterior. Ninguna base la tiene ya, igual que `crear_tablas.sql`.

### v2.284: colores en un solo lugar, paso 4 de la auditoría — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; el aspecto no cambia ni un píxel; versión anterior publicada: `30f7a52` en `main` y `28a9a88` en `deploy/cloud`)

**Qué había:** unos 200 colores `#hex` escritos a mano en los estilos (`tablas.css` 43, `Clientes.css` 26…) y en los componentes (`#B45309`, `#DC2626`, `#0D9488`…), la lista de módulos con sus colores copiada en `Home.jsx` y en `menuModulos.js`, y ~57 colores repetidos dentro de los PDF. **Cómo quedó:** (1) **la paleta completa vive en `:root` de `styles/base.css`** (las variables que ya existían más 46 nuevas con el valor exacto: `--white`, `--teal`, `--danger-strong`, `--warning-dark`, `--surface-soft`, `--slate-700`…; el degradado ahora usa `--primary` y `--accent`) y los 196 colores de los estilos y de los componentes pasaron a `var(--…)`; (2) **`utils/menuModulos.js` es la única lista de módulos**: suma `fondo` (color suave del círculo) y `desc` y la pantalla de inicio arma sus tarjetas desde ahí (se borró la lista copiada de `Home.jsx`); (3) **`utils/pdfColores.js` (`PDF_COLOR`)** centraliza los 29 colores de los 4 PDF (cada PDF es un HTML aparte que no hereda las variables CSS). **Único color que se queda escrito:** el blanco del `<canvas>` de las miniaturas de los adjuntos (`utils/adjuntos.js`): un canvas no entiende `var()`. **Para un color nuevo:** agregarlo a `:root` y usar `var(--nombre)`; nunca escribir `#…` en un componente. **Probado:** 34 capturas de pantalla (login, inicio y las 9 listas en escritorio y celular, 8 formularios nuevos, la OT con documentos asociados, un menú «Acciones», una confirmación y un aviso) **idénticas byte a byte** antes y después, y el HTML de los 4 PDF (6 casos, con la OT de garantía y la mínima) **igual** antes y después. **Cómo volver:** `git revert` del commit de la v2.284.

### v2.340: «Duplicar» en las Acciones de las órdenes de compra sueltas — PUBLICADA EL 30-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon, sin cambios en el servidor)

**Qué es:** lo mismo que la v2.333 para cotizaciones, ahora en la **Orden de Compra**. En el menú **Acciones** de una OC **suelta (sin OT asociada)** aparece **«Duplicar»**: abre una OC **nueva** con los mismos datos (proveedor con su vínculo, contacto, dirección, condición, centro de costo, tipo de compra, glosa e ítems). **No aparece en las OC ligadas a una OT.**

- **Folio:** lo asigna el servidor al pulsar Guardar; el aviso al abrir dice cuál será («Orden de compra duplicada. Su folio será el N° 4802 (se asigna al guardar). Modifique lo que necesite y guarde.»); cancelar no gasta folio. Usa la misma ruta `GET /api/ordenes-compra/siguiente-folio` que ya existía (la creó la v2.333 en el código común de los documentos).
- **Qué se reinicia:** emisión = hoy; «válido hasta» con los mismos días de validez; ejecutivo = quien duplica; sin OT; y **el estado vuelve a PENDIENTE** (la copia no hereda «APROBADA», «RECIBIDA» ni «ANULADA»).
- **Código:** `copiaDeDocumento` y `avisoDuplicado` (nuevos en `utils/documentoFormato.js`) son lo común de cotización y OC (la v2.333 ya los tenía repetidos dentro de la cotización: se unificó, sin cambiar su comportamiento); `ordenCompraDuplicada` en `utils/ordenCompraFormato.js` (lo común + estado PENDIENTE); `pages/OrdenCompra.jsx` pasa `duplicar`, el texto del aviso y `onDuplicar` al listado. El resto (el menú, `DocumentoLista`, `duplicarDocumento`) ya servía.
- **Prueba (MySQL temporal + Chrome, usuario técnico):** la OC suelta muestra «Duplicar», la ligada a una OT no; el formulario abre como «Nueva Orden de Compra» con los 6 ítems, el aviso con el folio 4802 y el estado en PENDIENTE (el original estaba APROBADA); cancelar no crea nada; se borran 4 ítems y se guarda: nueva OC con el folio anunciado, 2 ítems, mismo proveedor, glosa, centro de costo y tipo de compra (EXENTA), ejecutivo de quien duplicó y sin OT; la original queda intacta; **la cotización sigue duplicando igual** (6 ítems y aviso con folio); en el celular también aparece. **15 de 15.** Lint 0 y build sin errores.
- **Cómo volver / sacarlo solo:** etiquetas `respaldo-antes-duplicar-oc` (en `main`) y `respaldo-nube-antes-duplicar-oc` (en `deploy/cloud`), o `git revert` del commit «v2.340» (es uno solo; deja la cotización como estaba).

### v2.339: CSS que no depende del orden de carga en 4 reglas — solo local (solo frontend; sin cambio visual)

**Qué es:** segundo tramo de la limpieza de CSS. Un análisis de todas las reglas con el mismo selector repetido en varios archivos encontró que **solo 4 tienen valores distintos entre archivos** (las demás 30 repetidas tienen los mismos valores, no hacen daño). En esas 4 mandaba el archivo que se cargara último; se dejó **un solo valor por regla, el que ya estaba mandando**, así que **no cambia nada en pantalla**:
- `.filters-content` (barra de filtros): quedó definida solo en `cabecera.css` (relleno 12 px, espacio 12 px). Se quitó la copia de `filtros.css` (10 px) y las reglas de rejilla de `filtros.css`, `responsive-movil.css` y `responsive-escritorio.css`, que no hacían efecto porque la barra es `display: flex`.
- `.data-card-header`: `padding-bottom` queda en 10 px (el de `responsive-escritorio.css`); se quitó el de 12 px de `clientes-componentes.css`.
- `.cards-table` en celular: queda `display: block` (`responsive-movil.css`); se quitó el `display: flex` que ya no mandaba.
- **Prueba:** 2 compilaciones de producción (antes y después) y **22 capturas comparadas píxel a píxel: 22 de 22 idénticas, sin errores en consola**.

**Hallazgo (para dividir las pantallas más adelante): las pantallas dependen de CSS que importa otra pantalla.** Con la carga por pantallas (`React.lazy`) probada otra vez sobre este CSS, las diferencias bajaron de 17 a 12 capturas, pero quedan por causas más profundas: las listas de **Contactos, Direcciones y Equipos** (y OC, Cotizaciones, Informes) se ven con las celdas de la tabla a la izquierda y sin el estilo de siempre porque ese estilo está en `clientes-componentes.css`, que **solo importa `Clientes.jsx`**; y los botones de la ficha de Equipos salen sin estilo. Hoy funciona porque todo el CSS se carga junto. Para poder dividir las pantallas, cada componente debería importar el CSS que usa. **No se aplicó** la carga por pantallas: el beneficio (JavaScript inicial de 514 a 217 kB) es chico para una red local y el riesgo de descuadrar pantallas es alto. Queda anotado en `docs/MEJORAS_FUTURAS.md`.
- **Cómo volver:** `git revert` del commit «v2.339».

### v2.338: CSS sin clases muertas — solo local (solo frontend; sin cambio visual)

**Qué es:** primer tramo de la limpieza de CSS acordada (código, rendimiento, CSS y consultas; sin módulos nuevos). Se quitaron de `styles/*.css` las reglas que usan **24 clases que ningún archivo del programa usa**: `action-buttons`, `badge-garantia`, `badge-no-garantia`, `cf-codigo`, `ef-code`, `ef-ins` (y `-item`, `-del`), `ef-sc` (y `-dd`, `-item`, `-ok`), `equipos-asociados`, `form-grid`, `form-group`, `mop-fijo`, `mop-una-col`, `of-check--contactos`, `of-check--direcciones`, `of-chk`, `of-contacto-grid`, `page-content`, `sucursal-card` y `user-info` (restos de pantallas anteriores). Son **77 selectores** en 8 archivos; **−6,9 kB de CSS fuente** (el CSS compilado que baja el navegador pasa de 57.016 a 51.588 bytes, −9,5 %).

- **Cómo se verificó (sin cambio visual):** se compilaron dos versiones de producción (antes y después) y se compararon **22 capturas píxel a píxel** (Inicio, las 9 pantallas de módulos, OT, Cotización y OC editadas, fichas nuevas de Cliente, Contacto, Equipo y OT, y 5 vistas de celular a 375 px): **22 de 22 idénticas, sin errores en consola**.
- **Una trampa que apareció (y quedó corregida antes de guardar):** una primera pasada quitó también `cf-sub`, y la ficha del cliente quedó con los botones apilados. **Esa clase se arma en el código** (`AccionesFicha.jsx` usa `${clase}-sub`, `${clase}-btn-c|s|p` con `cf` y `ef`) y por eso no aparece al buscar el texto. Antes de borrar una clase de CSS hay que revisar también las que se construyen con `${...}` (`cf-sec-${tipo}`, `aviso--${tipo}`, `${clase}-sub`…). Las **clases-utilidad que `AGENTS.md` recomienda reutilizar** (`cf-r3`, `of-r2`, `cf-btn-s`, `ef-btn-a`…) **no se tocaron**, aunque hoy ninguna pantalla las use.
- **Otra trampa:** el primer script usaba expresiones regulares sobre el texto del selector y borró `.of-form-grid` (la regla `.form-grid` sin el prefijo `of-` coincidía con `-form-grid`): las pantallas se rompían en una sola columna. La comparación de capturas lo detectó. El script definitivo compara **nombres de clase exactos**.
- **Cómo volver:** `git revert` del commit «v2.338».

### v2.337: revisión automática del código con ESLint (`npm run lint`) — solo local (solo herramientas de desarrollo; no cambia el programa ni la base)

**Qué es:** el build de Vite **no detecta** nombres sin definir ni variables sin usar (ya pasó con `toUpper` y con `setMostrarCotizacionesAsociadas`). Se instaló **ESLint** en el frontend como dependencia de desarrollo y se dejó configurado: `cd frontend && npm run lint`.

- **Qué revisa** (`frontend/eslint.config.js`): errores (`no-undef`, `react/jsx-no-undef`, reglas de hooks) y avisos (variables e imports sin usar, dependencias de `useEffect`).
- **Resultado (151 archivos del frontend): 0 errores y 0 avisos.** Al inicio eran 0 errores y 7 avisos. Se corrigió 1 (import sin uso de `upperInput` en `DocEjecutivoCondiciones.jsx`) y se ajustó la regla para no avisar de `const { adjuntosAntiguos, ...datos } = orden` en `validarOrden.js` (quitar un campo del cuerpo es a propósito). Los otros 5 avisos eran dependencias de `useEffect` (`ClienteFormulario.jsx`, `AdjuntoVisor.jsx`, `useAdjuntosOrden.js`, `useOrdenDesdeNavegacion.js`, `usePaginacion.js`): se revisaron uno a uno y **todos son a propósito** (depender del objeto `clienteEditando`; recargar el adjunto solo al cambiar su id; no repetir la carga porque `alMigrar` es una función nueva en cada render; procesar lo que viene de otra pantalla una sola vez; usar la lista de filtros como lista de dependencias). Cambiarlos habría alterado cuándo corren los efectos, así que **solo se les puso un comentario con la razón y `eslint-disable-next-line`**: el programa se comporta igual y cualquier aviso nuevo se notará.
- **Backend (revisado una vez, sin dejar configuración):** 49 archivos de la versión MySQL (`main`): 0 problemas. 49 de la versión PostgreSQL (`deploy/cloud`): 1 aviso de `no-control-regex` en `routes/respaldo.js` (quita el carácter NUL del texto, que PostgreSQL no acepta: es a propósito).
- **Cambios en `package.json` / `package-lock.json`:** solo 5 dependencias de desarrollo nuevas (`eslint`, `@eslint/js`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `globals`) y el script `lint`. Ninguna dependencia del programa cambió de versión (React, Vite, axios, router y lucide quedan igual; solo dos paquetes internos de axios subieron un parche: `es-object-atoms` 1.1.1 → 1.1.2 y `hasown` 2.0.2 → 2.0.4). **El paquete que se copia al cliente no cambia** (la `dist` sale igual; ESLint no viaja).
- **Cómo usarlo:** correr `npm run lint` antes de subir un cambio de frontend, junto con el build. Los errores («error») se corrigen siempre; los avisos son código para ordenar.
- **Cómo volver:** `git revert` del commit «v2.337» (quita ESLint y su configuración).

### v2.336: «Valor UF hoy» en el encabezado de Cotizaciones — PUBLICADA EL 29-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué es:** la pantalla de Cotizaciones (lista y formulario) muestra **«Valor UF hoy: $41.662,42»** en el encabezado azul, **al final, después del botón «Cerrar Sesión»**, igual al que ya tiene el Inicio. Las demás pantallas no cambian.

- **Código:** `HeaderModulo.jsx` recibe una prop opcional `extra` que dibuja al final del menú; `pages/Cotizaciones.jsx` le pasa `<ValorUF />` (el mismo componente del Inicio, `components/inicio/ValorUF.jsx`, que usa `GET /api/indicadores/uf` de la v2.328: no hace falta cambiar el servidor).
- **Sin internet / sin valor:** no se muestra nada (igual que en el Inicio).
- **Dónde queda:** en pantallas anchas (1920 px) va en la misma fila, a la derecha de «Cerrar Sesión»; en pantallas más angostas (por ejemplo 1366 px, donde el menú ya llena la fila) baja a una línea propia al final, a la derecha. En el celular va tras el último botón.
- **Prueba (Chrome):** visible en Cotizaciones a 1920, 1366 y 375 px y sin desborde horizontal; ausente en Orden de Compra y Clientes (sin cambios). 10 de 10 comprobaciones. Build sin errores.
- **Cómo volver:** `git revert` del commit «v2.336».

### v2.335: los dos «Registrar» de Buscar Contacto y Buscar Dirección ya no se salen del recuadro en la web — PUBLICADA EL 29-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Problema (dueño, 29-dic-2026):** en la versión **web**, cuando en Cotización, Orden de Compra (y OT) aparecen a la vez el botón «Registrar» de «Buscar Contacto» y el de «Buscar Dirección», el segundo se salía del recuadro azul. Pasaba también en una cotización nueva. En la v2.334 solo se había arreglado el celular.

- **Causa:** las columnas `1fr` de la grilla del formulario (`.of-form-grid`) no bajan del ancho mínimo de su contenido; dos buscadores con su botón ensanchaban la grilla (a 1366 px el segundo botón terminaba 22 px fuera: derecha en 631 px contra un recuadro que termina en 609 px).
- **Arreglo:** una regla en `styles/ordenes-componentes.css`: `.of-form-grid > * { min-width: 0; }`, para que cada celda pueda achicarse a su columna. La v2.334 hacía algo parecido solo para el celular; esta cubre todos los anchos.
- **Prueba (Chrome):** a 1920, 1366 y 1100 px los dos «Registrar» quedan dentro del recuadro en Cotización (derecha en 603 px contra 609 px de recuadro a 1366 px) y en la Orden de Compra; a 375 y 320 px sin desborde en OT, Cotización y OC. Comparación píxel a píxel de OT y Cotización a 1366 px: lo único que cambia es la fila de esos dos buscadores; el listado de OT y el resto quedan iguales.
- **Cómo volver:** `git revert` del commit «v2.335».

### v2.334: «Registrar» de Buscar Contacto y Buscar Dirección alineados en el celular — PUBLICADA EL 29-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Problema (dueño, 29-dic-2026):** en el celular, en los formularios de OT, Cotización, OC e Informe, los botones **Registrar** de «Buscar Contacto» y «Buscar Dirección» se salían del recuadro azul (quedaban cortados a la derecha) y se veían descuadrados.

- **Causa:** la grilla de una columna del formulario (`.of-form-grid`, `styles/ordenes-componentes.css`) era `1fr`, que se ensancha con el contenido; el buscador (de 326 px) quedaba más ancho que su recuadro (303 px). Ahora es `minmax(0, 1fr)`.
- **Alineación:** en el celular, «Registrar» / «Editar» de esas dos filas tienen la altura del campo (44 px) en vez de 24 px (`styles/OrdenTrabajo.css`, solo `@media (max-width: 768px)`).
- **Prueba (Chrome a 375 y 320 px):** los dos botones quedan dentro del recuadro, a la misma altura que su campo; sin desborde a 320 px en OT y Cotización; las medidas de escritorio no cambian (reglas solo ≤768 px).
- **Cómo volver:** `git revert` del commit «v2.334».

### v2.333: «Duplicar» en las Acciones de las cotizaciones sueltas — PUBLICADA EL 29-DIC-2026 en `main` y `deploy/cloud` (backend y frontend, sin SQL de Neon)

**Qué es:** en el menú **Acciones** de una cotización **suelta (sin OT asociada)** aparece **«Duplicar»** (icono de copiar, en el rosado del módulo). Abre una cotización **nueva** con los mismos datos del original (cliente con su vínculo, contacto, dirección, condición, glosa e **ítems**); se borran los ítems que no sirven y se guarda. **Solo cotizaciones sueltas:** no aparece en las ligadas a una OT, ni en la Orden de Compra ni en el Informe. En el celular el menú es el mismo.

- **Folio:** el folio nuevo lo asigna el servidor **al pulsar Guardar** (como toda cotización nueva); **cancelar no gasta un folio**. Al abrir la copia, un aviso dice cuál será: «Cotización duplicada. Su folio será el N° 3806 (se asigna al guardar). Modifique lo que necesite y guarde.» El número sale de la ruta nueva `GET /api/cotizaciones/siguiente-folio` (con sesión; `routes/documentoComercial.js`, la misma regla de numeración del servidor, y también la tienen la OC y el informe); si no se puede consultar, el aviso sale sin número. Si otro usuario guarda una cotización en ese momento, el folio real puede ser el siguiente.
- **Qué se reinicia en la copia:** emisión = hoy; «válido hasta» = los mismos días de validez que tenía el original (vacío si no tenía); ejecutivo = quien duplica; sin OT. La original no se toca.
- **Código (frontend y una ruta de lectura nueva; sin cambios de base):** `MenuAcciones.jsx` (prop `onDuplicar`), `DocumentoLista.jsx` (la pasa solo a las filas sin `orden_id`), `useDocumentoFormulario.js` (`duplicarDocumento`, reutiliza `abrirConDatos`), `useCotizacionFormulario.js` y `pages/Cotizaciones.jsx` (la conectan), `utils/cotizacionFormato.js` (`cotizacionDuplicada`) y `utils/fechas.js` (`diasEntre`, `sumarDias`). Sin clases CSS nuevas (usa la `cotizacion` del menú).
- **Prueba (MySQL temporal + Chrome, usuario técnico):** la suelta con 10 ítems muestra «Duplicar»; la ligada a una OT y la Orden de Compra no; el formulario abre como «Nueva Cotización» con los 10 ítems, el cliente y el aviso; cancelar no crea nada; se borran 8 ítems y se guarda: nueva cotización con folio siguiente, 2 ítems, mismo cliente, glosa y vínculo, ejecutivo de quien duplicó, sin OT y emisión de hoy; la original queda con sus 10 ítems; en el celular (375 px) también aparece. 15 de 15 comprobaciones. Fechas: 15 días de validez + hoy → 13-01-2027 (probado). Build sin errores.
- **Para el cliente (si se copia):** `backend\routes\documentoComercial.js` y la `dist` nueva, y reiniciar con `schtasks`.
- **Cómo sacar SOLO el duplicar (quedó en un commit aparte, publicado así):** `main` `b640d81` y `deploy/cloud` `ccbd7c4` («v2.333»). Las v2.334 y v2.335 (arreglos de «Registrar», no tienen que ver con el duplicar) quedan después y se conservan: `git revert --no-commit -X ours b640d81` (en `main`) o `git revert --no-commit -X ours ccbd7c4` (en `deploy/cloud`) y luego `git commit`; `-X ours` por si choca el texto de `CAMBIOS.md`, que después hay que retocar a mano. Sin ese commit desaparecen «Duplicar», la ruta `GET /siguiente-folio` y `duplicarDocumento`. Orden de publicación al sacarlo: `deploy/cloud` primero y `main` después. Etiquetas con el punto exacto anterior (ya subidas a GitHub): `respaldo-antes-duplicar` (en `main`) y `respaldo-nube-antes-duplicar` (en `deploy/cloud`).

### v2.332: versión móvil alineada (Inicio, lista de OT, formularios, ítems y paginación) — PUBLICADA EL 29-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Pedido del dueño (29-dic-2026):** en el celular había cosas desalineadas y botones distintos; **no tocar la versión web**. Todo se hizo **solo dentro de `@media (max-width: 768px)`** y reutilizando las clases que ya existen.

- **Inicio:** «HLS Soluciones» en una sola línea y «Valor UF hoy» debajo, alineada a la izquierda (antes el título se partía en dos y la UF quedaba al lado, desalineada) — `styles/responsive-movil.css`.
- **Lista de OT:** el botón **Limpiar** ocupa todo el ancho como en las demás listas (arrastraba el margen izquierdo de escritorio) — `styles/ordenes-componentes.css`.
- **Paginación:** en el celular ahora se ven los **números de página** (antes solo ‹ ›), centrados y con botones de 34 px — `styles/responsive-movil.css` (`Pagination.jsx` ya los generaba; el CSS los ocultaba).
- **Formulario de OT:** «Buscar por Modelo» y **Guía / Factura** se salían de la pantalla (la grilla de una columna era `1fr` y se ensanchaba con el contenido; ahora `minmax(0, 1fr)`); el botón Registrar/Editar queda a todo el ancho y Guía y Factura en una fila de dos mitades — `styles/OrdenTrabajo.css`.
- **Buscadores de cliente / proveedor / modelo (OT, Cotización, OC, Informe):** misma altura de 44 px que los demás campos y con espacio a la derecha para que el ícono ▾ no tape el texto.
- **Encabezado azul de los formularios (OT, Cotización, OC, Informe):** título arriba, insignias («Asociado a OT», «Ejecutivo», «Técnico») alineadas a la izquierda una bajo otra y el botón de cerrar a la derecha.
- **Ítems de Cotización y OC (`DocItemCard.jsx`):** ahora cada ítem muestra «Ítem N» con el basurero arriba, SKU y «Desc.», Detalle a todo el ancho y **Cant. / Neto / Descuento / Total en una sola fila alineada** (antes se partían y el Detalle se cortaba). Solo se agregaron clases (`di-*`) al marcado; los estilos de escritorio no cambian.
- **Prueba (Chrome a 375 px y 320 px, datos con cliente vinculado):** ninguna pantalla se desborda (Inicio, OT lista/editar, Cotización, OC, Informe, Clientes, Contactos, Equipos, Usuarios; en 320 px solo la tabla de vínculos de la ficha del cliente tiene su scroll interno de siempre). **Escritorio: capturas a 1366 px antes y después, píxel a píxel idénticas** (Inicio, lista de OT, y OT, Cotización y OC editadas).
- **Cómo volver:** `git revert` del commit «v2.332».
- **Para el cliente:** recompilar la `dist` y copiarla (solo frontend) y que cada usuario refresque con Ctrl+F5.

### v2.331: nombre del cliente en una sola línea en los PDF de OT, cotización y OC — PUBLICADA EL 28-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué es:** el nombre del cliente (por ejemplo «AGENCIA DE ADUANAS HERNAN TELLERIA») salía partido en dos líneas en el PDF de la **OT** y de la **cotización**. Ahora cabe en una sola línea; si el nombre es mucho más largo, baja a una segunda línea como antes. La **Orden de Compra** ya lo mostraba en una línea (su Razón social ya tenía ese ancho), así que no cambió.

- **OT (`utils/ordenTrabajoDoc.js`):** «Cliente» ocupa 2 de las 3 columnas (antes 1) y el RUT queda en la tercera; el ancho del campo pasa de 204 a 438 px.
- **Cotización (`utils/cotizacionDoc.js`):** «Cliente» y «RUT» van en una fila propia de ancho completo (`1fr` + `30mm`, igual que la Razón social de la OC); el ancho pasa de 187 a 261 px.
- **Prueba (Chrome, PDF generado con el nombre de 34 y de 54 letras):** con 34 letras las tres quedan en 1 línea (antes la OT y la cotización tenían 2); con 54 letras la OT cabe en 1 línea y la cotización y la OC bajan a 2. Revisadas las capturas de la OT y la cotización. Build sin errores.
- **Cómo volver:** `git revert` del commit «v2.331».

### v2.330: más espacio para el nombre del cliente en la lista de OT — PUBLICADA EL 28-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué es:** en la lista de Órdenes de Trabajo (el mantenedor) la columna **Cliente** es más ancha y el nombre largo **baja a una segunda o tercera línea** en vez de cortarse con «…». No se quitó ningún campo: siguen todas las columnas. Las otras columnas (Equipo, Técnico…) se angostan un poco para dar ese espacio; el Equipo, que ya se cortaba con «…», se corta un poco antes.

- **Código:** clase `col-cliente` (th y td de Cliente en `components/ordenes/OrdenLista.jsx`) y su regla en `styles/ordenes-componentes.css`, junto a `col-cot-dot` (ancho máximo 340 px; 190 px entre 769 y 1100 px y 130 px entre 769 y 850 px, los mismos tramos de las celdas compactas de `tablas.css`, para que «Acciones» no se corte). Las tarjetas del celular no cambian (ya muestran el nombre completo).
- **Prueba (Chrome, 5 OT con nombres de hasta 71 letras):** a 1366 px y a 1024 px ningún nombre queda cortado y la tabla no desborda; antes 3 de 5 se cortaban.
- **Cómo volver:** `git revert` del commit «v2.330».

### v2.329: «Cant.» y su valor centrados en el PDF de la cotización — PUBLICADA EL 28-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué es:** en la tabla de ítems del PDF de la **cotización**, el encabezado «Cant.» y la cantidad (por ejemplo 1) quedan **centrados** entre sí (antes iban a la derecha). La Orden de Compra comparte la misma tabla y **no cambia** (sigue a la derecha).

- **Código:** una regla en los estilos propios de `utils/cotizacionDoc.js` (`table.items … :nth-child(3) { text-align: center; }`); la tabla común de `pdfDocumento.js` no se tocó.
- **Prueba:** PDF de la cotización con cantidades 1 y 12: encabezado y valores centrados con la misma línea central (diferencia 0 px); la OC sigue alineada a la derecha. Build sin errores.
- **Cómo volver:** `git revert` del commit «v2.329» (o borrar esas 2 líneas de `cotizacionDoc.js`).

### v2.328: «Valor UF hoy» en el encabezado del Inicio — PUBLICADA EL 28-DIC-2026 en `main` y `deploy/cloud` (backend y frontend, sin SQL de Neon)

**Qué es:** el encabezado de la pantalla de inicio muestra **«Valor UF hoy: $41.654,38»** (la fecha del valor sale al pasar el cursor). Si no hay internet y el servidor no tiene un valor guardado, **no se muestra nada** (sin error ni hueco).

- **Cómo funciona:** el servidor consulta la UF y la guarda en memoria hasta que cambie el día en Chile; el navegador se la pide a nuestro servidor (`GET /api/indicadores/uf`, exige sesión), así los usuarios no golpean la fuente externa. Fuentes, en orden: `https://valor-uf.cl/api/v1/uf/hoy.json` y, si falla, `https://findic.cl/api/uf`; ambas gratis y sin clave. Si todas fallan, entrega el último valor guardado (aunque sea de ayer) o 503. **El equipo servidor necesita internet** para traerla.
- **Archivos:** `backend/utils/valorUF.js` (fuentes y caché; para cambiar de fuente se edita `FUENTES`), `backend/routes/indicadores.js` (mismo archivo en `main` y `deploy/cloud`, no usa la base), registro en `server.js`; frontend `hooks/useValorUF.js`, `components/inicio/ValorUF.jsx` y `pages/Home.jsx`.
- **Prueba:** ruta sin token 401; primera llamada trae 41.654,38 y la segunda sale de la caché (3 ms); con `valor-uf.cl` caída usa findic; sin internet entrega el valor guardado y, sin valor guardado, `null`; Chrome: se ve en escritorio y a 375 px sin desborde, y sin dato no aparece nada. Build sin errores.
- **Para el cliente:** copiar `backend\routes\indicadores.js` (nuevo), `backend\utils\valorUF.js` (nuevo), `backend\server.js` y la `dist`, y reiniciar con `schtasks`.
- **Cómo volver:** `git revert` del commit «v2.328».

### v2.327: se quita «Tomar esta OT» y la firma «Técnico» del PDF de la OT lleva a quien imprime — PUBLICADA EL 28-DIC-2026 en `main` y `deploy/cloud` (backend y frontend, sin SQL de Neon)

**Por qué:** al cliente no le gustó el botón «Tomar esta OT». Pidió que, **al imprimir el PDF de la Orden de Trabajo, la firma «Técnico» lleve el nombre de quien imprime**. La Cotización, la Orden de Compra y el Informe **siguen con el ejecutivo guardado** en cada documento (decisión del dueño, 28-dic-2026).

- **Se quitó:** el botón «Tomar esta OT» (lista y formulario), `hooks/useTomarOrden.js`, `esDeOtroTecnico` y `mismoTecnico` de `utils/ordenFormato.js`, la opción `cancelar` de `avisos.confirmar` (solo la usaba ese flujo) y, en el servidor, `PATCH /api/ordenes/:id/tomar`, `GET /api/ordenes/:id/documentos` y `TABLAS_DOCUMENTOS` (`routes/ordenes.js`, MySQL y PostgreSQL). Ya no hay forma de cambiar el técnico de una OT guardada desde la pantalla.
- **Se agregó:** `generarHtmlOrdenTrabajo(orden, opciones, imprime)` y `piePagina(orden, imprime)` (`utils/ordenTrabajoDoc.js`); `ModalOpcionesPDF.jsx` pide el perfil de la sesión (`cargarPerfilSesion`) y se lo pasa. Si no hay perfil, sale el técnico guardado. **No hay línea «Impreso por»** y **lo guardado en la base no cambia**.
- **No se tocó (se conserva todo lo demás):** folios, Enter, la ñ, espaciado de los PDF (v2.325), solo el administrador elimina (v2.326, incluido el `adminOnly` del `DELETE` de `ordenes.js`), datos del equipo en la cotización, OC desde la OT, `cargarPerfilSesion` (también lo usa el ejecutivo de los documentos nuevos).
- **Prueba (MySQL temporal + Chrome):** OT y cotización creadas por Felipe e impresas por Roberto: la OT firma **Roberto Zuñiga** y la cotización sigue con **Felipe Caceres**; impresas por Felipe, ambas con Felipe; sin «Impreso por»; lo guardado no cambia. `PATCH /tomar` da 404. Solo el administrador elimina: 23 de 23. Build sin errores.
- **Cómo volver a tener «Tomar esta OT»:** `git revert` del commit «v2.327» (`git log --grep "v2.327"`); es un solo commit de código. Las etiquetas `respaldo-antes-quien-asigno` y `respaldo-nube-antes-quien-asigno` siguen existiendo.

### v2.326: solo el administrador puede eliminar en toda la aplicación — PUBLICADA EL 28-DIC-2026 en `main` y `deploy/cloud` (backend y frontend, sin SQL de Neon)

**Pedido del dueño (28-dic-2026):** el usuario técnico puede ver, editar y actualizar, pero **no eliminar** en ninguna parte; eliminar es solo del administrador.

**Qué se hizo:** (1) **Servidor** (MySQL y PostgreSQL): `adminOnly` en los `DELETE` de OT (`ordenes.js`), Cotización, OC e Informe (`documentoComercial.js`), Contactos, Direcciones y Adjuntos de la OT (`adjuntos.js`); Clientes, Equipos y Usuarios ya lo tenían. Un técnico recibe **403** y sin sesión **401**. (2) **Pantalla:** el menú «Acciones» estándar (`AccionesRegistro.jsx`) decide por el rol de la sesión (`esAdmin(parseToken().rol)`) y oculta «Eliminar» al técnico en todas las listas (`ListaRegistros.jsx` ya no fuerza `true`); el botón para quitar un adjunto de la OT (`OrdenAdjuntos.jsx`) también queda solo para el admin. **Quedan permitidos al técnico, a propósito:** borrar sus **notas de la agenda** (son personales) y **quitar un contacto o dirección de la ficha de un cliente** (es un vínculo, parte de editar; no borra el contacto ni la dirección).

**Pruebas:** MySQL y Chrome (23 de 23: el técnico recibe 403 al eliminar OT, contacto, dirección, cotización, OC, informe y adjunto, y el admin sí puede; el técnico sí ve y edita; en OT, Contactos y Cotizaciones el menú del técnico no trae «Eliminar» y el del admin sí) y PostgreSQL real (14 de 14).

**Para el cliente:** `frontend\dist` y los archivos `backend\routes\adjuntos.js`, `contactos.js`, `direcciones.js`, `ordenes.js` y `documentoComercial.js` (además de lo del lunes), con el reinicio por `schtasks`.

**Cómo volver a antes:** `git revert f35d595`.

### v2.325: la regla de espaciado de las tarjetas del PDF queda en un solo lugar — PUBLICADA EL 24-DIC-2026 en `main` y `deploy/cloud` (solo código, sin cambio visual; sin backend ni SQL de Neon)

**Qué había:** la regla `.sec { margin-top: 4.5mm; }` de la v2.319 estaba repetida en `utils/cotizacionDoc.js` y en `utils/ordenCompraDoc.js`.

**Qué se hizo:** pasa a la constante `ESTILOS_TARJETAS_CON_AIRE` de `utils/pdfDocumento.js` (junto a `ESTILOS_DOS_COLUMNAS`) y la usan los dos PDF. La OT y el Informe siguen con la separación común de 2,8 mm. Comprobado: el HTML de la cotización (con OT) y de la OC antes y después es **equivalente** (solo cambia el lugar de la regla), con la regla una sola vez en cada uno; el build compila.

**Para el cliente:** la misma `dist` del lunes (ya incluye esto).

**Cómo volver a antes:** `git revert 22e588b`.

### v2.324: el nombre del técnico ya no se normaliza en dos lugares — PUBLICADA EL 24-DIC-2026 en `main` y `deploy/cloud` (backend y frontend, sin SQL de Neon; mejora de la v2.321)

**Qué había:** el armado del nombre (mayúsculas y solo letras) estaba escrito en el servidor (`PATCH /api/ordenes/:id/tomar`) y en el frontend (`tecnicoDeSesion()`): si se cambiaba uno había que cambiar el otro.

**Qué se hizo:** el servidor guarda el nombre solo en **mayúsculas y sin espacios repetidos** (la convención del proyecto) y ya no filtra letras. El frontend compara con **`mismoTecnico(a, b)`** (`utils/ordenFormato.js`), que ignora cualquier diferencia de formato (mayúsculas, espacios, signos), y `esDeOtroTecnico()` la usa: da igual quién haya guardado el nombre (el formulario al crear la OT o el servidor al «tomarla»). `tecnicoDeSesion()` sigue siendo la única regla para el nombre de una OT nueva. Probado: comparación (5 de 5), MySQL y Chrome (12 de 12, y «Tomar esta OT» sigue sin aparecer en la OT propia) y PostgreSQL real (7 de 7).

**Para el cliente:** `frontend\dist` y `backend\routes\ordenes.js` (los mismos del lunes; ya incluyen esto).

**Cómo volver a antes:** `git revert e799e94`.

### v2.323: los PDF vuelven a llevar el nombre guardado y se quita «Impreso por» — PUBLICADA EL 24-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; deja sin efecto la parte de PDF de la v2.320 y la v2.321)

**Decisión del dueño (24-dic-2026):** el técnico y el ejecutivo se cambian **solo desde la OT** con «Tomar esta OT» (con traspaso opcional de los documentos, v2.322); **al imprimir se mantiene el nombre guardado**. Un documento ya enviado no cambia de nombre al reimprimirlo.

**Qué se hizo:** la firma «Técnico» del PDF de la OT vuelve a ser el técnico guardado (`generarHtmlOrdenTrabajo(orden, opciones)`; `ModalOpcionesPDF.jsx` ya no pide el perfil) y el Ejecutivo del PDF de Cotización, OC e Informe vuelve a ser el guardado (`hooks/useDocumentoPagina.js`). Se quitó la línea «Impreso por …». **Se mantiene** «Tomar esta OT» y el traspaso opcional de documentos (v2.321 y v2.322) y `utils/perfilSesion.js` (lo usa el ejecutivo de los documentos nuevos). Probado en Chrome: la OT y la cotización de Felipe impresas por Roberto salen con Felipe, sin «Impreso por» (7 de 7); el build compila.

**Para el cliente:** solo `frontend\dist` (ya con esto); `backend\routes\ordenes.js` sigue siendo el de la v2.322.

**Cómo volver a antes:** `git revert b7f4c96` (vuelve a «quien imprime» e «Impreso por»).

### v2.322: al tomar la OT, pasar también los documentos asociados (opcional) y punto de retorno de todo lo de «quién asignó» — PUBLICADA EL 24-DIC-2026 en `main` y `deploy/cloud` (probada por el dueño en su local; sin SQL de Neon; backend y frontend, sin SQL de Neon)

**Qué se hizo:** al pulsar «Tomar esta OT» (v2.321) la pantalla pregunta primero «La OT N° … pasará a nombre de X» y, **si la OT tiene informe, cotizaciones u órdenes de compra**, pregunta una segunda vez «Esta OT tiene 1 informe, 2 cotizaciones y 1 orden de compra. ¿Pasar también estos documentos a nombre de X?» con **«Sí, pasarlos»** o **«No, dejarlos»** (la OT se toma igual; por defecto no se tocan los documentos: cada uno conserva su ejecutivo). Servidor (`routes/ordenes.js`, MySQL y PostgreSQL): `GET /api/ordenes/:id/documentos` (conteos) y `PATCH /api/ordenes/:id/tomar` con `{ documentos: true }`, que además cambia `ejecutivo` y `ejecutivo_email` de las cotizaciones, órdenes de compra e informes vinculados por `orden_id` al nombre y email de quien toma (el usuario sale del token). El fono sigue siendo el de la empresa. `hooks/useTomarOrden.js` lleva el flujo; el diálogo `avisos.confirmar` acepta ahora `cancelar` (texto del botón).

**Pruebas:** MySQL y Chrome (12 de 12: conteos, 401, 404, «No» y «Sí», una OT sin documentos tiene una sola confirmación) y PostgreSQL real (7 de 7).

**Punto de retorno — cómo volver a antes de TODO lo de «quién asignó»** (v2.320 «el PDF lleva a quien imprime», v2.321 «Tomar esta OT» e «Impreso por», v2.322 este cambio). Se dejaron etiquetas en el último commit anterior: `respaldo-antes-quien-asigno` (en `main`, `726520c`) y `respaldo-nube-antes-quien-asigno` (en `deploy/cloud`, `c962ca2`). Para deshacerlo con un solo commit, en cada rama:
- `main`: `git revert --no-commit -X ours e094b32 4e064ae 03aea52` y luego `git commit -m "Revierte lo de quien asigno"` (los tres commits de código, del más nuevo al más viejo; `-X ours` es necesario porque esos commits también tocaron `CAMBIOS.md` y `AGENTS.md`: así se conservan los documentos actuales y el código vuelve exactamente al de la etiqueta; comprobado con una prueba en seco el 24-dic-2026, sin conflictos). Después hay que quitar a mano de `CAMBIOS.md` y `AGENTS.md` lo que describe esas funciones.
- `deploy/cloud`: `git revert --no-commit -X ours cecfd69 98831b8 30aebe3` y `git commit` (también comprobado sin conflictos).
- O, sin revertir commit por commit: `git diff respaldo-antes-quien-asigno HEAD -- frontend backend` muestra todo lo que cambió y `git checkout respaldo-antes-quien-asigno -- frontend backend` lo restaura (los archivos nuevos, `hooks/useTomarOrden.js` y `utils/perfilSesion.js`, se borran aparte).
Si ya se publicó, revertir implica publicar el commit de reversión (`deploy/cloud` primero) y copiar al cliente la `dist` y `routes/ordenes.js` otra vez. Las etiquetas se suben a GitHub solo junto con la orden «sube».

**Para el cliente:** `frontend\dist` y `backend\routes\ordenes.js` a `C:\HLS\backend\routes\`, y reiniciar con `schtasks` (sin reiniciar el PC).

**Cómo volver a antes (solo esta versión):** `git revert e094b32` (y `cecfd69` en `deploy/cloud`).

### v2.321: «Tomar esta OT» y la línea «Impreso por …» en el PDF de la OT — PUBLICADA EL 24-DIC-2026 en `main` y `deploy/cloud` (probada por el dueño en su local; sin SQL de Neon; backend y frontend, sin SQL de Neon)

**Para qué:** si Felipe creó una OT y otro usuario (cualquiera) la toma, el técnico debe pasar a ser él, y el papel debe dejar constancia de quién lo imprimió. La firma «Técnico» del PDF ya sale con quien imprime (v2.320).

**Qué se hizo:** (1) **Acciones → «Tomar esta OT»** (en la lista y en el menú «Más» del formulario): aparece solo si el técnico guardado es otro (`esDeOtroTecnico`, `utils/ordenFormato.js`); pide confirmación y llama a **`PATCH /api/ordenes/:id/tomar`** (`routes/ordenes.js`, MySQL y PostgreSQL), que toma al usuario **del token** (nunca del cuerpo), arma el nombre como `tecnicoDeSesion()` y actualiza `tecnico_asignado`; 401 sin sesión y 404 si la OT no existe. La acción vive en `hooks/useTomarOrden.js`; la página refresca el listado y la cabecera. (2) El pie del PDF de la OT lleva **«Impreso por Nombre · dd/mm/aaaa hh:mm»** (hora de Chile) junto a la firma.

**Importante:** el encabezado «Técnico: …» del formulario muestra siempre el técnico **guardado** de la OT (en una OT nueva, el usuario de la sesión), no el de quien la está mirando; para cambiarlo se usa «Tomar esta OT».

**Pruebas:** MySQL y PostgreSQL reales (401, 404, cambio de técnico, la otra OT no cambia) y Chrome (el ítem no aparece en la OT propia y sí en la ajena; al tomarla la lista muestra al técnico nuevo; el PDF impreso por Felipe trae su firma y «Impreso por Felipe Caceres»): 13 de 13 en MySQL y 5 de 5 en PostgreSQL.

**Para el cliente:** `frontend\dist` **y** `backend\routes\ordenes.js` a `C:\HLS\backend\routes\`, y reiniciar con `schtasks` (sin reiniciar el PC).

**Cómo volver a antes:** `git revert` del commit de la v2.321.

### v2.320: el PDF lleva el nombre de quien lo imprime (no de quien creó el documento) — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué pasaba:** si Felipe creaba una OT o una cotización y Roberto la imprimía con su cuenta, el PDF seguía diciendo Felipe: la firma «Técnico» de la OT sale de `tecnico_asignado` y el «Ejecutivo» de Cotización, Orden de Compra e Informe sale de lo guardado al crear.

**Qué se hizo:** al **generar el PDF**, el nombre sale de la sesión de quien imprime. **OT:** la firma «Técnico» (`generarHtmlOrdenTrabajo(orden, opciones, imprime)` en `utils/ordenTrabajoDoc.js`; `ModalOpcionesPDF.jsx` pide el perfil al generar; si no hay perfil, cae al técnico asignado). **Cotización, OC e Informe:** los tres imprimen con `hooks/useDocumentoPagina.js`, que ahora reemplaza `ejecutivo` y `ejecutivo_email` por los de quien imprime (en la OC es «Ejecutivo comprador»; el fono sigue siendo el de la empresa). **Lo guardado no cambia:** la OT conserva su técnico asignado y el documento a quien lo creó; solo cambia el papel. Nueva `utils/perfilSesion.js` (`cargarPerfilSesion`: GET `/api/auth/perfil`, con el token como respaldo, en memoria por sesión), extraída de `useDocumentoFormulario.js`, que ahora la usa (sin cambiar su comportamiento).

**Pruebas (Chrome, base temporal):** OT y cotización creadas por Felipe; impresas por Roberto salen con «ROBERTO ZUÑIGA» y sin Felipe; impresas por Felipe salen con Felipe; lo guardado sigue siendo Felipe. 7 de 7 bien; el build compila.

**Para el cliente:** reemplazar `C:\HLS\frontend\dist` y Ctrl+F5 (no hace falta reiniciar).

**Cómo volver a antes:** `git revert` del commit de la v2.320.

### v2.319: más espacio entre las tarjetas del PDF de la orden de compra y de la cotización — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué pasaba:** en los PDF de la **orden de compra** (entre «Ejecutivo comprador» y «Otros datos») y de la **cotización** (entre «Ejecutivo» y «Datos de Equipo») las tarjetas se veían pegadas: la separación común de 2,8 mm entre tarjetas (`.sec { margin-top }` de `pdfEstilos.js`) quedaba casi sin aire.

**Qué se hizo:** en `utils/ordenCompraDoc.js` y `utils/cotizacionDoc.js` (cada una en su propio bloque de CSS) la separación pasa a **4,5 mm**. La OT y el Informe no cambian. Comprobado con el PDF de la OC y de la cotización de 1 página y con una cotización de 2 páginas (el salto de página y el margen superior de la segunda hoja quedan bien).

**Lo que mostraron los PDF del cliente (OC 4800 y cotización 3804):** la tarjeta de abajo de la fila de dos columnas («Ejecutivo comprador | Proveedor» y «Ejecutivo | Cliente») quedaba **pegada** (casi 0 mm), y entre las demás tarjetas solo había 2,8 mm. Por eso, además de subir la separación a 4,5 mm, la fila de dos columnas ahora lleva su **propio margen inferior** (`.dos { margin-bottom: 4.5mm }` y `.dos + .sec { margin-top: 0 }` en `ESTILOS_DOS_COLUMNAS`, `utils/pdfDocumento.js`): la separación con la tarjeta siguiente ya no depende del margen de esa tarjeta ni de cómo el navegador lo trate al imprimir.

**Para el cliente:** reemplazar `C:\HLSrontend\dist` y Ctrl+F5 (no hace falta reiniciar).

**Cómo volver a antes:** `git revert` del commit de la v2.319.

### v2.318: la orden de compra creada desde la OT solo queda asociada a la OT, sin llevar nada más — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; amplía la v2.317)

**Qué pidió el dueño:** que la OC desde la OT se abra «como la mía»: solo con **Ejecutivo y Condiciones** (ejecutivo, fono y email, emisión, válido hasta, condición, estado, tipo de compra, centro de costo) y el comentario vacío; nada del cliente ni del contacto de la OT.

**Qué se hizo:** `formularioDesdeOrden` (`utils/ordenCompraFormato.js`) devuelve solo la asociación (`ordenId` y `ordenNumero`) sobre la OC nueva: **ya no viajan el proveedor, el contacto, los insumos como ítems ni la glosa «SOLICITUD PARA OT N° …»** (la v2.317 todavía llevaba insumos y glosa). La OC sigue asociada a la OT (chip «Órdenes de Compra Asociadas» y punto «Con OC»). `hooks/useOrdenCompraDesdeNavegacion.js` ya no consulta el cliente de la OT.

**Para el cliente:** reemplazar `C:\HLS\frontend\dist` y Ctrl+F5 (no hace falta reiniciar).

**Cómo volver a antes:** `git revert` del commit de la v2.318 (vuelve a llevar insumos y glosa, v2.317); y de la v2.317 si se quiere que vuelva a llevar el proveedor (v2.244).

### v2.317: la orden de compra creada desde la OT ya NO lleva el proveedor — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; deja sin efecto esa parte de la v2.244)

**Qué pasaba:** al crear una OC desde la OT (Acciones → Orden de Compra), el cliente de la OT (con su RUT, contacto y dirección) quedaba elegido como **proveedor**. Solo ocurría si el cliente era una **empresa** del mantenedor: por eso en el cliente (OT de empresas registradas) se llenaba el proveedor y en la base local del dueño (OT de prueba o de personas) no. El cliente de la OT es a quien se le da el servicio, no el proveedor.

**Qué se hizo:** la OC desde la OT sigue quedando asociada a la OT (`orden_id`) y sigue llevando los **insumos como ítems** y la glosa «SOLICITUD PARA OT N° … · equipo», pero **el proveedor viaja vacío**: se elige con el buscador de proveedor. `utils/ordenCompraFormato.js` (`formularioDesdeOrden` ya no usa el cliente) y `hooks/useOrdenCompraDesdeNavegacion.js` (ya no consulta el cliente de la OT). La cotización y el informe siguen llevando el cliente de la OT (ahí sí corresponde). Probado con la función `formularioDesdeOrden`: proveedor vacío, glosa, `ordenId` e insumos correctos.

**Para el cliente:** reemplazar `C:\HLS\frontend\dist` y Ctrl+F5 (no hace falta reiniciar).

**Cómo volver a antes:** `git revert` del commit de la v2.317.

### v2.316: el PDF de la cotización con el encabezado en dos columnas, como la Orden de Compra — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; reemplaza el bloque aparte «Datos de Equipo» de la v2.315)

**Qué pidió el cliente:** la cotización parecida al PDF de la Orden de Compra: a la izquierda el ejecutivo y la empresa, a la derecha el cliente y su contacto, y después, normal, los datos del equipo. Solo el PDF: el formulario en pantalla no cambia.

**Qué se hizo:** `generarHtmlCotizacion` arma, bajo el encabezado de HLS, dos columnas (`columnasEjecutivoCliente`): **izquierda** la tarjeta «Ejecutivo» (Ejecutivo, **Dirección de HLS**, Fono y Email, y la **Glosa solo si se escribió**); **derecha**, **una sola tarjeta «Cliente»**. **Empresa:** Cliente y RUT en la misma línea; el **Contacto solo en su línea**; Fono del contacto y Email del cliente; Cargo y Email del contacto; y, en una sola línea, **Dirección | Ciudad - Comuna** lado a lado (cada una con su título); **sin el teléfono de la empresa** (se llama al contacto). **Persona** (no tiene contacto): Cliente y RUT, Teléfono y Email, Dirección y Ciudad - Comuna. Debajo, **a todo el ancho**, «Datos de Equipo» con el **número de la OT más grande (12 pt)** a la derecha del título (Equipo, Marca / Modelo y Serie, leídos de la OT, solo lectura, como en la v2.315); solo sale si la cotización está asociada a una OT. El CSS de las dos columnas (`.dos`, `.grid-1`) se movió a `ESTILOS_DOS_COLUMNAS` en `utils/pdfDocumento.js` y lo usan la OC y la Cotización (la OC quedó igual; solo cambió de lugar un comentario del CSS).

**Para el cliente:** `frontend\dist` nuevo (los archivos de `routes` de la v2.315 siguen valiendo).

**Cómo volver a antes:** `git revert` del commit de la v2.316 (vuelve al bloque «Datos de Equipo» de la v2.315).

### v2.315: el PDF de la cotización muestra el equipo y la OT asociada, traídos de la OT — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (backend y frontend, sin SQL de Neon)

**Qué se hizo:** si la cotización está asociada a una OT (`orden_id`), su PDF lleva un bloque **«Datos de Equipo»** (Equipo, Marca / Modelo, Serie) con **«OT N° …»** a la derecha, entre el Contacto y el Ejecutivo. Los datos **no se copian a la cotización** (no hay columnas nuevas ni ventana nueva en el formulario): `GET /api/cotizaciones/:id` los lee de la OT con un `LEFT JOIN` y los entrega como `ot_equipo`, `ot_marca`, `ot_modelo` y `ot_serie` (solo lectura), así siempre salen actualizados. Sin OT asociada, o si la OT se borró, el bloque no sale y el PDF queda idéntico al de antes (se comprobó comparando el HTML). **No va en la Glosa** (texto libre del ejecutivo, mezclarle datos automáticos los dejaría viejos o duplicados).

**Código:** opción `uneOrden` en `crearRutasDocumento` (`routes/documentoComercial.js`, distinto en `main` y `deploy/cloud`), activada solo en `routes/cotizaciones.js`; `seccionEquipoOT()` en `utils/cotizacionDoc.js` (reutiliza `h2`, `campo` y la grilla de la OT). La OC y el Informe no cambian (la OC podría usarlo con `uneOrden: true`).

**Para el cliente:** copiar `backend\routes\documentoComercial.js` y `cotizaciones.js` a `C:\HLS\backend\routes\` y reiniciar con `schtasks` (sin reiniciar el PC), y la `dist` nueva a `C:\HLS\frontend\dist`.

**Cómo volver a antes:** `git revert` del commit de la v2.315.

### v2.314: la OT impresa muestra siempre los recuadros «Informe Técnico» y «Observaciones» — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué se hizo:** en el PDF de la Orden de Trabajo, «Informe Técnico» y «Observaciones» salen **siempre**, con el recuadro vacío (con espacio para escribir a mano) si no tienen texto, para que la OT impresa se vea completa. «Falla / Incidencia» sigue saliendo solo si tiene datos (el dueño pidió solo esos dos). En el modal de opciones del PDF se quitaron las casillas «Informe Técnico» y «Observaciones» (ya no hay nada que elegir); quedan Insumos, Contacto, Falla/Incidencia y Firma. Archivos: `utils/ordenTrabajoDoc.js` y `components/ordenes/ModalOpcionesPDF.jsx`. Probado generando el PDF con y sin datos (imágenes revisadas) y build sin errores.

**Para el cliente:** reemplazar `C:\HLS\frontend\dist` y Ctrl+F5.

**Cómo volver a antes:** `git revert` del commit de la v2.314.

### v2.313: nota `docs/CLIENTE_INSTALACION_ESTADO.md` (dónde corre el programa del cliente y cómo se actualiza) — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo documentación)

**Qué es:** el estado de la instalación en el cliente: el programa corre desde `C:\HLS` (no desde el escritorio), cómo comprobar qué carpeta y qué pantalla entrega, el procedimiento de actualización por copia de archivos (respaldo, copiar, reiniciar solo el programa con `schtasks`, scripts `.sql`), lo hecho el 23-dic-2026 con su estado allá y los pendientes (incluida la caída al usar el Escritorio remoto de Chrome, aún sin diagnosticar). Sin claves.

**Cómo volver a antes:** borrar el archivo.

### v2.312: el nombre del técnico conserva la ñ y las tildes (lectura del token en UTF-8) — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué pasaba:** el cliente vio «ROBERTO ZUIGA» en vez de «ROBERTO ZUÑIGA» en el técnico de la OT y en el nombre de quien hace el informe, la cotización o la OC. `parseToken()` (`utils/helpers.js`) leía el cuerpo del token con `atob()`, que solo entrega bytes (Latin-1): «Zuñiga» salía «ZuÃ±iga» y el filtro `[^A-ZÁÉÍÓÚÑ\s]` de `tecnicoDeSesion()` borraba los caracteres raros. Los campos del formulario nunca tuvieron el problema (aceptan la ñ).

**Qué se hizo:** `decodificarCuerpoToken()` decodifica base64url + UTF-8 (`TextDecoder`). Probado en Chrome: la OT nueva muestra «Técnico: Roberto Zuñiga». Las OT ya guardadas no se tocan; en el cliente las consultas mostraron que ya tenían la Ñ. Para el caso de que alguna quede sin Ñ existe `corregir-nombre-tecnico.sql` (solo en el paquete `hls cliente`, no en el repo): cambia «ROBERTO ZU?IGA» a «ROBERTO ZUÑIGA» comparando byte a byte, con la Ñ escrita como `0xC391`, y se probó en una base temporal.

**Para el cliente:** reemplazar `C:\HLS\frontend\dist`; el técnico cierra sesión y vuelve a entrar (el nombre se lee al iniciar sesión). No hace falta reiniciar.

**Cómo volver a antes:** `git revert` del commit de la v2.312.

### v2.311: Enter dentro de un campo ya no guarda el formulario — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon)

**Qué pasaba:** el cliente daba Enter en el buscador de equipo («Buscar por Modelo») y la OT se guardaba sin que hubiera búsqueda. Todos los formularios son un `<form onSubmit>`: Enter en cualquier campo de texto lo envía.

**Qué se hizo:** `utils/teclado.js` (`evitarEnvioConEnter`, como `onKeyDown` del `<form>`; solo frena los campos de ESE formulario, así que un modal con su propio form sigue funcionando). Aplicado en OT, Cotización/Orden de Compra/Informe (`DocumentoFormulario`), Clientes, Contactos, Direcciones, Equipos y Usuarios (nuevo y cambiar clave). **No** se aplicó en Login (Enter ingresa) ni en la nota rápida de la agenda. **Todo formulario nuevo grande debe llevarlo.** Probado en Chrome sobre cada pantalla (0 envíos por Enter en 9 formularios; control: Login sí envía); sin el arreglo el Enter enviaba el formulario.

**Para el cliente:** el programa corre desde `C:\HLS` (no el escritorio): reemplazar `C:\HLS\frontend\dist` (la pantalla del paquete se compila con la dirección del propio servidor, `window.location.origin`) y Ctrl+F5; no hace falta reiniciar. Se comprueba con `view-source:http://localhost:5001/` (nombre del archivo `index-….js`).

**Cómo volver a antes:** `git revert` del commit de la v2.311.

### v2.310: numeración inicial: OT 2800, cotización 3800, informe técnico 1800 y orden de compra 4800 — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (backend: `folioInicial` de tres rutas; sin SQL de Neon)

**Qué se hizo:** el primer folio de cada documento (y el piso del siguiente: `MAX(folio)+1`, nunca menor que el inicial, `documentoComercial.js`) pasó de 2800 a **3800** en cotizaciones, de 1 a **1800** en informes técnicos y de 1073 a **4800** en órdenes de compra. La OT ya partía en **2800** (`OT-AAAA-02800`, `routes/ordenes.js`) y no se cambió. Aplica a `main`, `deploy/cloud` y al paquete del cliente (`hls cliente\backend\routes`; allá hay que reemplazar los 3 archivos y reiniciar el servidor).

**Ojo:** los documentos ya creados con folios menores no se tocan; el siguiente salta al número inicial si el máximo actual es menor (por ejemplo, la próxima OC pasa de ~1073 a 4800 y deja un salto).

**Documentos ya creados (renumerar):** el folio nuevo solo vale para lo que se cree después. Lo ya ingresado se renumera con `renumerar-folios.sql` (vive en el paquete `hls cliente`, no en el repo): mueve cada tabla sumando lo mismo para que el menor quede en el inicial, `SET @d = 3800 - (SELECT MIN(folio) FROM cotizaciones); UPDATE cotizaciones SET folio = folio + @d ORDER BY folio DESC;` (igual con `informes_tecnicos` = 1800 y `ordenes_compra` = 4800; el `ORDER BY ... DESC` evita choques con el índice único; si la tabla está vacía no hace nada). Se probó en una base temporal y en la base local del dueño (cotizaciones 2800–2803 → 3800–3803, informe 1 → 1800, OC 1073 → 4800) y **se corrió en el servidor del cliente el 23-dic-2026**: las cotizaciones ya ingresadas pasaron a partir en 3800; informes y OC estaban vacíos.

**Cómo se actualiza el cliente (no usa git, es una copia de la carpeta en su escritorio, `Desktop\hls cliente`):** por TeamViewer (transferencia de archivos) se reemplazan solo los archivos que cambiaron (aquí los 3 `routes/*.js`) sin tocar `.env` ni `node_modules`, se hace un respaldo con `respaldo-diario.bat`, se reinicia solo el programa **sin reiniciar el PC** (cmd como administrador: `schtasks /end /tn "HLS Servidor"` y `schtasks /run /tn "HLS Servidor"`) y se corre el `.sql` si hay datos que ajustar.

**Cómo volver a antes:** `git revert` del commit de la v2.310 (o poner `folioInicial` en 2800, 1 y 1073).

### v2.309: respaldo diario a las 18:00 y servidor con Windows 11 Home — PUBLICADA EL 23-DIC-2026 en `main` y `deploy/cloud` (solo documentación y textos del paquete del cliente; sin código del programa, sin SQL de Neon)

**Qué se hizo:** en el cliente el servidor resultó ser **Windows 11 Home** (no Pro) y el respaldo diario se dejó a las **18:00** (no 22:00). Se alinearon los archivos del paquete `hls cliente` (`configurar-servidor.ps1`, `respaldo-diario.bat`, `LEEME-INSTALACION.txt`, `HOJA-DE-DATOS.txt`, `CLAUDE.md`) y el manual (`docs/manual/herramientas/contenido.mjs`, HTML y PDF regenerados). El LEEME y el CLAUDE.md del paquete ganan una sección «Que el equipo no se suspenda» (el programa corre mientras el equipo esté encendido y despierto; si Windows suspende o hiberna, nadie entra y el respaldo espera a que despierte). Se quitaron del paquete las menciones a `docs\RESPALDO.md` (la carpeta `docs` ya no viaja).

**Cómo volver a antes:** `git revert` del commit de la v2.309 (el paquete del cliente no está en git: restaurar a mano `22:00` y «Windows 11 Pro»).

### v2.308: script para importar el sistema antiguo (`ods`) a una base MySQL nueva — PUBLICADA EL 17-DIC-2026 en `main` y `deploy/cloud` (sin código del programa, sin SQL de Neon)

**Qué es:** `scripts/importar-sistema-antiguo.cjs`. Lee el respaldo `08-09-26.sql` (T-SQL, base `ods`) y crea una base MySQL nueva (por defecto `hls_importacion`, nunca la de `DB_NAME`) con el esquema de `crear_tablas.sql`. Uso: `node scripts/importar-sistema-antiguo.cjs RUTA/08-09-26.sql [base] [--solo-analizar]`.

**Reglas:** sin RUT o RUT inválido = `19`; se unen los clientes repetidos (por RUT, o por nombre si no tienen), contactos, direcciones y equipos; los contactos de clientes Persona se omiten; las OT eliminadas no entran y las anuladas entran con aviso en observaciones; textos en mayúsculas, teléfonos `[0-9+]`; N.º de OT = `OT-AAAA-` + folio antiguo.

**Resultado de la prueba (16-dic-2026):** 6.304 clientes (5.123 empresas, 1.181 personas; 780 con RUT 19), 5.437 contactos, 498 direcciones, 31 equipos y 14.578 OT (de 14.581). Ningún RUT repetido salvo el 19.

**Ojo:** el folio antiguo llega a `OT-2026-26567`; cargado sobre una base real, las OT nuevas seguirían desde el 26568. Para pruebas no importa.

**Cómo volver a antes:** borrar el script y `DROP DATABASE hls_importacion`.

### v2.307: nota para migrar la copia antigua de la casa a la versión actual — PUBLICADA EL 16-DIC-2026 en `main` y `deploy/cloud` (solo documentación; sin código, sin SQL de Neon; sale junto con la v2.306)

**Qué es:** `docs/MIGRACION_DESDE_VERSION_ANTIGUA.md`: todo lo que cambió (base de datos, pantallas, funciones) como era → como es, cómo averiguar en qué etapa está una base antigua, pasos MySQL por etapa, vía corta (base nueva + copia de datos) y cómo dejar un notebook como servidor de pruebas.

**Cómo volver a antes:** borrar ese archivo.

### v2.306: el manual de uso detalla el respaldo de la base de datos — solo local (solo documentación: `docs/manual`; sin código, sin SQL de Neon)

**Qué se hizo:** la sección 10 del manual («Usuarios, «Mi cuenta» y respaldo de la base») explica ahora paso a paso el botón «Respaldar base de datos»: cómo se usa, el nombre del archivo, qué guarda y qué no (tabla), los límites (**hasta 5 respaldos por hora y uno a la vez**, con los avisos que da), el consejo de guardarlo fuera del computador y de probar que abra, el **respaldo automático diario** de un servidor de la empresa (22:00, copia completa con usuarios y adjuntos, sin límite, borra las de más de 30 días) y una tabla que compara los dos. El PDF pasó de 29 a 30 páginas. Solo se cambió `herramientas/contenido.mjs`; las capturas no se tocaron. La copia del manual de `Desktop/hls cliente/Manual-de-uso-HLS.pdf` se actualizó.

**Cómo volver a antes:** `git revert` del commit de la v2.306.

### v2.305: «Usuarios» y «Cerrar Sesión» iguales a los demás botones del encabezado — PUBLICADA EL 15-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `fbc7392` en `main` y `09b986d` en `deploy/cloud`; la v2.304 sale en la misma publicación)

**Qué había:** con el estilo «vidrio» del menú (v2.302) los botones de módulo llevaban borde claro y el ícono en un círculo de color, pero **«Cerrar Sesión»** (en las pantallas de mantenedores) y **«Usuarios» y «Cerrar Sesión» de la pantalla de inicio** conservaban un estilo propio (translúcido, sin borde ni círculo), así que se veían distintos. **Qué se hizo:** un componente único `components/comunes/BotonMenu.jsx` dibuja todos los botones del encabezado; lo usan `HeaderModulo.jsx` (menú y «Cerrar Sesión») y `pages/Home.jsx` («Usuarios», con el mismo color de círculo que en las otras pantallas, y «Cerrar Sesión»). `utils/menuModulos.js` suma `estiloBotonSalir()`: con el estilo `"vidrio"`, «Cerrar Sesión» lleva borde claro y el círculo rojo (`--danger`); con los otros estilos conserva su aspecto de siempre. Revisado con capturas del inicio y de un mantenedor. La carpeta de entrega al cliente (`hls cliente/frontend/dist`) se volvió a compilar con este cambio.

**Cómo volver a antes:** `git revert` del commit de la v2.305; o, solo para «Cerrar Sesión», que `estiloBotonSalir` devuelva siempre el estilo translúcido sin círculo.

### v2.304: manual de uso actualizado a como es la aplicación hoy — PUBLICADA EL 15-DIC-2026 en `main` y `deploy/cloud` (solo documentación: `docs/manual`; sin código del programa, sin SQL de Neon)

**Qué se hizo:** se regeneró `MANUAL_DE_USO.html` y `.pdf` (versión «v2.303 · 14 de diciembre de 2026», 14 secciones, 32 figuras, 29 páginas) con capturas nuevas del programa y datos ficticios. Cambios de contenido: la agenda (calendario a la izquierda, formulario de nueva nota bajo el calendario, notas del día en un recuadro con paginación de a 5, casilla **«Compartir con todos»** y el ícono de las notas compartidas); el menú superior con el ícono de color; la marca **✓ azul** en vez del punto de color en las listas; la cotización sin guía ni factura (siguen en la OT y el informe); el botón **«Respaldar base de datos»** de Usuarios (qué incluye y qué no, sin usuarios ni adjuntos) y su fila en la tabla de permisos; dos términos nuevos en el glosario; los PDF de OT y cotización con su diseño actual (se dibujan con los mismos generadores del programa). En `docs/manual/herramientas`: `datos.mjs` siembra una nota compartida de otro usuario y más notas de hoy (para mostrar el ícono y la paginación), `definicion.mjs` tiene la captura nueva de la agenda y la de Usuarios con tres botones, `contenido.mjs` el texto y `construir.mjs` la versión.

**Cómo se regenera:** los pasos de `docs/manual/herramientas/README.md` (base temporal, backend 5099, frontend 5174, `node datos.mjs`, `node capturas.mjs`, `node construir.mjs`). Una copia del PDF se dejó en la carpeta de entrega al cliente (`hls cliente/Manual-de-uso-HLS.pdf`).

**Cómo volver a antes:** `git revert` del commit de la v2.304.

### v2.303: el respaldo ya no incluye los usuarios (a pedido del dueño) — PUBLICADA EL 14-DIC-2026 en `main` y `deploy/cloud` (solo backend y un texto del frontend, sin SQL de Neon; versión anterior publicada: `018a514` en `main` y `0cc7cb6` en `deploy/cloud`)

**Qué se hizo:** el respaldo de la v2.301 dejaba fuera solo las contraseñas (con una marca en su lugar); ahora **no incluye la tabla `usuarios` completa** ni nada del inicio de sesión: `usuarios` pasó de `TABLAS_RESPALDO` a `TABLAS_SIN_RESPALDO` en `utils/tablasRespaldo.js` (mismo archivo en las dos ramas) y `COLUMNAS_CON_MARCA` quedó vacío (el mecanismo se conserva por si otra tabla necesita ocultar una columna obligatoria). Se actualizaron la cabecera del archivo en `routes/respaldo.js` (MySQL y PostgreSQL), el texto de la ventana de confirmación (`hooks/useRespaldo.js`) y `docs/RESPALDO.md` (incluida la sección «Usuarios tras restaurar»: la base restaurada queda sin usuarios; se crea el administrador con `node backend/crear-admin.js` y se vuelven a crear los demás). Las notas de la agenda sí siguen respaldándose y llevan el nombre de usuario (login) de su autor.

**Pruebas:** MySQL y PostgreSQL reales con 20.000 OT: el archivo no contiene `usuarios`, hashes ni la marca; todas las demás tablas se restauran idénticas fila por fila; la copia queda sin usuarios; 401, 403 y 429 como antes; build de Vite sin errores.

**Cómo volver a antes:** `git revert` del commit de la v2.303 (los usuarios vuelven a respaldarse, con las contraseñas reemplazadas por la marca).

### v2.302: el menú superior estrena el estilo «vidrio» con borde (opción B del PDF, a pedido del dueño) — PUBLICADA EL 14-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `4b5f347` en `main` y `33663b9` en `deploy/cloud`)

**Qué se hizo** (`utils/menuModulos.js`): `ESTILO_BOTONES_MENU` pasa de `"modulo"` a **`"vidrio"`** y ese estilo ahora lleva un **borde claro** (`BORDE_CLARO`, `1px solid rgba(255,255,255,0.55)`, el mismo del estilo `"plano"`): los botones del menú tienen fondo blanco translúcido con borde y solo el ícono va en un circulito del color de su módulo. Las tarjetas del inicio y «Cerrar Sesión» no cambian. Revisado con una captura.

**Cómo revertir si el cliente prefiere otro (una línea):** en `frontend/src/utils/menuModulos.js` poner `ESTILO_BOTONES_MENU = "modulo"` (cada botón con el color de su módulo, como estaba hasta el 14-dic), o `"blanco"`, `"grupos"`, `"apagado"` o `"plano"` (ver las opciones A a F en `Desktop/Opciones-color-menu-HLS.pdf`), y publicar. También sirven `git revert` del commit de la v2.302 o volver a las etiquetas locales `respaldo-antes-menu-vidrio` (main) y `respaldo-nube-antes-menu-vidrio` (deploy/cloud), tomadas justo antes.

### v2.301: botón «Respaldar base de datos» (solo administradores) — PUBLICADA EL 14-DIC-2026 en `main` y `deploy/cloud` (sin SQL de Neon; versión anterior publicada: `a7acfe7` en `main` y `4604ef4` en `deploy/cloud`)

**Qué se hizo:** en la pantalla **Usuarios**, arriba, un botón «Respaldar base de datos» (solo se ve con rol admin) que pide confirmación y descarga `respaldo-hls-AAAA-MM-DD-HHMM.sql.gz` con los datos de todas las tablas como sentencias `INSERT`. **Sin los archivos adjuntos** de las OT y **sin las contraseñas** (en su lugar escribe la marca `!CONTRASENA-NO-RESPALDADA!`; el valor real nunca se lee de la base), decisiones del dueño del 11-dic. Detalle completo, cómo restaurar en MySQL y en PostgreSQL y recomendaciones en **`docs/RESPALDO.md`**.

**Dónde:** backend `routes/respaldo.js` (`POST /api/respaldo`: sesión de administrador, 5 por hora, uno a la vez, lectura por lotes de 500 filas escrita directo a un `gzip` para no cargar la memoria; versión MySQL en `main` y versión PostgreSQL en `deploy/cloud`), `utils/tablasRespaldo.js` (qué tablas, en qué orden y qué columnas quedan fuera: mismo archivo en las dos ramas), `utils/respaldoComun.js` (límite, nombre con hora de Chile, orden de tablas y escritura con contrapresión: mismo archivo en las dos ramas), registro en `server.js` (con `exposedHeaders: Content-Disposition` en CORS para que el navegador lea el nombre del archivo). Frontend: `hooks/useRespaldo.js` y una acción más en `pages/GestionUsuarios.jsx` (`BarraFiltros`, ícono `DatabaseBackup`).

**Excepción a una regla de seguridad del dueño:** «nada de exportar ni exponer datos en el frontend». Este botón es una excepción pedida por él y por eso es cerrado: solo administrador, POST, un archivo que va directo a descargas (nada se dibuja en pantalla ni se guarda en la app), sin credenciales, con tope por hora y con registro de quién lo pidió (solo filas por tabla, nunca datos).

**Pruebas (11-dic-2026), en MySQL y en PostgreSQL real con `embedded-postgres`:** 20.008 y 20.000 OT con caracteres difíciles (comillas, barras, saltos de línea, ñ), un archivo adjunto y un adjunto antiguo que NO deben salir; el respaldo baja en ~1 s (13 MB de SQL, 0,3 MB comprimido), no contiene contraseñas ni adjuntos, **se restaura en una base nueva con el modo estricto y todas las tablas quedan idénticas fila por fila** (suma de comprobación), los usuarios restaurados llevan la marca en vez de la contraseña; 401 sin sesión, 403 con un técnico, 429 con dos respaldos a la vez y al pasar de 5 por hora; con 80.000 OT el servidor llegó a ~270 MB de memoria (sin crecer en proporción al tamaño). En Chrome: el técnico no ve el botón, el administrador sí, pide confirmación, no descarga si se cancela, descarga `respaldo-hls-AAAA-MM-DD-HHMM.sql.gz` y avisa. Build de Vite sin errores.

**Cómo volver a antes:** `git revert` del commit de la v2.301 (no hay SQL ni columnas nuevas).

### v2.300: seis estilos para los botones del menú superior, para que el cliente elija — PUBLICADA EL 14-DIC-2026 en `main` y `deploy/cloud` (salió con `"modulo"` activo; desde la v2.302 el activo es `"vidrio"`; solo frontend, sin SQL de Neon; versión anterior publicada: `a7acfe7` en `main` y `4604ef4` en `deploy/cloud`)

**Qué se hizo:** `utils/menuModulos.js` reemplaza el interruptor de la v2.298 por `ESTILO_BOTONES_MENU`, con seis valores: `"modulo"` (el de siempre, **el activo**), `"vidrio"` (fondo translúcido y solo el ícono en un círculo del color del módulo), `"blanco"` (pastilla blanca con ícono y texto de color), `"grupos"` (tres colores: mantenedores en `--cyan`, documentos en `--orange-dark`, Inicio y Usuarios en `--info`), `"apagado"` (colores atenuados que se encienden al pasar el cursor; clase `.btn-menu-apagado` en `styles/cabecera.css`) y `"plano"` (un azul `--primary` con borde claro). `HeaderModulo.jsx` aplica el estilo con `estiloBotonMenu(item)`; las tarjetas del inicio y «Cerrar Sesión» no cambian. Con `"modulo"` el menú se ve igual que lo publicado. Para estrenar otro estilo basta cambiar esa línea y publicar.

**Respaldo para volver a como estaba:** etiquetas locales `respaldo-antes-estilos-menu` (rama `main`) y `respaldo-nube-antes-estilos-menu` (`deploy/cloud`), tomadas antes de este cambio; o `ESTILO_BOTONES_MENU = "modulo"`; o `git revert` del commit de la v2.300.

**Para enviar al cliente:** `Desktop/Opciones-color-menu-HLS.pdf` (2 páginas, con una captura de cada opción A a F y un espacio para la respuesta); se generó con capturas del programa con datos de prueba.

### v2.299: los botones del menú superior vuelven a los colores de cada módulo — PUBLICADA EL 11-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `c3fa857` en `main` y `a3e8d77` en `deploy/cloud`)

**Qué se hizo:** el dueño probó la v2.298 (todos los botones con el color de «Inicio») y pidió volver a como estaba. Se cambió el interruptor `BOTONES_MENU_DE_UN_COLOR` de `utils/menuModulos.js` a `false`: cada botón del menú vuelve al color de su módulo, igual que antes de la v2.298. El interruptor se dejó por si se quiere volver a probar el color único (cambiarlo a `true`).

**Cómo volver al color único:** `BOTONES_MENU_DE_UN_COLOR = true` en `frontend/src/utils/menuModulos.js`.

### v2.298: todos los botones del menú superior con el color del botón «Inicio» — PUBLICADA EL 11-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `24387a7` en `main` y `596c75b` en `deploy/cloud`)

**Qué se hizo:** los botones del menú superior de todas las pantallas (Clientes, Contactos, Direcciones, Equipos, Orden de Trabajo, Informes Técnicos, Cotizaciones, Orden de Compra y Usuarios) ahora usan el mismo color del botón «Inicio» (el degradado `--gradient` del sistema, definido en `utils/menuModulos.js`) en vez del color de cada módulo. Las **tarjetas del pantalla de inicio conservan el color de su módulo** y «Cerrar Sesión» sigue translúcido. Revisado con una captura de la lista de OT.

**Cómo volver a los colores de antes (sin tocar nada más):** en `frontend/src/utils/menuModulos.js` cambiar `export const BOTONES_MENU_DE_UN_COLOR = true;` a `false` (los colores de cada módulo siguen guardados en `MENU_MODULOS`). También sirve `git revert` del commit de la v2.298.

### v2.297: un check azul en vez del punto de color en las listas — PUBLICADA EL 11-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `583116a` en `main` y `1c80801` en `deploy/cloud`)

**Qué había:** las listas marcaban los documentos asociados con un punto de color distinto según el módulo (rosado, azul oscuro, naranja…). **Qué se hizo:** ahora es un **check (✓) de un solo color, el azul `--primary`** (el mismo de los números de folio), en las cuatro listas: OT (columnas «Cotizado», «Con OC» e «Informe» y la tarjeta del celular, `components/ordenes/PuntoAsociado.jsx`) y Cotizaciones, Orden de Compra e Informes (columna «Con OT», `components/comunes/DocumentoLista.jsx`). Es el ícono `Check` de `lucide-react`; las clases `.cot-dot`, `.oc-dot`, `.inf-dot` y `.ot-dot` conservan su nombre pero comparten una sola regla en `styles/ordenes-componentes.css` (`color: var(--primary)`), así que cambiar el color de todos es cambiar una línea. Los textos al pasar el cursor no cambian. Revisado con capturas de las listas.

**Cómo volver a antes:** `git revert` del commit de la v2.297.

### v2.296: notas de la agenda que se pueden compartir con todos — PUBLICADA EL 11-DIC-2026 en `main` y `deploy/cloud` (con SQL de Neon, corrido por el dueño ANTES de publicar el código; versión anterior publicada: `f81540d` en `main` y `27839c3` en `deploy/cloud`)

**Qué se hizo:** el formulario de la agenda (bajo el calendario) tiene una casilla **«Compartir con todos»**. Una nota compartida la ven todos los usuarios (con un ícono de personas, sin el nombre del autor) y **cualquiera puede editarla, marcarla como hecha y eliminarla**; solo su autor puede cambiar la casilla «compartir» (al editar una nota ajena la casilla sale deshabilitada). Una nota **no** compartida sigue siendo solo de su dueño: otro usuario ni la ve ni la puede tocar (el servidor responde 404). Sin marcar la casilla la nota es privada, como hasta ahora.

**Dónde:** tabla `apuntes` con la columna nueva `compartida SMALLINT NOT NULL DEFAULT 0` (también en `crear_tablas.sql`); `routes/apuntes.js` (MySQL en `main`, PostgreSQL en `deploy/cloud`): el listado trae `(usuario = token OR compartida = 1)` más `compartida` y `propia`, y el `PUT`, el `PATCH /hecho` y el `DELETE` usan `WHERE id = … AND (usuario = token OR compartida = 1)`; el `PUT` solo cambia `compartida` si el usuario es el autor (`IF(…)` en MySQL, `CASE` en PostgreSQL); `utils/validarApunte.js` (igual en las dos ramas) acepta `compartida`. Frontend: `hooks/useNotaDia.js` (campo `compartida` del borrador y `editandoPropia`), `hooks/useCalendarioMes.js`, `components/inicio/FormularioNota.jsx` y `NotaAgenda.jsx`, y `styles/calendario.css` (`.cal-compartir`, `.cal-compartida`).

**SQL (agregar columna: primero la base y después el código):** Neon, en el SQL Editor (empezar con una línea en blanco): `ALTER TABLE apuntes ADD COLUMN IF NOT EXISTS compartida SMALLINT NOT NULL DEFAULT 0;`. MySQL local (ya corrido el 11-dic-2026): `ALTER TABLE apuntes ADD COLUMN compartida SMALLINT NOT NULL DEFAULT 0 AFTER hecho;`. Con el código viejo la columna es inofensiva.

**Pruebas:** 22 comprobaciones con dos usuarios en MySQL (la compartida la ve y modifica el otro; la privada no se ve y da 404 al editar, marcar y borrar; el otro no puede descompartirla; sin sesión 401; sin la casilla la nota es privada) y las mismas en PostgreSQL real con el `apuntes.js` de `deploy/cloud`; build de Vite sin errores.

**Cómo volver a antes:** `git revert` del commit de la v2.296 en las dos ramas; la columna puede quedarse sin uso (para borrarla: `ALTER TABLE apuntes DROP COLUMN compartida;`, solo con el código viejo ya desplegado). Las notas ya compartidas pasarían a verse solo por su autor.

### v2.295: Guía y Factura salen de la cotización y de la orden de compra; «Asociada a OT» con mayúscula — PUBLICADA EL 11-DIC-2026 en `main` y `deploy/cloud` (el SQL de Neon para borrar las columnas de `cotizaciones` y `ordenes_compra` el dueño lo corrió ANTES de publicar: entre ese momento y la publicación, guardar una cotización u OC en la web daba error 500; versión anterior publicada: `55c9c96` en `main` y `97aa0fa` en `deploy/cloud`)

**Qué se hizo:** (1) la **cotización y la orden de compra ya no tienen Guía ni Factura**: se quitaron los dos campos del formulario (`components/comunes/DocEjecutivoCondiciones.jsx`, que usan las dos), de sus PDF (`cotizacionDoc.js` y `ordenCompraDoc.js`), del formato compartido (`documentoFormato.js`: `terceroVacio`, `terceroAFormulario` y `terceroDesdeOrden` ya no llevan `guia` ni `factura`) y del servidor (`utils/camposCotizacion.js` y `camposOrdenCompra.js` ya no incluyen `CAMPOS_GUIA_FACTURA`), y de `crear_tablas.sql` (tablas `cotizaciones` y `ordenes_compra`). **La OT y el Informe Técnico las conservan:** la OT las escribe, el informe las recibe de la OT y las muestra en su formulario y su PDF (`informeFormato.js` ahora trae su propia `guiaFacturaDeOrden`; `CAMPOS_GUIA_FACTURA` queda solo para el informe). Al crear una OC o cotización desde la OT ya no viajan. (2) La frase de las insignias junto al título de cotización, orden de compra e informe dice ahora «· **A**sociada a OT N° …» / «· **A**sociado a OT N° …» con mayúscula inicial.

**SQL para borrar las columnas (después de publicar, con el código nuevo ya en Render y reiniciado el backend local):** Neon, en el SQL Editor (empezar con una línea en blanco): `ALTER TABLE cotizaciones DROP COLUMN IF EXISTS guia, DROP COLUMN IF EXISTS factura;` y `ALTER TABLE ordenes_compra DROP COLUMN IF EXISTS guia, DROP COLUMN IF EXISTS factura;`. MySQL local: `ALTER TABLE cotizaciones DROP COLUMN guia, DROP COLUMN factura;` y `ALTER TABLE ordenes_compra DROP COLUMN guia, DROP COLUMN factura;`. Hay que quitar el código antes: con el servidor viejo todavía escribiendo `guia`, borrar la columna daría error 500 (ver «Cómo eliminar un campo»). **MySQL local: las dos columnas ya se borraron el 11-dic-2026** (con el backend reiniciado con el código nuevo); falta Neon, que se hace después de publicar. Los datos de esas columnas se pierden (solo guías y facturas de cotizaciones y OC; las de la OT y el informe no se tocan).

**Pruebas:** build de Vite sin errores; API de cotizaciones y órdenes de compra contra un esquema MySQL sin las columnas: se crean, se leen sin `guia`/`factura` y se editan sin error, y las 35 respuestas de la prueba de humo dan los mismos estados que antes; el mismo recorrido en PostgreSQL real (con `embedded-postgres`, el código de `deploy/cloud` y este esquema) también pasa: las 6 comprobaciones dan OK.

**Cómo volver a antes:** `git revert` del commit de la v2.295 (y, si ya se borraron las columnas, volver a crearlas: `ALTER TABLE cotizaciones ADD COLUMN guia VARCHAR(30), ADD COLUMN factura VARCHAR(30);` y lo mismo en `ordenes_compra`; los datos viejos no se recuperan).

### v2.294: el PDF de la OT dice «ORDEN DE TRABAJO» — PUBLICADA EL 11-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `8f09c93` en `main` y `8630b8c` en `deploy/cloud`)

**Qué se hizo:** el recuadro del encabezado del PDF de la OT (`utils/ordenServicioDoc.js`) decía «ORDEN DE SERVICIO / N°» y ahora dice **«ORDEN DE TRABAJO / N°»**; el título del documento (el que usa el navegador como nombre de archivo al guardar o imprimir, `tituloDocumento`) pasa a «ORDEN DE TRABAJO 02800 - CLIENTE»; y la ventana de opciones previa a generar el PDF (`ModalOpcionesPDF.jsx`) dice «Generar Orden de Trabajo». **También se renombró el código:** `utils/ordenServicioDoc.js` → `utils/ordenTrabajoDoc.js`, `generarHtmlOrdenServicio` → `generarHtmlOrdenTrabajo` y `CONDICIONES_ORDEN_SERVICIO` → `CONDICIONES_ORDEN_TRABAJO` (más los comentarios, `AGENTS.md`, el texto del manual en HTML y las herramientas que lo generan en `docs/manual/herramientas`). `CAMBIOS.md` anterior a esta versión y `BASE_DATOS_ANTIGUA.md` (el sistema viejo, que sí usaba «orden de servicio») se dejaron como estaban; `MANUAL_DE_USO.pdf` sigue con el texto antiguo hasta que se vuelva a generar. Revisado con una captura del HTML del PDF.

**Cómo volver a antes:** `git revert` del commit de la v2.294.

### v2.293: pie del PDF de la Orden de Servicio — PUBLICADA EL 11-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `9c86197` en `main` y `b2869fd` en `deploy/cloud`)

**Qué se hizo** (`utils/ordenServicioDoc.js`): (1) se quitó la **línea que cruza toda la hoja** sobre las firmas (`border-top` de `.pie`); «Nombre · RUT · Fecha» bajo «Recibido conforme — Cliente» **se conserva**; (2) los dos textos legales («Recuerde que HLS… dicho trámite» y «La garantía cubre solo el trabajo realizado…») ahora son **un solo párrafo**: la garantía va a continuación de «en dicho tramite.»; (3) el asterisco quedó aparte (`.legales p` es `display: flex`), así la segunda línea («gastos operacionales…») empieza alineada con la primera («Recuerde que HLS…») y no más a la derecha. Los textos siguen en `CONDICIONES_ORDEN_SERVICIO` (`utils/empresa.js`) sin cambios. Revisado con una captura del HTML del PDF.

**Cómo volver a antes:** `git revert` del commit de la v2.293.

### v2.292: «Agregar nota» vuelve bajo el calendario y las notas ya agregadas siguen en su recuadro — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `25eb891` en `main` y `57c08fb` en `deploy/cloud`)

**Qué se hizo:** la agenda del día se partió en dos: el formulario para agregar o editar una nota (`components/inicio/FormularioNota.jsx`, con la fecha del día) va **dentro del recuadro del calendario**, como antes de la v2.289, y la lista de notas ya agregadas (`PanelDia.jsx`, ahora solo la lista) queda **donde está**, en el recuadro bajo las tarjetas. El borrador y las acciones (guardar, marcar hecha, eliminar, editar) están en el hook `hooks/useNotaDia.js`, que usa `CalendarioInicio.jsx` y reparte a los dos; al cambiar de día se descarta el borrador, como antes. **Notas pegadas a las tarjetas:** `.home-layout` lleva `grid-template-rows: auto 1fr`, así el alto que sobra (el calendario con su formulario es más alto) va a la segunda fila y no abre un espacio entre las tarjetas y las notas. **Altura:** en escritorio el recuadro de notas se estira hasta abajo, a la altura del calendario (`align-self: stretch` en `.cal-widget` y `.cal-notas`, solo ≥ 1001 px). **Paginación:** la lista muestra `NOTAS_POR_PAGINA` (5, en `utils/calendario.js`) notas por página con el `Pagination` común (`enLinea`, junto a la fecha); si un día tiene más, el recuadro no crece, y al cambiar de día vuelve a la página 1. Probado en Chrome: agregar una nota (aparece en la lista), pulsar el lápiz de una nota (sus datos pasan al formulario del calendario) y cambiar de día (el formulario se vacía); build de Vite sin errores.

**Cómo volver a antes:** `git revert` del commit de la v2.292 (el formulario y la lista vuelven juntos dentro del recuadro de notas de la v2.289).

### v2.291: fechas de emisión y validez junto a la Condición en el PDF de la cotización — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `16ea38c` en `main` y `4af23c4` en `deploy/cloud`)

**Qué se hizo** (`utils/cotizacionDoc.js`): «Emisión» y «Válido hasta» salieron de la barra bajo el encabezado (que se eliminó del PDF de la cotización, con sus estilos `.titulo-barra` y `.folios`) y ahora son dos campos más de la fila al pie del detalle: **Condición | Emisión | Válido hasta**, y debajo Guía y Factura. Si no hay «Válido hasta» el campo no se dibuja, como antes. Revisado con una captura del HTML del PDF.

**Cómo volver a antes:** `git revert` del commit de la v2.291.

### v2.290: «Garantía» y «Fecha» en las esquinas del PDF de la Orden de Servicio — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `16ea38c` en `main` y `4af23c4` en `deploy/cloud`)

**Qué se hizo** (`utils/ordenServicioDoc.js`): la etiqueta «Garantía» (solo si la OT es de garantía) pasó de la barra bajo el encabezado a la **esquina superior derecha del recuadro «Datos de Equipo»**, y el recuadro «Fecha» a la **esquina superior derecha de «Datos de Cliente»**; la barra que los contenía (`.titulo-barra`) se eliminó del PDF de la OT. Ambos van con `position: absolute` dentro de su recuadro (`.garantia-chip`, `.folio-esquina`). Revisado con una captura del HTML del PDF.

**Cómo volver a antes:** `git revert` del commit de la v2.290.

### v2.289: las notas del día pasan al espacio libre bajo las tarjetas del inicio — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `caae6f6` en `main` y `d973ec7` en `deploy/cloud`)

**Qué se hizo:** `components/inicio/CalendarioInicio.jsx` ahora devuelve dos recuadros (`.cal-widget` con el mes y `.cal-notas` con `PanelDia`, las notas del día elegido) y `styles/calendario.css` arma `.home-layout` como grilla de dos columnas: el calendario a la izquierda (todo el alto), las tarjetas arriba a la derecha y las notas debajo de las tarjetas, en el espacio que sobraba. En pantalla angosta y celular (≤1000 px) vuelve a una sola columna: tarjetas, calendario y notas.

**Cómo volver a antes:** `git revert` del commit de la v2.289 (vuelve el panel de notas dentro del recuadro del calendario).

### v2.288: la agenda del inicio pasa al lado izquierdo — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `8194414` en `main` y `9249d21` en `deploy/cloud`)

**Qué se hizo:** en `pages/Home.jsx` `<CalendarioInicio />` va antes de `.home-grid` (antes iba después, a la derecha), así que en el computador la agenda queda a la izquierda y las tarjetas a la derecha. En el celular no cambia: `styles/calendario.css` le pone `order: -1` a `.home-layout .home-grid` dentro del `@media` móvil y las tarjetas siguen arriba, la agenda abajo.

**Cómo volver a antes:** en `Home.jsx` mover `<CalendarioInicio />` de nuevo después del cierre de `.home-grid` y quitar `order: -1` de `calendario.css`; o `git revert` del commit de la v2.288.

### v2.287: código de los catálogos en un solo lugar, cierre de la auditoría — solo local (sin SQL de Neon; las respuestas de la API no cambian; versión anterior publicada: `506dc6a` en `main` y `56fe936` en `deploy/cloud`)

**Qué había:** la función que genera `CL-0001`, `CO-0001`, `DI-0001` y `EQ-0001` estaba copiada **seis veces** (`clientes.js`, `contactos.js`, `direcciones.js`, `equipos.js` y `siguienteCodigo` dentro de `clientesVinculos.js`), y en `deploy/cloud` `clientes.js` la hacía distinta a las demás (tomaba el último por `id`, no el máximo + 1, contra la regla «máximo existente + 1, nunca por id»). **Cómo quedó:** `backend/utils/codigos.js` con `siguienteCodigo(db, tabla, prefijo)` (la usan las cuatro rutas y los vínculos; cada ruta conserva su `generarCodigo()` de una línea). **Este archivo es distinto en cada rama** (MySQL: `CAST(… AS UNSIGNED)`; PostgreSQL: `~ '^XX-[0-9]+$'`, que ignora códigos sin número). **Decisión sobre la fábrica CRUD de Contactos, Direcciones y Equipos:** no se hizo; las tres rutas comparten solo ~50 % (cada una valida, detecta duplicados y sincroniza las OT de forma distinta), una fábrica llena de opciones sería más difícil de leer que las tres rutas de ~110 líneas y duplicaría el riesgo en las dos bases. Con esto queda cerrada la auditoría del 9-dic-2026.

**Cómo volver a antes:** `git revert` del commit de la v2.287.

### v2.286: la lógica sale de las vistas, paso 6 de la auditoría — PUBLICADA EL 10-DIC-2026 en `main` (`506dc6a`) y `deploy/cloud` (`56fe936`) (sin SQL de Neon; el aspecto y las respuestas de la API no cambian; versión anterior publicada: `2c79a59` en `main` y `fa0d5e0` en `deploy/cloud`)

**Qué había:** `OrdenTrabajo.jsx` (386 líneas) con 14 `useState` y todas las acciones del formulario dentro de la pantalla; `GestionUsuarios.jsx` (275 líneas) con la carga, el filtro, la paginación, las acciones y dos versiones casi iguales de la lista (tabla y tarjetas) mezcladas; `ClienteFormulario.jsx` (288 líneas) con la carga de vínculos y la siembra de dirección dentro; `routes/clientes.js` (320 líneas) con la ficha y los vínculos juntos.

**Cómo quedó:** (1) **`hooks/useOrdenFormulario.js`** (estado del formulario de la OT, abrir nueva / editar / ver, elegir cliente, limpiar y cerrar; incluye `useEquiposOT` y el buscador de cliente) → `OrdenTrabajo.jsx` 238 líneas; (2) **`hooks/useUsuarios.js`** (lista, filtro, paginación y las acciones) y **`components/usuarios/UsuariosLista.jsx`** (tabla y tarjetas; el botón Activo/Inactivo, la insignia de rol y la fecha ya no están repetidos) → `GestionUsuarios.jsx` 62 líneas; (3) **`hooks/useVinculosFicha.js`** (contactos y direcciones de la ficha del cliente: carga, `vinculosListos` y siembra de la dirección al registrar una persona desde la OT) → `ClienteFormulario.jsx` 217 líneas; (4) **`backend/routes/clientesVinculos.js`** (vincular, desvincular, listar y «limpiar En la OT»; además exporta `sincronizarVinculos` e `idsDeVinculos`, que usa la ficha al guardar) → `routes/clientes.js` 172 líneas. Los usuarios no se pasaron a paginación en el servidor: son pocos y el endpoint no pagina; se deja el filtro en el navegador.

**Pruebas:** build de Vite y ESLint (`no-undef`, `no-alert`) sin errores; **39 capturas de pantalla idénticas píxel a píxel** al código anterior (`pix.mjs`, lista de usuarios, formularios, OT editar y ver); la ficha de un cliente existente carga sus vínculos; en el backend, **35 respuestas de la prueba de humo y 29 de la prueba de vínculos idénticas** antes y después en MySQL, y la misma prueba de vínculos en PostgreSQL real con `embedded-postgres` (ver abajo).

**Cómo volver a antes:** `git revert` del commit de la v2.286 (el frontend y el backend de `main`); en `deploy/cloud`, `git revert` del commit equivalente. No hay SQL.

### v2.285: botones y estilos sin duplicar, paso 5 de la auditoría — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; versión anterior publicada: `413eb46` en `main` y `dc970d8` en `deploy/cloud`)

**Qué se hizo:** (1) **el CSS de los formularios de usuario ya no vive dentro del JavaScript**: estaba copiado dos veces (`UsuarioFormulario.jsx` y `CambioPasswordForm.jsx`, cada uno inyectando su `<style>` en cada pantalla); ahora es `styles/usuarios.css` y los botones `.uf-btn-p` y `.uf-btn-c` pasaron al grupo común de botones de ficha de `botones.css` (los mismos de Cliente, Contacto, Dirección, Equipo y OT, ahora con efecto al pasar el mouse y estado desactivado también en Usuarios); (2) **CSS de botones que nadie usaba, borrado**: `.delete-btn`, `.edit-btn`, `.ver-btn`, `.btn-nuevo-cliente`, la regla de `.action-buttons .table-btn` y la clase `page-btn-nav` sin estilo; (3) **los botones «Ver» (verde azulado), «Editar» del equipo y «Agregar ítem»/«Ver más» que tenían el estilo escrito en línea** usan ahora los botones estándar: `btn-mini` con la variante nueva `btn-mini--teal`, y `btn-linea` para los de borde; (4) las etiquetas del cliente fijo de la OT (código, razón social, «Cliente desactivado») salen de clases `bc-*` en vez de estilos en línea. Neto: **−150 líneas**. **Decisión sobre el resto de los estilos en línea (225 `style={{}}`):** `AGENTS.md` permite el `style` puntual para ajustes de diseño y casi todos los que quedan son eso (posición, márgenes, tamaños de un modal); los archivos con más (`OrdenAdjuntos`, `OrdenFormEquipo`, `AdjuntoVisor`, `DocItemCard`) quedan anotados para pasarlos a clases solo si se quiere. **Probado:** 39 capturas de pantalla (las del paso 4 más la OT en modo ver, el buscador de cliente abierto, la cotización con ítems, el cambio de contraseña y el usuario editar) **idénticas píxel a píxel antes y después, salvo una**: la OT en modo ver, donde los botones «Ver» son 4 px más anchos (ahora miden lo mismo que todos los `btn-mini`: 10 px de relleno y no 8; la diferencia son 2.073 píxeles en una sola fila). **Cómo volver:** `git revert` del commit de la v2.285.

### v2.283: mantenedores y menús «Acciones» sin duplicar, paso 3 (parte del frontend) de la auditoría — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud`, junto con la v2.284 (solo frontend, sin SQL de Neon; el aspecto y el comportamiento no cambian)

Contactos, Direcciones y Equipos eran **tres copias casi iguales** (la página de 146 líneas, la tabla, la tarjeta del celular y el menú «Acciones» de cada uno). Ahora comparten: **`hooks/useMantenedor.js`** (abrir ver/editar/nuevo, guardar con «Guardar» y «Guardar y salir», eliminar con confirmación y el 409 «vinculado a N clientes» como segunda confirmación; devuelve `ok`/`rechazado`/`error`), **`components/comunes/PaginaMantenedor.jsx`** (encabezado, barra de filtros, «cargando» y «sin resultados»), **`ListaRegistros.jsx`** (la tabla del computador y las tarjetas del celular salen de las mismas columnas) y los menús **`MenuFila.jsx`** (el botón ··· y su lista; usa `useMenuFlotante`) y **`AccionesRegistro.jsx`** (Ver, Editar y Eliminar más acciones propias). Lo propio de cada módulo quedó en un archivo de datos: `components/contactos/configContactos.js`, `direcciones/configDirecciones.js` y `equipos/configEquipos.js` (columnas, tarjeta y textos). Las 3 páginas pasaron de **444 a 101 líneas**; se borraron 9 archivos (`*Acciones`, `*Tabla` y `*Card` de los tres) y los menús de **Clientes, OT, Cotizaciones/OC/Informes y Usuarios** (este último tenía copiada la lógica de `useMenuFlotante`) ahora usan el mismo molde: en total **−516 líneas** netas. **Para un mantenedor nuevo basta** su `config*.js`, su formulario y una página de ~25 líneas con `useMantenedor` + `PaginaMantenedor` + `ListaRegistros`. **Probado:** 73 fotografías (listas, encabezados, celdas, menús «Acciones» de administrador y técnico en 9 pantallas, escritorio y celular a 375 px) **idénticas** entre el código anterior y el nuevo, Chrome 17/17 en los flujos de los mantenedores (nuevo, ver, editar con Guardar y con Guardar y salir, cancelar, eliminar, duplicado rechazado) y 30/30 en los avisos del paso 2, sin errores de JavaScript. **Pendiente de este paso:** la fábrica CRUD del backend (`routes/contactos.js`, `direcciones.js`, `equipos.js`, ~50 % iguales): se deja aparte porque cada ruta está escrita en MySQL y en PostgreSQL y exige repetir las pruebas en las dos bases. **Cómo volver:** `git revert` del commit de la v2.283.

### v2.282: avisos y confirmaciones estándar, paso 2 de la auditoría — PUBLICADA EL 10-DIC-2026 en `main` y `deploy/cloud` (solo frontend, sin SQL de Neon; las reglas de negocio no cambian; versión anterior publicada: `7b7994e` en `main` y `04ef8ea` en `deploy/cloud`)

Se acabaron los cuadros nativos del navegador: **59 `alert()`, 14 `window.confirm()` y 1 `prompt()`** (el de restablecer contraseña, que además mostraba la clave en pantalla) pasaron a **un solo sistema**: `components/comunes/AvisosProvider.jsx` (montado en `main.jsx`, así un aviso sobrevive al cambio de pantalla), el hook `hooks/useAvisos.js` y `styles/avisos.css` (solo variables del sistema; el fondo de la confirmación es la clase existente `.modal-overlay` y los botones son `btn-mini`). API: `const avisos = useAvisos();` → `avisos.exito(texto)` (verde, 4 s), `avisos.aviso(texto)` (ámbar, 6 s; validaciones), `avisos.error(texto)` (rojo, 9 s; fallos de la API con el texto del servidor), `await avisos.confirmar(texto, { aceptar, peligro })` (true/false; Escape cancela) y `await avisos.pedirTexto(texto, { aceptar, tipo })` (el texto escrito o null; `tipo: "password"` lo oculta). Los avisos no bloquean la página, se cierran con la X, el mismo aviso repetido no se apila, van arriba a la derecha (abajo y a todo el ancho en el celular) y respetan los saltos de línea. 27 archivos convertidos (páginas, formularios, hooks y componentes de la OT); el 409 de eliminar un contacto o dirección vinculados sigue siendo dos confirmaciones encadenadas. **Regla nueva (AGENTS.md): prohibido `alert`, `confirm` y `prompt`; usar `useAvisos()`.** **Probado:** Chrome 30/30 con un contador de cuadros nativos en **0** (validaciones, error de la API, éxito que sobrevive a «Guardar y salir», Cancelar/Escape/Eliminar en cliente, contacto con 409, insumo y usuario, contraseña con campo oculto y Enter, apilado y celular a 375 px); build y ESLint con `no-alert` y `no-undef` sin errores. **Cómo volver:** `git revert` del commit de la v2.282.

### v2.281: limpieza del código, paso 1 de la auditoría (valores fijos y duplicados chicos) — PUBLICADA EL 9-DIC-2026 en `main` y `deploy/cloud` (sin SQL de Neon; el comportamiento no cambia; versión anterior publicada: `d31e52a` en `main` y `d5ee900` en `deploy/cloud`)

Primer paso del plan de `docs/AUDITORIA_CODIGO.md`. **Frontend:** `utils/roles.js` (`ROLES`, `ROLES_OPCIONES`, `USUARIO_ADMIN`, `esAdmin()`) reemplaza los 12 `'admin'`/`'tecnico'` sueltos y las dos listas de `<option>` del formulario de usuario; `utils/constantes.js` (`MAX_INSUMOS = 12`) reemplaza el 12 repetido en 7 archivos; **el campo RUT, que estaba copiado en `ClienteFormulario` y `OrdenDatosCliente` (formato + aviso al salir + aviso que se quita solo), pasó al hook `hooks/useCampoRut.js`** con `mensajeErrorRut` y `RUT_MAX_LARGO` en `utils/helpers.js` (-40 líneas); se quitaron variables sin uso y el `export` de `miniaturaDe` y `datosDelTipo`. **Backend (las dos ramas):** `utils/roles.js` (`ROLES`, `USUARIO_ADMIN`, usados por `authMiddleware` y `routes/auth.js`), `utils/limites.js` (`LIMITE_PAGINA`, `LIMITE_SIN_FILTROS`, `LIMITE_SUGERENCIAS`, `LIMITE_APUNTES`, `leerLimite()`) en vez de los 100/50/20/10/500 repartidos en 8 archivos, `utils/errores.js` (`errorServidor(res, err)`) en vez de los **51 bloques `console.error + res.status(500)`** de las rutas, y `MAX_INSUMOS` en `camposOrden.js`. **Probado:** 35 respuestas de la API (listados, buscadores con límite, crear la OT con 12 insumos, roles, la cuenta `admin` que no se puede desactivar ni eliminar, 401/403) **idénticas antes y después**; agenda 43/43; Chrome: el campo RUT (puntos, «RUT inválido», «Falta el guion», el aviso que se quita solo) se comporta **igual que el código anterior** en la ficha de cliente y en la OT, roles y selector de usuarios, «Mi cuenta» del técnico, Eliminar solo para el administrador. **Cómo volver:** `git revert` del commit de la v2.281.

### Manual de uso al día con los PDF nuevos (9-dic-2026) — publicado el 9-dic-2026 en `main` y `deploy/cloud` (carpeta `docs/manual/`: `MANUAL_DE_USO.pdf` y `.html`)

Se regeneraron en `docs/manual/` las 4 imágenes de los PDF (OT, cotización, orden de compra e informe técnico) y el manual (HTML y PDF) con los diseños de las v2.277 a v2.280. Solo documentación: no hay código nuevo.

### v2.280: PDF de la Orden de Servicio (OT) con el recuadro «ORDEN DE SERVICIO / N°» en el encabezado y sin el logo de Brother — PUBLICADA EL 9-DIC-2026 en `main` y `deploy/cloud` (pedido del dueño; solo frontend, sin SQL de Neon; versión anterior publicada: `474600d` en `main` y `e4d8182` en `deploy/cloud`)

El encabezado de la **OT** ahora usa el mismo bloque compartido que la OC, el informe y la cotización (`cabeceraEmpresa` + `cajaTitulo` de `utils/pdfDocumento.js`): a la derecha el recuadro con **«ORDEN DE SERVICIO», «N° 02800»**, el RUT y la razón social de HLS (`cajaTitulo` ganó un tercer parámetro, `etiqueta`, para escribir «N°» en vez de «Folio N°» sin tocar los otros PDF). Como el número ya va en el recuadro, se quitó el título grande «Orden de Servicio N° …» de la barra de abajo; esa barra queda con el chip **«Garantía»** a la izquierda (solo si la OT es de garantía) y la **Fecha** a la derecha. **El logo de Brother con su leyenda «Autorizado» se quitó «de momento»**: se borró del PDF su marcado y sus tres reglas de estilo, y `LOGO_BROTHER` y `EMPRESA.leyendaBrother` **se conservan en `utils/empresa.js`** (sin uso) para poder devolverlo. **Cómo devolver el logo de Brother:** `git revert` del commit de la v2.280 (o poner `slotLogo(LOGO_BROTHER, "BROTHER", "logo-brother")` y la leyenda en una columna del encabezado). Efecto de la reutilización: el logo de HLS de la OT queda centrado, como en los demás PDF.

### v2.279: PDF de la Cotización con el recuadro «COTIZACIÓN / Folio N°» en el encabezado — PUBLICADA EL 9-DIC-2026 en `main` y `deploy/cloud` (pedido del dueño; solo frontend, sin SQL de Neon; versión anterior publicada: `123145e` en `main` y `712e0b6` en `deploy/cloud`)

El recuadro de la derecha del encabezado de la Orden de Compra (título, folio, RUT y razón social de HLS) ahora también va en la **cotización**, con el texto «COTIZACIÓN» y su folio. Como el folio ya va en el recuadro, se quitó de la barra de abajo el título grande «Cotización N° …» (el recuadro azul del folio); esa barra queda solo con las dos fechas, **Emisión** y **Válido hasta**, alineadas a la derecha. Se reutilizan `ESTILOS_CAJA_TITULO` y `cajaTitulo` de `utils/pdfDocumento.js` (los mismos de la OC y el informe), así que se quitó el ajuste propio del encabezado de la v2.226 (`.enc` de 28 mm + 1fr + 28 mm). **Efecto:** el logo de HLS de la cotización queda centrado, igual que en la OC y el informe (la regla es compartida); el PDF de la OT no cambia. **Cómo volver:** `git revert` del commit de la v2.279.

### v2.278: PDF de la Orden de Compra con el logo de HLS centrado — PUBLICADA EL 9-DIC-2026 en `main` y `deploy/cloud` (pedido del dueño; solo frontend, sin SQL de Neon; versión anterior publicada: `cec1742` en `main` y `8fcdb84` en `deploy/cloud`)

El logo de HLS del encabezado de la **Orden de Compra** sube y queda centrado con los datos de la empresa, igual que en el Informe Técnico. La regla (`.logo-hls { align-self: center }`) pasó de `informeDoc.js` a **`ESTILOS_CAJA_TITULO` de `utils/pdfDocumento.js`**, que comparten la OC y el informe (un solo lugar); el PDF de la OT y el de la cotización **no cambian** (no usan esos estilos: el logo sigue abajo). **Cómo volver:** `git revert` del commit de la v2.278.

### v2.277: PDF del Informe Técnico con el cuerpo centrado en la hoja — PUBLICADA EL 9-DIC-2026 en `main` y `deploy/cloud` (pedido del dueño; solo frontend, sin SQL de Neon; el commit anterior publicado es `c7f7c77` en `main` y `e732de0` en `deploy/cloud`: a esas etiquetas se vuelve con `git revert` de los commits de la v2.277)

**Qué cambió (solo `frontend/src/utils/informeDoc.js`; los PDF de OT, cotización y OC no se tocaron):** 1) el **logo de HLS** del encabezado sube y queda **centrado** con los datos de la empresa (antes iba abajo, `align-self: flex-end` de `ESTILOS_COMUNES`; el informe lo sobrescribe con `.logo-hls { align-self: center }`); 2) los datos del equipo (**Equipo, Serie, Orden asociada, Contador de páginas, Nivel de tinta, Ingreso, Guía, Factura y Falla reportada**) pasan a un bloque **centrado en la hoja** (`.carta .bloque`: ancho de su contenido, hasta 150 mm, `margin: 0 auto`) en vez de pegado a la izquierda con sangría de 10 mm; 3) la **firma y el timbre** quedan centrados (`.firma { margin: 36mm auto 0 }`); 4) **la conclusión y «Saludos cordiales,»** van a la izquierda, alineados con «Sr. (es)» y los demás párrafos de la carta (el bloque centrado reúne solo los datos del equipo; la marca de agua del logo está exactamente centrada en la hoja: 170 px a cada lado y 456 arriba y abajo en A4). Probado con un informe normal y con textos muy largos (la falla y la conclusión se parten dentro del bloque, sin desbordar). **Cómo volver:** `git revert` del commit de la v2.277 (o quitar `.logo-hls`, `.bloque` y el `auto` de `.firma`).

### v2.276: el calendario pasa a ser una AGENDA de notas personales — PUBLICADA EL 9-DIC-2026 (pedido del cliente; el SQL de Neon de abajo ya lo corrió el dueño; Render `c780204`, Vercel `fbf4166`; respaldos `respaldo-antes-agenda` = `8935511` y `respaldo-nube-antes-agenda` = `557c168`; lo publicado es un paquete aparte sin trazabilidad: etiquetas `agenda-publicar` y `nube-agenda-publicar`, y además se quitó el código `volverAInicio` de las hooks de OT, Cotización y OC, que solo servía al calendario)

**Qué pidió el cliente:** una agenda para crear apuntes y notas; y que se **eliminen** las fechas que el calendario mostraba solas (ingreso, término y entrega de la OT, «válido hasta» de cotizaciones y órdenes de compra). La trazabilidad (v2.271 a v2.273) **se eliminó del código**: el cliente no la necesita por ahora; cómo recuperarla en `docs/TRAZABILIDAD.md`.

**Cómo era antes (publicado el 9-dic, commits `3a73494` en `main` y `44386c6` en `deploy/cloud`; etiquetas `calendario-listo` y `nube-calendario-listo`):** widget «Calendario» con puntos de 4 colores (OT, cotización, OC, apunte), la ruta `GET /api/calendario` (UNION de 5 fechas) y apuntes de un solo texto de hasta 1.000 caracteres.

**Cómo es ahora:**
- **Notas con título (1 a 100), detalle opcional (hasta 1.000), hora opcional y casilla «hecha».** Siguen siendo **personales** (cada usuario ve, edita, marca y borra solo las suyas; el usuario sale siempre del token). Dentro de un día salen por hora y las que no tienen hora al final.
- El widget se llama **«Agenda»**: cada nota con casilla (tachada al marcarla), hora, título y **«Ver más»** para el detalle (resuelve las notas largas); el punto del día es violeta si queda algo pendiente y gris si todo está hecho. Se quitó abrir documentos desde el calendario y el regreso con `state.dia`.
- **Backend:** `routes/apuntes.js` (nueva `PATCH /api/apuntes/:id/hecho`; `GET` devuelve `id, fecha, hora, titulo, texto, hecho`), `utils/validarApunte.js` (mismo archivo en las dos ramas), **se eliminó `routes/calendario.js` y su registro en `server.js`**. Frontend: `NotaAgenda.jsx` (nuevo), `PanelDia.jsx`, `CalendarioInicio.jsx`, `hooks/useCalendarioMes.js` (una sola consulta + `marcarHecho`), `utils/calendario.js` (sin colores por tipo ni destinos), `styles/calendario.css`; `services/api.js` ya no invalida `/api/calendario`.
- **Los 5 índices de fechas** de la v2.269 (`idx_ot_fecha_ingreso`, `idx_ot_fecha_termino`, `idx_ot_fecha_entrega`, `idx_cot_valido_hasta`, `idx_oc_valido_hasta`) **ya no se usan**: se quitaron de `crear_tablas.sql` (las bases nuevas no los crean). En Neon y en el MySQL local ya existen y no estorban; no hace falta borrarlos (si algún día se quieren borrar: `DROP INDEX IF EXISTS …` en Neon, `DROP INDEX … ON …` en MySQL, con el código nuevo ya publicado).
- **Limpieza de código sobrante (9-dic):** salió la clase CSS `.cal-punto`, los comentarios de los hooks de navegación que decían «abierta desde el calendario» (ahora solo la Trazabilidad usa `volverA`) y el de `utils/destinos.js`. `volverA` y `destinos.js` **se conservan** porque la Trazabilidad (en pausa, local) los usa.

**SQL de Neon (lo corre el dueño ANTES del push; repetible; empezar con una línea en blanco y revisar la primera palabra):** agrega las 3 columnas y pasa las notas antiguas al formato nuevo (el texto de 100 caracteres o menos pasa entero a título; uno más largo se corta a 100 en el título y se conserva completo en el detalle).

```sql

ALTER TABLE apuntes ADD COLUMN IF NOT EXISTS titulo VARCHAR(100) NOT NULL DEFAULT '';
ALTER TABLE apuntes ADD COLUMN IF NOT EXISTS hora TIME;
ALTER TABLE apuntes ADD COLUMN IF NOT EXISTS hecho SMALLINT NOT NULL DEFAULT 0;
UPDATE apuntes SET titulo = LEFT(texto, 100), texto = CASE WHEN CHAR_LENGTH(texto) > 100 THEN texto ELSE '' END WHERE titulo = '';
```

**MySQL local (una sola vez; `crear_tablas.sql` ya trae las columnas para bases nuevas):** el servidor local da error 500 en `/api/apuntes` hasta correr esto en la base del dueño (la columna `hora` primero para que quede junto a `fecha`):

```sql
ALTER TABLE apuntes ADD COLUMN hora TIME NULL AFTER fecha, ADD COLUMN titulo VARCHAR(100) NOT NULL DEFAULT '' AFTER hora, ADD COLUMN hecho SMALLINT NOT NULL DEFAULT 0 AFTER texto;
UPDATE apuntes SET titulo = LEFT(texto, 100), texto = CASE WHEN CHAR_LENGTH(texto) > 100 THEN texto ELSE '' END WHERE titulo = '';
```

**Pruebas (9-dic-2026):** API 42/42 en MySQL y 42/42 en PostgreSQL real (`embedded-postgres`): crear con y sin hora y detalle, límites de 100 y 1.000 caracteres, horas inválidas, inyección SQL como texto, orden por hora, marcar y desmarcar, un usuario no ve, edita, marca ni borra las notas de otro (404), el usuario no se toma del cuerpo, rangos, y las notas antiguas migradas se leen. El SQL de Neon se corrió **dos veces** sobre la tabla antigua sin error. Pantalla en Chrome 27/27 (agregar con hora y detalle, mayúsculas, «Ver más», tachar, punto violeta/gris, recargar, editar, eliminar con confirmación) y widget centrado sin desborde a 768, 375 y 320 px (la «falla» de centrado que mostró el script era la barra de scroll de 15 px que cuenta `innerWidth`); Vite y ESLint `no-undef` limpios.

**Cómo volver al calendario anterior:** `git revert` de `fbf4166` en `main` y de `c780204` en `deploy/cloud` (o volver a `respaldo-antes-agenda` y `respaldo-nube-antes-agenda`); las 3 columnas nuevas pueden quedar en Neon sin uso (el código viejo no las pide).

**Cómo se publicó:** 1) el dueño corre el SQL de Neon de arriba, 2) crear `respaldo-antes-agenda` y `respaldo-nube-antes-agenda` sobre lo publicado (`main` `8935511`, `deploy/cloud` `557c168`), 3) subir **solo los commits de la v2.276** con el método de «Cómo se sube solo una parte» (más abajo): `cherry-pick` sobre `origin/deploy/cloud` y luego sobre `origin/main`, en worktrees temporales **sin enlaces a `node_modules`**; 4) `git push origin HEAD:deploy/cloud`, comprobar que `/api/apuntes` responda 401 y `/api/calendario` ya no devuelva datos, y después `git push origin HEAD:main`; 5) `gh api repos/rlunasanchez/hls-soluciones/deployments`. Si el código nuevo llega a Render antes que el SQL, guardar notas da error 500.

### PUBLICADO EL 9-DIC-2026: calendario + v2.274 + v2.275 (después la agenda v2.276)

**Qué se subió el miércoles 9-dic-2026** (con el SQL de Neon de la v2.269 ya corrido por el dueño: tabla `apuntes` y 5 índices por fecha):
1. `nube-calendario-listo` → `deploy/cloud` (Render quedó en `44386c6`; `/api/calendario` y `/api/apuntes` responden 401) y `calendario-listo` → `main` (Vercel `3a73494`). Solo el calendario y los apuntes (v2.269 y v2.270).
2. **v2.274 (solo frontend, `f5d112f` en `main`):** las listas de OT, Cotizaciones, Orden de Compra e Informes mostraban la fecha **un día antes en la web** (el dueño creó una OT el 9 y la lista decía 8). Causa: Neon entrega las columnas `DATE` como `2026-12-09T00:00:00.000Z` (medianoche UTC) y `new Date(valor).toLocaleDateString()` en Chile (UTC-3) da el día anterior a las 21:00; en local no se notaba porque MySQL entrega `…T03:00:00.000Z`. Ahora `fechaDia()` de `utils/fechas.js` lee el texto `AAAA-MM-DD` (formato `09-12-2026`) en `OrdenLista.jsx` y `DocumentoLista.jsx`. Además el «hoy» por defecto de los formularios nuevos (OT, cotización, OC, informe) usa `hoyIso()` (hora local) y no `toISOString()` (UTC: después de las 21:00 proponía el día siguiente). `aIso` y `hoyIso` pasaron de `calendario.js` a `fechas.js`. **Cómo volver:** `git revert f5d112f`.
3. **v2.275 (backend, `557c168` en `deploy/cloud` y `8935511` en `main`):** el año del número de OT (`OT-AAAA-NNNNN`) salía del reloj del servidor, que está en UTC; la noche del 31 de diciembre (desde las 21:00 en Chile) numeraba con el año siguiente. Ahora `utils/anioChile.js` (`anioChile()`, mismo archivo en las dos ramas) da el año en hora de Chile y `routes/ordenes.js` lo usa. Sin SQL de Neon. **Cómo volver:** `git revert` de esos commits.

**Revisión del resto de las fechas (9-dic):** estaban bien los PDF y los formularios (recortan el texto `AAAA-MM-DD`), las fechas con hora (`fechaCL` / `fechaHoraCL` convierten a Chile), la columna «Fecha» de Usuarios, el calendario y los filtros del backend. El único otro riesgo era el año del número de OT (v2.275).

**Regla para fechas (no repetir):** una columna `DATE` se muestra siempre con `fechaDia()` (o recortando el texto); **nunca** con `new Date(valor)` ni `toLocaleDateString()`. `new Date(...)` solo sirve para instantes con hora (`fechaCL`, `fechaHoraCL`). El «hoy» se obtiene con `hoyIso()`, nunca con `toISOString()`.

**Qué pasó con el «choque» (explicado para no asustarse):** v2.274 y v2.275 se hicieron en el `main` local (que ya trae la trazabilidad) y se **copiaron con `git cherry-pick`** sobre lo publicado (`origin/main` y `origin/deploy/cloud`, en un `git worktree` temporal) para no subir la trazabilidad. En `frontend/src/utils/calendario.js` el cherry-pick dio **conflicto**: la versión local importa además `destinos.js` (es de la trazabilidad) y la publicada no, y el arreglo tocaba esas mismas líneas. Se resolvió dejando solo `import { aIso, hoyIso } from "./fechas"` + `export { hoyIso }`, se compiló (Vite) y pasó el lint antes de subir. **Consecuencia:** el mismo arreglo existe con **dos números de commit** (local `c18a975`, `c83ba59` y `990d41c`; publicado `f5d112f`, `8935511` y `557c168`).

**Cómo se sube solo una parte (método usado el 9-dic, sin tocar la carpeta del dueño; **NUNCA enlazar `node_modules` con `mklink /J` hacia la carpeta del proyecto**: el 9-dic `git worktree remove --force` borró por el enlace el contenido de `frontend/node_modules` del dueño y hubo que reinstalarlo con `npm ci`; para compilar en un worktree, instalar sus propias dependencias o copiarlas):** `git worktree add --detach "$TEMP/hls-sube" origin/main` (o `origin/deploy/cloud`), `git cherry-pick <commit>` (resolver conflictos conservando solo lo del arreglo), compilar con `node node_modules/vite/bin/vite.js build` (con `node_modules` propias del worktree: `npm ci`, o una copia con `cp -r`, nunca un enlace), `git push origin HEAD:main`, y al terminar `git worktree remove --force` y `git worktree prune`. Con Bash de Claude Code el push usa el truco del `gh auth token` de AGENTS.md (`PowerShell` no estaba disponible). `npx` no corre en el shell de Claude Code («node no se reconoce»): usar `node node_modules/<paquete>/bin/<paquete>.js`.

### PUNTOS DE RESTAURACIÓN Y ETIQUETAS (actualizado el 9-dic-2026)

Etiquetas **locales** (se suben a GitHub con `git push origin <etiqueta>` solo con orden expresa; no publican nada):

| Etiqueta | Qué es | Commit |
|---|---|---|
| `respaldo-antes-calendario` / `respaldo-nube-antes-calendario` | La web **tal como estaba el 3-dic-2026** (`main` / `deploy/cloud`, v2.268) | `c0a4f8a` / `5510491` |
| `calendario-listo` / `nube-calendario-listo` | Solo el calendario y los apuntes (v2.269 y v2.270), lo que se publicó el 9-dic | `3a73494` / `44386c6` |
| `respaldo-antes-agenda` / `respaldo-nube-antes-agenda` | La web **antes de la agenda** (con el calendario, v2.274 y v2.275) | `8935511` / `557c168` |
| `agenda-publicar` / `nube-agenda-publicar` | La agenda v2.276 **tal como se publicó** el 9-dic | `fbf4166` / `c780204` |
| `trazabilidad-completa` / `nube-trazabilidad-completa` | El programa del 9-dic **con la trazabilidad completa** (código eliminado después; ver `docs/TRAZABILIDAD.md`) | `3c43e68` / `a509678` |
| `manual-listo` | El manual de uso recién armado, antes de ajustar sus imágenes | `a160067` |

- **Ver cómo estaba antes de un cambio sin tocar nada:** `git worktree add ../hls-antes <etiqueta>` (carpeta aparte; se quita con `git worktree remove ../hls-antes`).
- **Volver de verdad (si ya se publicó y se quiere deshacer):** `git revert` de los commits y publicar en el orden de siempre; las tablas y los índices nuevos de Neon pueden quedarse sin uso. No usar `--force` sin orden expresa del dueño.

### TRAZABILIDAD ELIMINADA DEL CÓDIGO (9-dic-2026) — cómo recuperarla en `docs/TRAZABILIDAD.md`

El cliente no necesita la trazabilidad por ahora y nunca se publicó. El dueño pidió quitarla del código y dejar un registro de cómo hacerla. **Qué se hizo:** `main` y `deploy/cloud` locales quedaron iguales a lo publicado (agenda v2.276) más la documentación, el manual de uso (sin la sección de Trazabilidad) y el arreglo de «Mi cuenta» (el token guarda el login como `usuario`: la pantalla de Usuarios mostraba «Usuario» vacío); las versiones v2.271 a v2.273 salieron del código y de este archivo y se guardaron en **`docs/TRAZABILIDAD.md`** (diseño, SQL de Neon, pruebas y seguridad), con dos parches (`docs/trazabilidad/trazabilidad-main.patch` y `-cloud.patch`) y las etiquetas `trazabilidad-completa` / `nube-trazabilidad-completa`. **Neon no necesita nada** (nunca recibió sus tablas). En el MySQL local las tablas `historial` e `historial_cambios` quedan sin uso.

### v2.269 y v2.270: calendario y apuntes en el inicio — PUBLICADA EL 9-DIC-2026 (reemplazada ese mismo día por la agenda v2.276)

**Qué es (pedido del dueño, 3-dic-2026):** un widget «Calendario» en el inicio (`Home`): un mes en español con un punto de color por cada tipo de fecha del día, y al elegir un día, un panel con sus fechas (un clic abre el documento en modo Ver) y los **apuntes personales** de ese día (agregar, editar y eliminar). Escritorio: columna a la derecha de las tarjetas (340 px); menos de 1000 px y celular: debajo de las tarjetas, a todo el ancho, con casillas de 44 px.
- **Qué fechas muestra:** de la OT el **ingreso, término y entrega** (solo si su casilla está marcada y la fecha existe, igual que en el formulario de la OT), y el **«válido hasta»** de cotizaciones y órdenes de compra. Colores: los de cada módulo, tomados de `utils/menuModulos.js`; el apunte usa el violeta de Contactos. No muestra emisiones.
- **Apuntes:** por fecha y **personales** (cada usuario ve, edita y borra solo los suyos: el servidor siempre filtra por el usuario del token), en mayúsculas, de 1 a 1000 caracteres.
- **Sin dependencias nuevas:** calendario de mes propio (no se usó `react-big-calendar`, pensado para una agenda completa).
- **Base de datos:** tabla `apuntes` (`usuario` = login del token, `fecha`, `texto`; **sin clave foránea a propósito**, para que el SQL de Neon no dependa de que `usuarios.usuario` sea único) e índices por fecha para que el rango de un mes no recorra todas las OT: `idx_ot_fecha_ingreso`, `idx_ot_fecha_termino`, `idx_ot_fecha_entrega`, `idx_cot_valido_hasta`, `idx_oc_valido_hasta` (también en `crear_tablas.sql`).
- **Backend (v2.269):** `routes/apuntes.js` (`GET ?desde&hasta`, `POST`, `PUT /:id`, `DELETE /:id`), `routes/calendario.js` (`GET ?desde&hasta`: un `UNION ALL` de las 5 fechas, con la fecha ya como texto `AAAA-MM-DD` para evitar desfases de zona horaria y tope de 2.000 eventos) y `utils/rangoFechas.js` (validación común; el rango máximo es de 62 días). Registrados en `server.js`.
- **Frontend (v2.270):** `components/inicio/CalendarioInicio.jsx` y `PanelDia.jsx`, `hooks/useCalendarioMes.js`, `utils/calendario.js` (fechas del mes, textos, colores y destino de cada evento, sin interfaz), `styles/calendario.css`; `pages/Home.jsx` solo suma el contenedor de dos columnas; `services/api.js` invalida el caché del calendario al guardar OT, cotizaciones y órdenes de compra. El eliminar usa el `BotonQuitar` existente.
- **Prueba:** API en MySQL temporal y en **PostgreSQL real** (35/35 en cada uno: validaciones, un usuario no ve ni toca los apuntes de otro, OT solo con casilla marcada, fechas sin desfase); con 60.000 OT el rango de un mes usa el índice y responde en 35 a 250 ms; pantalla en Chrome (34/34: escritorio, 900 px y celular de 375 px, cambiar de mes y «Hoy», abrir la OT, la cotización y la OC desde un evento, agregar, editar y eliminar un apunte, sin desborde ni errores de JavaScript); también contra la base real del dueño. Build y ESLint sin errores nuevos.
- **Datos de prueba en el MySQL local del dueño:** más fechas de diciembre en las OT `PRUEBA…` y 10 apuntes de ejemplo (5 para `admin` y 5 para `rluna`) que empiezan con `[EJEMPLO]`; se borran con `DELETE FROM apuntes WHERE texto LIKE '[EJEMPLO]%'`. La tabla y los índices ya se crearon en su MySQL local.
- **Calendario centrado en pantallas angostas (pedido del dueño):** hasta 1000 px el widget va debajo de las tarjetas, **centrado** y con el ancho de la pantalla hasta un máximo de 440 px (antes medía siempre 340 px y quedaba corrido). Error corregido: la regla de pantallas angostas estaba escrita antes de la regla base y esta le ganaba. Medido en 9 anchos (320 a 1366 px): márgenes izquierdo y derecho iguales y sin desborde.
- **Cerrar vuelve al calendario (pedido del dueño):** al abrir una OT, cotización u orden de compra desde un día del calendario, **Cerrar, Cancelar o la X llevan de vuelta al inicio con el mismo mes y día elegidos** (antes quedaban en el listado de ese módulo). El calendario manda `volverAInicio` (el día) en el estado de navegación; `useOrigenOT` (cotización y OC) y la pantalla de la OT lo recuerdan y `CalendarioInicio` lo lee de `useLocation().state.dia`. Abrir un documento desde otro lugar (listado, chips «Asociadas») no cambia. Probado en Chrome: 40/40, incluido el regreso con el mismo día desde la OT, la cotización y la OC. Cómo volver: quitar `volverAInicio` de esos tres hooks y de `CalendarioInicio.abrir`.
- **Inicio en blanco con un servidor sin reiniciar (visto el 3-dic-2026 y corregido):** si el backend local sigue corriendo con el código anterior, `/api/calendario` no existe y, como `frontend/dist` está construido, el servidor responde `200` con el `index.html`; el widget lo trataba como una lista (`eventos.forEach is not a function`) y toda la pantalla quedaba en blanco. Ahora `useCalendarioMes` solo acepta listas: si no lo son, el calendario muestra «No se pudo cargar el calendario… reinicia el servidor» y **el resto del inicio sigue funcionando** (probado simulando ese servidor: 8 tarjetas y cero errores de JavaScript; sin la corrección: 0 tarjetas). Regla: **tras actualizar el código, reiniciar siempre `node server.js`**.
- **Neon — lo corre el dueño en el SQL Editor** (línea en blanco al inicio; repetible). **Va ANTES de publicar** `deploy/cloud` (sin la tabla, el calendario del inicio mostraría un aviso de error):
```sql

CREATE TABLE IF NOT EXISTS apuntes (
  id SERIAL PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL,
  fecha DATE NOT NULL,
  texto TEXT NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT NOW(),
  fecha_actualizacion TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_apuntes_usuario_fecha ON apuntes (usuario, fecha);

CREATE INDEX IF NOT EXISTS idx_ot_fecha_ingreso ON ordenes_trabajo (fecha_ingreso);
CREATE INDEX IF NOT EXISTS idx_ot_fecha_termino ON ordenes_trabajo (fecha_termino);
CREATE INDEX IF NOT EXISTS idx_ot_fecha_entrega ON ordenes_trabajo (fecha_entrega);
CREATE INDEX IF NOT EXISTS idx_cot_valido_hasta ON cotizaciones (fecha_valido_hasta);
CREATE INDEX IF NOT EXISTS idx_oc_valido_hasta ON ordenes_compra (fecha_valido_hasta);
```
- **OJO al fusionar `main` en `deploy/cloud`:** `routes/apuntes.js` y `routes/calendario.js` son archivos distintos en cada rama (MySQL y PostgreSQL). Si `git merge main` los pisa o da conflicto, **conservar siempre la versión de `deploy/cloud`** (`git checkout --ours`) y portar a mano cualquier cambio nuevo (`$1…`, `RETURNING id`, `TO_CHAR`, `CAST … AS TEXT`, casillas `= TRUE`).
- **Cómo volver:** quitar `<CalendarioInicio />` y el contenedor `home-layout` de `pages/Home.jsx` (las tarjetas no cambiaron) o `git revert` de los commits; la tabla y los índices pueden quedarse sin uso (ver «Cómo eliminar un campo»).

### v2.268: campos Guía y Factura en la OT, que viajan a Cotización, Orden de Compra e Informe — publicada el 4-dic-2026 (SQL de Neon ya corrido por el dueño: 8 columnas comprobadas)

**Qué cambia (pedido del dueño):**
- **OT:** dos campos nuevos, **Guía** y **Factura** (texto en mayúsculas, hasta 30 caracteres), en la fila del buscador de equipo, al lado del botón; el botón «Registrar en Equipos» pasó a decir solo **«Registrar»** para ganar espacio (mismo ancho de fila; en móvil quedan debajo del buscador). Sin título: llevan el nombre como texto de ayuda y como tooltip. Salen en el PDF de la OT (en «Datos de Equipo», como un solo campo combinado, igual que «Marca / Modelo»: fila 1 **Equipo | Marca / Modelo | Serie**, fila 2 **Contador Pág. | Nivel de Tinta | Guía / Factura** («GD-1001 / FAC-5001»; si solo hay una, el título dice solo «Guía» o «Factura»). Se probó antes con 4 columnas y con una fila aparte, pero se veía desordenado. Cómo volver a esa versión: `git show 2f6d708:frontend/src/utils/ordenServicioDoc.js`).
- **Viajan al crear desde la OT** (se copian, y después se pueden corregir en cada documento): **Cotización** y **Orden de Compra** (dos campos en «Ejecutivo y Condiciones», componente común `DocEjecutivoCondiciones`; en la OC también cuando el proveedor es Persona) e **Informe técnico** (en «Datos del equipo»). Salen en los cuatro PDF: OT, cotización (junto a la Condición), OC («Otros datos») e informe (dentro de «En revisión efectuada a:», entre Ingreso y Falla reportada). Si están vacíos no se imprime nada.
- **Base de datos:** columnas `guia` y `factura` (`VARCHAR(30)`) en `ordenes_trabajo`, `cotizaciones`, `ordenes_compra` e `informes_tecnicos` (en `crear_tablas.sql`). Backend: `CAMPOS_GUIA_FACTURA` en `utils/documentoComercial.js` (compartido por los tres documentos) y dos líneas en `utils/camposOrden.js`. **El listado de la OT (`GET /api/ordenes`) también las trae** (sin eso, crear un documento o el PDF desde el menú «Acciones» de la lista salía sin Guía ni Factura; la prueba lo detectó). Frontend: `guiaFacturaDeOrden` en `utils/documentoFormato.js`; nueva clase `of-col-23` (columnas 2 y 3 de la fila; en móvil una columna) en `styles/OrdenTrabajo.css`.
- **Prueba (MySQL temporal + Chrome):** 16 comprobaciones en pantalla (OT con los campos en la misma línea del buscador, escribir en mayúsculas y guardar, Cotización, OC e Informe reciben los datos desde el menú de la lista, el informe se guarda con ellos, móvil sin scroll horizontal, sin errores de JavaScript); API de cotización y OC: crear, editar y vaciar; los 4 PDF imprimen los datos y no imprimen nada si están vacíos; build y ESLint sin errores nuevos.
- **«Buscar por Modelo», Guía y Factura con el mismo aspecto que los demás inputs:** tenían el borde puesto en línea (`style`), que anulaba el cambio de color al hacer clic; ahora usan solo la clase `ot-search` (borde azul y sombra al enfocar, esquinas de 6 px, misma transición y alto). Comprobado en Chrome: los cuatro inputs dan el mismo resultado.
- **PostgreSQL real (embedded-postgres):** el SQL de Neon corrido dos veces desde este mismo archivo, y OT (crear, leer, listar, editar y vaciar), cotización, OC e informe guardan y devuelven guía y factura: 10/10.
- **Datos de prueba del dueño (MySQL local) para comparar:** se llenaron guía y factura en 12 registros `PRUEBA…` (OT 02800, 02801, 02803 y 02805; sus cotizaciones, órdenes de compra e informes asociados) con distintas combinaciones (ambos, solo guía, solo factura, ninguno); los demás quedan vacíos. No se tocó la cotización 2800 del dueño.
- **Neon — lo corre el dueño en el SQL Editor** (línea en blanco al inicio; repetible). **Va ANTES de publicar** `deploy/cloud` (sin las columnas, guardar una OT daría error 500):
```sql

ALTER TABLE ordenes_trabajo ADD COLUMN IF NOT EXISTS guia VARCHAR(30), ADD COLUMN IF NOT EXISTS factura VARCHAR(30);
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS guia VARCHAR(30), ADD COLUMN IF NOT EXISTS factura VARCHAR(30);
ALTER TABLE ordenes_compra ADD COLUMN IF NOT EXISTS guia VARCHAR(30), ADD COLUMN IF NOT EXISTS factura VARCHAR(30);
ALTER TABLE informes_tecnicos ADD COLUMN IF NOT EXISTS guia VARCHAR(30), ADD COLUMN IF NOT EXISTS factura VARCHAR(30);
```
- **MySQL local del dueño:** las 8 columnas ya se agregaron (4 de `guia` y 4 de `factura`) con un `ALTER TABLE ... ADD COLUMN` comprobando antes que no existieran.
- **Cómo volver:** `git revert` del commit de la versión. Las columnas pueden quedarse sin uso (ver «Cómo eliminar un campo» más arriba).

### v2.267: auditoría de consultas de Orden de Compra e Informes — publicada el 4-dic-2026 (SQL de Neon ya corrido por el dueño)

**Alcance:** backend (MySQL en `main`, portado a PostgreSQL en `deploy/cloud`) y SQL de índices para Neon. Mismo criterio de la auditoría de v2.223 a v2.225.

- **Revisado y bien:** listados paginados y filtrados en el servidor (una consulta más el conteo), sin consultas repetidas por fila, índices en `cliente_id`, `contacto_id`, `direccion_id`, `orden_id` y folio (MySQL y Neon), ítems guardados en una sola consulta y borrado en cascada.
- **Corregido: folio repetido con guardados simultáneos.** Cotización, Orden de Compra e Informe calculaban el folio como «máximo + 1» sin protección: con varios guardados a la vez, el segundo daba error 500 (con 15 simultáneos, el código viejo guardó solo 2 o 3). Ahora los guardados se numeran **de a uno** con una cola (`utils/colaNumeracion.js`, nueva y compartida con la OT, que la tenía copiada en `ordenes.js`) y, si la base igual rechaza un folio repetido (otro proceso), se rehace la transacción con el siguiente (hasta 5 veces; `esNumeroRepetido(err, "folio")`). Un solo cambio en la fábrica `routes/documentoComercial.js` sirve a los tres módulos.
- **Prueba:** 30 guardados simultáneos por módulo en MySQL y en PostgreSQL reales: 30/30 con folios distintos; dos servidores a la vez contra el mismo PostgreSQL: 40/40 por módulo con folios distintos; la OT sigue numerando bien (20/20 en MySQL).
- **Índices de búsqueda para Neon** (los filtros «cliente» de la OC y de Informes y «N° de OT» de Informes hacen `LIKE '%…%'` y recorrían toda la tabla; Cotizaciones y OT ya los tenían desde v2.224). **Los corre el dueño en el SQL Editor de Neon** (empezar con una línea en blanco; repetible; no importa el orden de publicación). Comprobado con 30.000 filas y `EXPLAIN`: el planificador usa los tres:
```sql

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_oc_cliente_trgm ON ordenes_compra USING gin (lower(cliente) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_inf_cliente_trgm ON informes_tecnicos USING gin (lower(cliente) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_inf_orden_numero_trgm ON informes_tecnicos USING gin (lower(orden_numero) gin_trgm_ops);
```
- **No se cambió (decidido):** el filtro por **folio** (`CONCAT('', folio) LIKE`) recorre la tabla, pero es una columna entera de pocos miles de filas y no se puede indexar igual en MySQL y PostgreSQL con el mismo código; no compensa. En MySQL no existe un índice equivalente a `pg_trgm`; con estos volúmenes no importa.
- **Cómo volver:** `git revert` del commit de la versión. Los índices se quitan con `DROP INDEX IF EXISTS idx_oc_cliente_trgm, idx_inf_cliente_trgm, idx_inf_orden_numero_trgm;`.

### v2.266: «Favor facturar a» de la OC con letra de 8 pt — publicada el 4-dic-2026

**Qué cambia:** los datos del recuadro «Favor facturar a» del PDF de la OC bajan de 9 pt a 8 pt (`.facturar .f .v` en `utils/ordenCompraDoc.js`); el resto del PDF queda en 9 pt.
- **Cómo volver:** quitar `font-size: 8pt;` de esa línea, o `git revert` del commit.

### v2.265: recuadro «Favor facturar a» de la OC más angosto — publicada el 4-dic-2026

**Qué cambia:** el recuadro «Favor facturar a» del PDF de la OC ya no se estira hasta los totales: mide lo que ocupa su contenido (se recoge por la derecha hacia la izquierda) y los totales quedan a la derecha. Los datos van en **una sola grilla de 2 columnas** (así las columnas quedan alineadas entre filas): RUT | Razón social, Giro (fila completa), Dirección | Ciudad, Email | Teléfono; sin líneas. Solo CSS y HTML de `utils/ordenCompraDoc.js` (se borraron las clases `fac-2` y `fac-dir`). El ancho mínimo lo marca la razón social («HLS SOLUCIONES INFORMÁTICAS E.I.R.L.»); para hacerlo aún más angosto habría que partir esa línea en dos.
- **Cómo volver:** `git checkout 3f5a90e -- frontend/src/utils/ordenCompraDoc.js`.

### v2.264: razón social completa «HLS Soluciones Informáticas E.I.R.L.» — publicada el 4-dic-2026

**Qué cambia:** en «Favor facturar a» de la OC la razón social decía «HLS Soluciones E.I.R.L.» (faltaba «Informáticas»). Se corrigió en la fuente única, `EMPRESA_RAZON_SOCIAL` de `utils/empresa.js`, así que queda igual en todos los lugares donde sale: el recuadro «ORDEN DE COMPRA / Folio» y el de «INFORME TÉCNICO» del encabezado, el sello del informe y la firma del informe. Verificado en PDF reales (cabe en el recuadro y en el sello).
- **Cómo volver:** `git checkout 6149757 -- frontend/src/utils/empresa.js`.

### v2.263: se elimina el campo «Uni.» de la Orden de Compra y la fila de ítems queda en una sola línea — publicada el 4-dic-2026

**Qué cambia:**
- **«Uni.» eliminado de la OC** (decisión del dueño): sale del formulario, del PDF (la tabla de la OC queda con las mismas columnas que la cotización: SKU, Detalle, Cant., Neto, Desc., Total), del servidor (`routes/ordenesCompra.js` ya no lee ni guarda `unidad`; `cotizacionTotales.js` tampoco) y de `crear_tablas.sql`. Se borró todo el código que existía solo por ese campo (`conUnidad`, `itemOC`, `itemNuevo`, los anchos de 7 columnas): la OC y la cotización usan ahora exactamente el mismo ítem. **La columna `unidad` de `ordenes_compra_items` queda sin uso** en las bases que ya la tienen (tu MySQL local y Neon); no molesta. Si se quiere borrarla: `ALTER TABLE ordenes_compra_items DROP COLUMN unidad;` (opcional).
- **El basurero y todos los campos del ítem quedan en la misma línea** en escritorio, en la cotización y en la OC (al ensanchar el SKU en v2.262 se partía la fila): separación entre campos de 4 px, Cant. de 48 px y Detalle con un mínimo de 60 px (`DocItemCard.jsx`). En pantallas angostas la fila se sigue partiendo, como antes.
- **Prueba (MySQL + Chrome):** servidor: 36 respuestas de Cotización y OC iguales a la línea base salvo el campo `unidad`, que ya no aparece; pantalla: **12 de 12** filas en una sola línea (1920, 1600, 1366, 1280, 1100 y 1024 px, cotización y OC) y SKU de 12 caracteres completo en 3 anchos; PDF de la OC sin «Uni.»; build y ESLint sin errores.
- **Neon: NO hace falta ningún cambio** (ver «Cómo eliminar un campo» más abajo). Publicada sin SQL; la columna `unidad` quedó sin uso en Neon y en MySQL.
- **Cómo volver:** `git checkout d5a0021 -- frontend backend` (deja v2.262).

### v2.262: SKU de 12 caracteres, Descuento angosto y RUT del proveedor como campo propio — publicada el 4-dic-2026

**Qué cambia** (frontend, sin servidor ni SQL):
- **SKU de 12 caracteres visibles** en el formulario de la cotización y de la OC (ancho de 70 a 128 px, `DocItemCard.jsx`) y **en todos los PDF con SKU** (cotización y OC, que comparten `tablaItems`: columna de 22 a 30 mm en `pdfDocumento.js`). No se limita lo que se escribe (la base admite 100). Un SKU de 12 a 13 caracteres normales se ve completo; 12 letras muy anchas seguidas (WWWWWWWWWWWW) se parten en dos líneas.
- **Descuento más angosto** (de 78 a 58 px): cabe «100» y el «%» con un pequeño espacio al lado, y la etiqueta «Descuento» sigue completa. Medido en Chrome: sin texto recortado.
- **OC, tarjeta Proveedor del PDF:** el RUT pasa a ser un campo propio con su etiqueta «RUT» arriba, al lado de la razón social, y desaparece el punto «·» que los unía (`ordenCompraDoc.js`).
- **Prueba:** Chrome (cotización y OC en 1366, 768 y 375 px: 24 comprobaciones del SKU completo y sin desborde) y PDF reales; build y ESLint sin errores.
- **Cómo volver:** `git checkout b42cd34 -- frontend/src/components/comunes/DocItemCard.jsx frontend/src/utils/pdfDocumento.js frontend/src/utils/ordenCompraDoc.js`.

### Informes Técnicos (v2.257 a v2.261): PUBLICADOS el 3-dic-2026

**Estado (3-dic-2026): PUBLICADO.** El dueño corrió el SQL en Neon (la tabla `informes_tecnicos` tiene **35 columnas**: las 33 de la definición más `fecha_creacion` y `fecha_actualizacion`), se subió `deploy/cloud` (Render) y luego `main` (Vercel), con las etiquetas `respaldo-antes-informes` y `respaldo-nube-antes-informes`. Falta que el dueño pruebe con registros nuevos en la web. Lo que sigue describe el plan previo a publicar.

**Resumen:** v2.257 fábrica de rutas con ítems opcionales (Cotización y OC idénticas); v2.258 backend (tabla `informes_tecnicos`, API `/api/informes`, sincronización con los mantenedores); v2.259 pantalla y PDF tipo carta con sello automático; v2.260 flujo desde la OT (botón, chip «Informes Asociados», punto en la lista). El informe **solo se crea desde la OT**, lleva el cliente (empresa o persona) con su contacto y dirección y los 9 datos de la OT, y la conclusión la escribe el usuario.

**Pruebas hechas:** MySQL (base temporal): API de informes 39 de 39, Cotización y OC idénticas (36 respuestas), recorrido en Chrome 30 de 30 (sin «Nuevo» suelto, los 9 datos viajan, guarda y vuelve a la OT, chip, punto, «Más» del formulario, sin desborde a 320/375/768/1024 px, sin errores de JavaScript) y PDF real con el sello; los PDF de OC, cotización y OT no cambian. **PostgreSQL real (`embedded-postgres`) con el SQL de Neon tal cual está en v2.258:** API de informes 39 de 39, Cotización y OC de la nube idénticas (36 respuestas antes y después del merge) y la consulta `informes_count` correcta. Build y ESLint (`no-undef`) sin errores.

**Orden para publicar (solo con orden expresa del dueño):**
1. **Neon:** el dueño corre en el SQL Editor **el bloque SQL de v2.258** (crea `informes_tecnicos`; empezar con una línea en blanco y revisar la primera palabra; se puede correr más de una vez). **Antes que nada:** si el código llega a Render sin la tabla, fallan las ediciones de clientes, contactos y direcciones y el listado de OT.
2. `git push origin deploy/cloud` (Render) y comprobar que despliegue (`/api/informes` debe dar 401, no 404).
3. `git push origin main` (Vercel). Subir también las etiquetas: `git push origin respaldo-antes-informes respaldo-nube-antes-informes`.
4. Probar en la web con **registros nuevos**: desde una OT usar Acciones → Informe, escribir la conclusión, guardar, abrir el PDF y revisar el sello; ver el chip y el punto en la OT; editar el cliente y comprobar que el informe se actualiza; mirar en el celular.

**Si algo no gusta:** etiquetas `respaldo-antes-informes` (`main`, `2edd096`) y `respaldo-nube-antes-informes` (`deploy/cloud`, `a5b6ea4`); cada versión tiene su «cómo volver».

### v2.260: Informes Técnicos desde la OT (botón, chip «Informes Asociados» y punto en la lista) — publicada el 3-dic-2026

**Qué es:** el informe se crea **solo desde la OT** (no hay «nuevo informe» suelto). En el menú **Acciones** de la lista de OT (ya existía «Informe») y en el menú **«Más» del formulario de la OT** (nuevo) se elige **Informe**: abre el informe con los datos de esa OT y, al guardar o cancelar, vuelve a la OT. En la OT aparece el chip **«Informes Asociados»** (cada «N° 1» abre ese informe), el contador **«Informes: N»** en la cabecera azul y, en la lista de OT, el punto naranja de la columna **«Informe»** (color del módulo, `inf-dot`).
- **Reutilización:** `OrdenAsociados.jsx` pasó a una lista de tipos (cotizaciones, órdenes de compra, informes): para otro documento asociado basta una línea; el punto de la lista es el componente `PuntoAsociado.jsx` (reemplaza el código repetido de cotización y OC); `useAsociadosDeOrden` suma `informes`; `GET /api/ordenes` suma `informes_count` (subconsulta con índice `idx_inf_orden_id`).
- **Prueba (MySQL + Chrome, base temporal):** el recorrido completo de v2.259 más el punto, el chip, el contador, «Cancelar vuelve a la OT» y el «Más» del formulario; ESLint (`no-undef`) y build sin errores.
- **Cómo volver:** `git revert` de este commit (deja v2.259).

### v2.259: Informes Técnicos, pantalla y PDF con sello automático — publicada el 3-dic-2026

**Qué es:** la página **Informes Técnicos** (antes vacía) y el **PDF tipo carta** (formato de tu ejemplo, con el encabezado de la Orden de Compra).
- **Pantalla** (`pages/Informes.jsx`, 100 líneas): listado con filtros Folio / Cliente / N° de OT, columna Equipo, punto «Con OT», **sin botón «Nuevo»** (el mensaje vacío explica que se crean desde la OT) y sin columna Total. Formulario: el cliente (**empresa o persona**) con su contacto y dirección (los componentes de la OT) y a la derecha los **9 datos de la OT** (equipo, marca, modelo, serie, nivel de tinta, contador de páginas, N° de OT, fecha de ingreso y falla), más fecha, atención, ejecutivo y la **conclusión, que escribe el usuario** (parte vacía, sin plantilla).
- **PDF** (`utils/informeDoc.js`, 74 líneas): recuadro «INFORME TÉCNICO / Folio N° / RUT y razón social de HLS», «Santiago, 3 de diciembre de 2026», «Sr. (es): cliente», «Atención», «De nuestra consideración…», «En revisión efectuada a:» con los datos, la conclusión tal como se escribió, «Saludos cordiales», y la **firma con el sello automático** (timbre circular SVG con la razón social, el RUT y la fecha, más una marca de agua suave con el logo). Letra de 9 pt como los demás PDF, `@page` margen 0, sin logo Brother (decisión del dueño por ahora).
- **Reutilización:** `DocumentoLista` (opciones `sinTotal` y sin botón «Nuevo»), `DocumentoFormulario` (prop `derecha` para reemplazar la columna de ítems), `useDocumentoFormulario/Pagina`, `useListadoPaginado`, `useOrigenOT`, `terceroDesdeOrden`; `pdfDocumento.js` suma `cajaTitulo` y `ESTILOS_CAJA_TITULO` (el recuadro de título y folio, que ahora usan la OC y el informe), `selloSvg` y `marcaAgua`. Archivos nuevos: `components/informes/{InformeFormEquipo,InformeFormTexto}.jsx`, `hooks/{useInformesListado,useInformeDesdeNavegacion}.js`, `utils/{informeFormato,informeDoc}.js` (357 líneas en total para todo el módulo en el frontend).
- **Prueba (MySQL + Chrome):** 30 comprobaciones del recorrido (lista sin «Nuevo»; Acciones → Informe trae los 9 datos, el cliente, el contacto y la dirección; conclusión vacía; guardar crea el folio 1 y vuelve a la OT; la lista muestra la fila; sin desborde a 320, 375, 768 y 1024 px; sin errores de JavaScript) y el PDF con el informe real guardado. **Los PDF de OC, cotización y OT no cambian** (HTML idéntico, salvo un comentario del CSS de la OC). No se probó el diálogo de impresión real.
- **Cómo volver:** `git revert` de este commit (deja v2.258, con el backend sin pantalla).

### v2.258: Informes Técnicos, backend (tabla, API `/api/informes`, sincronización con los mantenedores) — publicada el 3-dic-2026

**Qué es:** servidor y base de datos del módulo de Informes Técnicos (carta al cliente que se crea **solo desde una OT**). La pantalla y el PDF vienen en v2.259; el flujo desde la OT en v2.260.
- **Tabla nueva** `informes_tecnicos` (en `crear_tablas.sql`; no se toca ninguna existente): folio desde **1**, fecha, «atención», el **cliente (empresa o persona)** con su contacto y dirección (mismas columnas y vínculos que cotización y OC), los **9 datos de la OT** (equipo, marca, modelo, serie, nivel de tinta, contador de páginas, N° de OT, fecha de ingreso y falla), la conclusión (texto que escribe el usuario) y el ejecutivo que firma. Sin ítems ni montos; `orden_id` con `ON DELETE SET NULL` (si se borra la OT, el informe conserva su copia).
- **API** `routes/informes.js` (~25 líneas de configuración sobre la fábrica, que desde v2.257 admite documentos sin ítems): `GET /api/informes?pagina=&limite=&folio=&cliente=&orden=&orden_id=`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`. Folio = máximo + 1; el ejecutivo es el usuario logueado.
- **Sincronización:** `informes_tecnicos` se suma a las tablas que siguen al cliente (`routes/clientes.js`) y al contacto y la dirección (`routes/ordenesVinculos.js`): editar el cliente, el contacto o la dirección actualiza los informes vinculados; borrar un contacto o dirección los desvincula conservando la copia.
- **Prueba (MySQL, base temporal):** 39 casos de la API de informes (folios, los 9 datos, empresa y persona, sin ítems ni montos, listado, filtros, editar, sincronización con cliente/contacto/dirección, desvincular, OT eliminada, eliminar y folio) y **la regresión de Cotización y OC idéntica** (36 respuestas, antes y después de agregar informes).
- **SQL de Neon (lo corre el dueño ANTES de desplegar el backend; si no, fallan las ediciones de clientes, contactos y direcciones; empezar con una línea en blanco, se puede correr más de una vez):**

```sql

CREATE TABLE IF NOT EXISTS informes_tecnicos (
  id SERIAL PRIMARY KEY,
  folio INTEGER NOT NULL UNIQUE,
  fecha_emision DATE NOT NULL,
  atencion VARCHAR(200),
  cliente VARCHAR(200) NOT NULL,
  rut VARCHAR(20),
  fono_principal VARCHAR(50),
  email VARCHAR(100),
  cliente_tipo VARCHAR(10) DEFAULT 'EMPRESA',
  cliente_id INTEGER REFERENCES clientes(id) ON DELETE SET NULL,
  contacto VARCHAR(200),
  fono_contacto VARCHAR(50),
  email_contacto VARCHAR(100),
  cargo_contacto VARCHAR(100),
  contacto_id INTEGER,
  direccion VARCHAR(300),
  ciudad VARCHAR(100),
  comuna VARCHAR(100),
  direccion_id INTEGER,
  equipo VARCHAR(100),
  marca VARCHAR(100),
  modelo VARCHAR(100),
  serie VARCHAR(100),
  nivel_tinta VARCHAR(100),
  contador_paginas VARCHAR(50),
  fecha_ingreso DATE,
  falla TEXT,
  conclusion TEXT,
  ejecutivo VARCHAR(100),
  ejecutivo_fono VARCHAR(20),
  ejecutivo_email VARCHAR(100),
  orden_id INTEGER REFERENCES ordenes_trabajo(id) ON DELETE SET NULL,
  orden_numero VARCHAR(50),
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_inf_cliente_id ON informes_tecnicos (cliente_id);
CREATE INDEX IF NOT EXISTS idx_inf_contacto ON informes_tecnicos (contacto_id);
CREATE INDEX IF NOT EXISTS idx_inf_direccion ON informes_tecnicos (direccion_id);
CREATE INDEX IF NOT EXISTS idx_inf_orden_id ON informes_tecnicos (orden_id);
```

- **Cómo volver:** `git checkout respaldo-antes-informes -- backend/server.js backend/routes/clientes.js backend/routes/ordenesVinculos.js backend/crear_tablas.sql` y borrar `routes/informes.js`, `utils/camposInforme.js` y `utils/filtrosInformes.js`. La tabla puede quedarse sin dañar nada.

### v2.257: la fábrica de rutas de documentos admite documentos sin ítems ni montos — publicada el 3-dic-2026

**Qué es:** primer paso de Informes Técnicos. `routes/documentoComercial.js` (la fábrica de Cotización y OC) ahora trata los ítems y los montos como **opcionales**: si el documento no define `tablaItems` (el informe técnico), no lee, guarda ni calcula ítems/montos. **Cotización y OC no cambian:** 36 respuestas de su API (crear, leer, listar, filtros, editar, eliminar, sincronización con el cliente, OC exenta) idénticas antes y después, en MySQL. La versión PostgreSQL se porta con el backend de informes (v2.258).
- **Cómo volver:** `git checkout respaldo-antes-informes -- backend/routes/documentoComercial.js`.

### Punto de restauración antes de Informes Técnicos (3-dic-2026, sin cambios de código)

**Qué es:** antes de construir el módulo **Informes Técnicos** (carta al cliente creada desde la OT; plan aprobado el 3-dic-2026) se dejó este respaldo. Estado respaldado: todo publicado hasta **v2.256**, `main` = `2edd096` y `deploy/cloud` = `a5b6ea4`, iguales a GitHub.
- **Etiquetas (solo locales por ahora; se suben con la publicación):** `respaldo-antes-informes` (→ `2edd096`, `main`) y `respaldo-nube-antes-informes` (→ `a5b6ea4`, `deploy/cloud`).
- **Cómo volver a un archivo:** `git checkout respaldo-antes-informes -- <archivo>` (en `main`) o `git checkout respaldo-nube-antes-informes -- <archivo>` (en `deploy/cloud`). Ver todo lo cambiado: `git diff respaldo-antes-informes..main --stat`.
- **Base de datos:** el módulo solo **agrega** la tabla `informes_tecnicos`; no cambia ninguna tabla existente. Para quitarla (solo si no se usa y el código de la nube ya no la referencia): `DROP TABLE IF EXISTS informes_tecnicos;`.
- **Versiones previstas:** v2.257 fábrica con ítems opcionales (Cotización y OC idénticas), v2.258 backend de informes y SQL de Neon, v2.259 pantalla y PDF con sello, v2.260 flujo desde la OT (menú, chip y punto).

### v2.256: auditoría de código y limpieza (menús unificados, código sin uso borrado) — publicada el 3-dic-2026

**Qué se hizo:** auditoría de tamaño, duplicación y código sin usar, y la limpieza que salió de ella. **No cambia nada de lo que ve el usuario.**
- **Auditoría:** ningún archivo pasa de ~400 líneas (el mayor: `OrdenTrabajo.jsx` 384). La OC propia son 466 líneas en 14 archivos; las piezas comunes de documentos 1.194; la cotización 345 (copiarla habría sumado unas 1.150 líneas para la OC). Ningún nombre sin definir (ESLint `no-undef` y `react/jsx-no-undef`: 0 errores) y el build compila.
- **Menús «Acciones» unificados:** la lógica de abrir, cerrar al hacer clic fuera y posicionar el desplegable estaba **copiada idéntica en 7 componentes** (Cliente, Contacto, Dirección, Equipo, OT, el «Más» de la OT y el común de Cotización/OC). Ahora vive en un solo hook, `hooks/useMenuFlotante.js` (38 líneas); los 7 menús bajaron de 481 a 303 líneas. Para un menú nuevo basta usar el hook.
- **Código sin usar borrado (servidor):** `armarInsertCotizacion`, `armarUpdateCotizacion`, `armarInsertOrdenCompra`, `armarUpdateOrdenCompra` (las reemplazó la fábrica de rutas) y la lista `TIPOS_COMPRA` del servidor; `ESTADOS` quedó privada.
- **Prueba:** build y ESLint sin errores; las rutas del servidor cargan; **42 de 42 pruebas** de los 7 menús en un DOM simulado (abre, cierra fuera, ejecuta la opción y se cierra, alterna) y el bloque reemplazado era idéntico byte a byte en las 7 copias. No se probó en el navegador real.
- **Pendiente menor (no tocado):** los hooks `useCotizacionDesdeNavegacion` y `useOrdenCompraDesdeNavegacion` (30 líneas cada uno) se parecen, pero tienen reglas distintas; 4 avisos antiguos de variables sin usar (`ordenes` en `OrdenTrabajo.jsx`, `adjuntosAntiguos` en `validarOrden.js`, `label` y `_delCatalogo`).
- **Cómo volver:** `git revert` del commit de v2.256.

### v2.255: «Favor facturar a» de la OC vuelve a como estaba en v2.253 — publicada el 2-dic-2026

**Qué cambia:** a pedido del dueño, el recuadro **«Favor facturar a»** del PDF de la OC se devuelve a la versión anterior a v2.254: **RUT | Razón social**, **Giro**, **Dirección | Ciudad**, **Email | Teléfono**, sin líneas y con las segundas columnas alineadas. Se deja de usar la columna única con poca separación de v2.254. La web tuvo v2.254 hasta esta publicación.
- **Cómo volver a v2.254:** `git checkout c2e6fba -- frontend/src/utils/ordenCompraDoc.js`.

### v2.254: «Favor facturar a» de la OC en una sola columna, con poca separación — publicada el 2-dic-2026

**Qué cambia:** el recuadro **«Favor facturar a»** del PDF de la OC lleva los mismos datos (RUT, razón social, giro, dirección, ciudad, email y teléfono) **uno bajo el otro**, sin líneas y con **mucha menos separación vertical** entre campos (espacio entre filas de 0,3 mm y etiqueta más pegada a su valor). Reemplaza el orden en dos columnas de v2.252/v2.253. Solo `utils/ordenCompraDoc.js`. Verificado con un PDF real.
- **Cómo volver:** `git checkout 4566680 -- frontend/src/utils/ordenCompraDoc.js` (deja v2.253).

### v2.252: orden de «Favor facturar a» en el PDF de la OC — publicada el 2-dic-2026

**Qué cambia:** el recuadro **«Favor facturar a»** ahora va así, sin líneas: **RUT** con la **razón social al lado**; abajo el **giro**; abajo la **dirección** (la de HLS ya incluye la ciudad: «Garcia Reyes 55-F, Santiago»); y abajo el **email** con el **teléfono al lado**. Antes iba todo en una columna (RUT, nombre, dirección, giro, ciudad, email, teléfono). La etiqueta «Nombre» pasa a «Razón social» y la «Ciudad» ya no sale aparte (está en la dirección). Solo `utils/ordenCompraDoc.js`. Verificado con un PDF real.
- **Cómo volver:** `git checkout 99de385 -- frontend/src/utils/ordenCompraDoc.js`.

### v2.251: «Favor facturar a» de la OC con los datos uno bajo el otro y sin líneas — publicada el 2-dic-2026

**Qué cambia:** en el recuadro **«Favor facturar a»** del PDF de la OC, los datos (RUT, nombre, dirección, giro, ciudad, email y teléfono) van **en una sola columna, uno bajo el otro**, y **sin la línea** bajo cada valor (antes iban de a dos por fila con línea). El recuadro y su ubicación junto a los totales no cambian. Solo CSS en `utils/ordenCompraDoc.js` (`.facturar .grid`, `.facturar .f .v`). Verificado con un PDF real: cabe en la hoja.
- **Cómo volver:** `git checkout ab8df85 -- frontend/src/utils/ordenCompraDoc.js`.

### v2.250: división Ejecutivo comprador / Proveedor 2 cm a la izquierda en el PDF de la OC — publicada el 2-dic-2026

**Qué cambia:** en el PDF de la Orden de Compra, la división entre las tarjetas **Ejecutivo comprador** y **Proveedor** se corrió **2 cm a la izquierda** del centro: «Ejecutivo comprador» queda 2 cm más angosta y «Proveedor» 2 cm más ancha (columnas `calc(50% - 22mm) 1fr` en `.dos`, `utils/ordenCompraDoc.js`). Verificado con un PDF real: caben el fono y el correo del ejecutivo.
- **Cómo volver:** `git checkout 53d2122 -- frontend/src/utils/ordenCompraDoc.js` (o poner `1fr 1fr` en `.dos`).

### v2.249: fono y correo del proveedor lado a lado en el PDF de la OC — publicada el 2-dic-2026

**Qué cambia:** en la tarjeta **Proveedor** del PDF de la Orden de Compra, el **Fono** y el **Email** van en la misma fila (el correo con más ancho que el fono) en vez de uno bajo el otro; el resto de la tarjeta no cambia. Solo `utils/ordenCompraDoc.js`. Verificado con un PDF real.
- **Cómo volver:** `git checkout 33b02b5 -- frontend/src/utils/ordenCompraDoc.js`.

### v2.248: «Otros datos» del PDF de la OC sin la línea bajo cada texto — publicada el 2-dic-2026

**Qué cambia:** en el PDF de la Orden de Compra, la tarjeta **«Otros datos»** (estado, fecha de emisión, moneda, centro de costo, válido hasta, condición y comentario) ya no lleva la línea fina bajo cada valor; las demás tarjetas la conservan. Solo CSS: clase `sin-linea` en `utils/ordenCompraDoc.js`. Verificado con un PDF real.
- **Cómo volver:** `git checkout a516dbd -- frontend/src/utils/ordenCompraDoc.js`.

### v2.247: «Favor facturar a» de la OC en un recuadro cerrado — publicada el 2-dic-2026

**Qué cambia:** en el PDF de la Orden de Compra, el bloque **«Favor facturar a»** (datos fijos de HLS) queda dentro de un **recuadro cerrado**, con el mismo borde y esquinas redondeadas de las demás tarjetas, en el mismo lugar (a la izquierda de los totales, dentro de «Detalle»). Antes era texto suelto sin borde. Solo CSS: `.facturar` en `utils/ordenCompraDoc.js`. Verificado con un PDF real (cabe en una hoja y queda alineado con los totales).
- **Cómo volver:** `git checkout a78e9e6 -- frontend/src/utils/ordenCompraDoc.js`.

### v2.246: misma letra y tamaño en los tres PDF (estandarizar) — publicada el 2-dic-2026

**Qué cambia:** todo lo que se escribe usa **la misma letra a 9 pt** en la Orden de Servicio, la Cotización y la Orden de Compra. Ya compartían la familia de letra; se igualaron los tamaños: textos largos de la OT (falla, informe técnico, observaciones) de 8,5 a **9 pt**, cápsulas de insumos de 7,5 a **9 pt**, y en cotización y OC el **SKU** y la **descripción** del ítem de 7,5 a **9 pt** (se siguen distinguiendo por el color gris). No cambian los títulos, las etiquetas, el recuadro «ORDEN DE COMPRA», las leyendas ni los textos legales (jerarquía propia).
- **Archivos:** `pdfEstilos.js` (comentario del estándar), `pdfDocumento.js`, `ordenServicioDoc.js`.
- **Prueba:** PDF de OT (con falla, informe técnico y observaciones), de cotización y de OC generados con datos en minúscula: caben en una hoja y se ven uniformes. No se probó una OT con textos muy largos de varias páginas.
- **Pendiente a decidir:** el nombre del técnico en la firma de la OT se imprime «Felipe Caceres» (capitalizado), no en mayúscula; se dejó así.
- **Cómo volver:** `git checkout 9a707ab -- frontend/src/utils/pdfEstilos.js frontend/src/utils/pdfDocumento.js frontend/src/utils/ordenServicioDoc.js`.

### v2.245: los PDF de OT, cotización y Orden de Compra salen en MAYÚSCULAS (salvo los correos) — publicada el 2-dic-2026

**Qué cambia:** en los tres PDF todo lo que el usuario escribe (cliente, contacto, dirección, glosa/comentario, SKU, detalle y descripción de los ítems, averías, observaciones, insumos, etc.) se imprime en mayúscula, **también lo guardado antes en minúscula**. Los **correos** (cliente, contacto y ejecutivo) se muestran exactamente como se escribieron. Los datos fijos de HLS del encabezado y los textos legales no cambian.
- **Cómo:** una sola regla CSS en la base común de los PDF: `pdfEstilos.js` (`.f .v`, `.txt`, `.chip` en mayúscula; `.f .v.email` sin transformar) y `pdfDocumento.js` (celdas de la tabla de ítems); `pdfHelpers.campo` marca con la clase `email` los campos cuya etiqueta lleva «mail». Es solo presentación: no cambia lo guardado en la base.
- **Prueba:** PDF real de una OC con datos en minúscula (cliente, contacto, dirección, comentario, ítem y descripción salen en mayúscula; `CValdes@brother.cl` y `felipe@hls.cl` quedan tal cual). **No se vieron aún** los PDF de la OT y de la cotización en pantalla (comparten la misma regla).
- **Cómo volver:** `git checkout e39ebf0 -- frontend/src/utils/pdfEstilos.js frontend/src/utils/pdfHelpers.js frontend/src/utils/pdfDocumento.js`.

### v2.244: la Orden de Compra creada desde la OT lleva el cliente de la OT como proveedor — publicada el 2-dic-2026

**Qué cambia:** al usar «Orden de Compra» en el menú de una OT, el formulario ahora trae, además de los insumos y el comentario, **el cliente de la OT cargado como proveedor**: razón social, RUT, fono principal, email, **contacto** (nombre, cargo, fono, email) y **dirección** (dirección, ciudad, comuna), con sus vínculos (`cliente_id`, `contacto_id`, `direccion_id`). El proveedor queda elegido igual que en la cotización y se puede cambiar con el buscador. **Antes** (v2.238) esos datos no viajaban porque el cliente de la OT es quien pidió el servicio; el dueño pidió que viajen (el mismo registro puede ser cliente y proveedor, como Brother International de Chile).
- **Regla:** el proveedor es siempre una empresa, así que si el cliente de la OT es una **Persona** esos datos no viajan (se elige el proveedor con el buscador); los insumos y el comentario sí.
- **Código:** `terceroDesdeOrden` en `utils/documentoFormato.js` (la usan cotización y OC; la cotización da el mismo resultado de siempre), `formularioDesdeOrden(base, orden, cliente)` en `ordenCompraFormato.js` y `useOrdenCompraDesdeNavegacion.js` (busca el cliente con `clienteDeOrden`). Solo frontend; sin SQL.
- **Prueba:** build sin errores; la función con una OT de empresa (Brother) devuelve todos los datos y con una Persona no carga proveedor. **No se probó en pantalla**: falta crear una OC desde una OT en el navegador (el entorno de pruebas de esta sesión ya no estaba disponible).
- **Cómo volver:** `git checkout 0449047 -- frontend/src`.

### Orden de Compra (v2.235 a v2.243): PUBLICADA el miércoles 2-dic-2026

**Publicado:** SQL de Neon corrido por el dueño (36 y 11 columnas verificadas), `deploy/cloud` `b5bbcb0` (Render; `/api/ordenes-compra` responde 401, no 404) y `main` `fd58e14` (Vercel, Production). Falta que el dueño pruebe en la web con registros nuevos (ver la lista de abajo). Lo que sigue describía el plan previo a publicar.

**Estado (27-nov-2026; publicación acordada para el miércoles 2-dic-2026):** todo está en **commits locales de las dos ramas**; no se hizo `git push` de ninguna rama (solo se subieron las etiquetas de respaldo). `main` tiene el MySQL y `deploy/cloud` (rama de la nube) tiene el mismo código con el servidor portado a PostgreSQL y **ya fusionado con `main`**.

**Pruebas hechas:** MySQL (base temporal): API de la OC 47 de 47 y Cotización idéntica a v2.234 (23 respuestas de API, PDF y capturas). **PostgreSQL real (`embedded-postgres`) con el SQL de Neon tal cual está abajo en v2.236:** API de la OC 47 de 47 y Cotización de la nube 23 de 23 idéntica a la de antes del merge. Build y ESLint sin errores. Pantallas probadas en Chrome (escritorio y móvil).

**Resumen de lo que se publica (v2.235 a v2.242):** v2.235 código común (Cotización idéntica); v2.236 OC: tablas, API y SQL de Neon; v2.237 pantalla y PDF de la OC; v2.238 OC desde la OT y limpieza del código; v2.239 chip «Órdenes de Compra Asociadas» en la OT; v2.240 punto «Con OC» en la lista de OT (único cambio de servidor tras v2.236: `routes/ordenes.js`); v2.241 «Ejecutivo: …» en la cabecera de la OC; v2.242 colores de Cotización y OC en los menús de la OT; v2.243 revisión en otros tamaños de pantalla y celular (encabezados, buscador, tablas 769–1100 px y OT a 320 px). **Neon: solo el bloque SQL de v2.236** (ya incluye `orden_id` y `orden_numero`).

**Orden para publicar (solo con orden expresa del dueño):**
1. **Neon:** el dueño corre en el SQL Editor **el bloque SQL de v2.236** (crea `ordenes_compra` y `ordenes_compra_items`; empezar con una línea en blanco y revisar la primera palabra; se puede correr más de una vez). **Antes que nada:** si el código nuevo llega a Render sin las tablas, fallan las ediciones de clientes, contactos y direcciones.
2. `git push origin deploy/cloud` (Render; PowerShell, no Bash). Comprobar que despliegue: `gh api repos/rlunasanchez/hls-soluciones/deployments`.
3. `git push origin main` (Vercel).
4. Las etiquetas de respaldo (`respaldo-antes-orden-compra` y `respaldo-nube-antes-orden-compra`) ya están en GitHub; no hay que subirlas de nuevo.
5. Prueba en la web con **registros nuevos**: crear una OC con un proveedor Empresa, abrir su PDF, crear una OC desde una OT, editar un cliente y ver que la OC se actualiza.

**Antes de publicar:** `git status` de las dos ramas; si `main` recibió commits nuevos, `git merge main` en `deploy/cloud` y **revisar a mano los `routes/*.js` que cambiaron** (trampa del merge).

**Si algo no gusta:** etiquetas `respaldo-antes-orden-compra` (`main`, `e3a1ce4`) y `respaldo-nube-antes-orden-compra` (`deploy/cloud`, `4faf8ef`); cada versión tiene su «cómo volver».

### v2.238: Orden de Compra desde la OT + limpieza del código común — solo local

**Qué es:** (1) Se puede **crear la Orden de Compra desde la OT**, igual que la cotización; (2) se limpió el código común (pedido del dueño: «mientras mejora el código»). La Cotización sigue idéntica.

- **Desde la OT:** nueva opción **«Orden de Compra»** en el menú Acciones de la lista de OT y en el menú «Más» del formulario de la OT. Abre la OC nueva **asociada a esa OT** (`orden_id` y `orden_numero`, columnas nuevas de `ordenes_compra`, con FK a `ordenes_trabajo` y `ON DELETE SET NULL`). **Viajan** los datos de la OT que sirven para comprar: sus **insumos como ítems** (uno por insumo, cantidad 1, unidad UN) y en el «Comentario / Solicitud» el N° de la OT y el equipo (`SOLICITUD PARA OT N° 02800 · EQUIPO MARCA MODELO`). **No viajan** el cliente, el contacto ni la dirección de la OT: el cliente de la OT es quien pidió el servicio, no a quien se le compra, así que el **proveedor se elige** con el buscador. Al cerrar o guardar vuelve a la OT. En el listado de OC aparece el punto «Con OT» y el filtro `?orden_id=`. Pendiente (no pedido): el chip «Órdenes de compra asociadas» dentro de la OT (hoy la cotización lo tiene).
- **Archivos nuevos:** `hooks/useOrigenOT.js` (compartido por Cotización y OC: «volver a la OT»), `hooks/useOrdenCompraDesdeNavegacion.js`. `formularioDesdeOrden` en `utils/ordenCompraFormato.js`.
- **Limpieza:** (a) «volver a la OT» salió del hook común `useDocumentoFormulario` a `useOrigenOT`; (b) el esqueleto HTML del PDF y la fila de Glosa/Comentario pasaron a `utils/pdfDocumento.js` (`documentoHtml`, `filaTexto`); (c) `OrdenFormCliente.jsx` bajó de 312 a ~250 líneas: sus cálculos puros están en `utils/clienteVinculos.js` y los avisos «ya no está vinculado» en `components/ordenes/OrdenAvisosVinculo.jsx`.
- **Prueba:** API de la OC 47 de 47 (MySQL, incluye `orden_id`); flujo en Chrome: menú de la OT → Orden de Compra → formulario con insumos y comentario → Cancelar vuelve a la OT; Cotización idéntica a v2.234 (23 respuestas de API, PDF y capturas; en escritorio una captura parpadea 1 px entre corridas, ruido ya conocido). Build y ESLint (`no-undef`) sin errores.
- **SQL de Neon:** el de v2.236 ya incluye las dos columnas nuevas (`orden_id`, `orden_numero`) y su índice: **correr ese bloque entero, no hace falta otro**. En tu MySQL local ya están agregadas.
- **Cómo era antes y cómo volver:** antes la OC no tenía vínculo con la OT ni opción en los menús de la OT. `git revert` de v2.238 (o `git checkout bbd80b1 -- frontend backend`) deja la OC como en v2.237.

### v2.237: Orden de Compra, pantalla y PDF — solo local

**Qué es:** Paso 3 del plan (`NOTAS-ORDEN-COMPRA.md`). La página «Orden de Compra» (antes vacía) ya funciona: listado, formulario (nueva, ver, editar), eliminar y PDF, con el mismo formato que la Cotización.

- **Pantalla** (`pages/OrdenCompra.jsx`, ~100 líneas, sobre las piezas comunes): listado con filtros Folio / Proveedor / Estado y paginación en la fila de filtros; formulario con **Proveedor** (el buscador solo trae empresas; sin selector Empresa/Persona; botones Editar/Registrar como en la OT), Contacto y Dirección, «Ejecutivo y Condiciones» (ejecutivo = usuario logueado, emisión, válido hasta, condición, **estado, tipo de compra, centro de costo**), «Comentario / Solicitud» (600 caracteres) e ítems con **unidad**; tipo de compra EXENTA muestra IVA 0 %.
- **Archivos nuevos:** `components/comunes/DocEjecutivoCondiciones.jsx` (compartido: la Cotización también lo usa), `components/ordenCompra/OrdenCompraFormEjecutivo.jsx`, `hooks/useOrdenesCompraListado.js`, `utils/ordenCompraFormato.js`, `utils/ordenCompraDoc.js`. `OrdenFormCliente`, `OrdenBuscadorCliente` y `OrdenDatosCliente` aceptan `soloEmpresa` y `etiqueta` («Proveedor»); `utils/empresa.js` suma `EMPRESA_GIRO` y `EMPRESA_CIUDAD`.
- **PDF** (como la imagen del sistema antiguo): encabezado con el logo y datos de HLS y, a la derecha, el recuadro «ORDEN DE COMPRA / Folio N° / RUT y razón social de HLS»; tarjetas **Ejecutivo comprador** y **Proveedor**; **Otros datos** (estado, emisión, moneda, centro de costo, válido hasta, condición, comentario); tabla SKU / Detalle / Cant. / Uni. / Neto / Desc. / Total; **«Favor facturar a»** (datos fijos de HLS) junto a Neto, IVA y Total. Sin Datos Bancarios. `@page` margen 0.
- **Prueba:** API 44 de 44 (MySQL); pantalla en escritorio y móvil con Chrome (lista, nueva, editar, sin errores de consola propios); PDF real de 1 página. **La Cotización sigue idéntica** (23 respuestas de API, PDF y 9 capturas, comparadas con la línea base de v2.234). Build y ESLint (`no-undef`) sin errores.
- **Para verla en tu equipo:** reiniciar el backend (`node server.js` en `backend/`) y Ctrl+F5 en el navegador. Las dos tablas nuevas ya están creadas en tu MySQL local (`CREATE TABLE IF NOT EXISTS`).
- **Cómo era antes y cómo volver:** antes la página era un esqueleto vacío. `git checkout respaldo-antes-orden-compra -- frontend/src/pages/OrdenCompra.jsx frontend/src/components/ordenes frontend/src/utils/empresa.js frontend/src/components/cotizaciones/CotizacionFormEjecutivo.jsx` y borrar `components/ordenCompra/`, `components/comunes/DocEjecutivoCondiciones.jsx`, `hooks/useOrdenesCompraListado.js`, `utils/ordenCompraFormato.js` y `utils/ordenCompraDoc.js`.
- **Para publicar:** ya está portado y probado en PostgreSQL (ver la entrada «LISTA PARA PUBLICAR» más arriba).

### v2.236: Orden de Compra, backend (tablas, API `/api/ordenes-compra`, sincronización con los mantenedores) — solo local

**Qué es:** Paso 2 del plan (`NOTAS-ORDEN-COMPRA.md`). La OC se hace siempre a una **empresa** (el proveedor = un cliente de tipo EMPRESA); los datos de quien compra (HLS) no se guardan (son siempre los mismos). **Todavía no hay pantalla** (v2.237); esto es solo servidor y base de datos.

- **Tablas nuevas** (en `crear_tablas.sql`; no se toca ninguna existente): `ordenes_compra` (folio desde **1073**, estado PENDIENTE/APROBADA/RECIBIDA/ANULADA, centro de costo, tipo de compra AFECTA/EXENTA, moneda CLP, glosa = «Comentario / Solicitud», **las mismas columnas de cliente, contacto y dirección que la cotización**, donde «cliente» = proveedor, ejecutivo, `neto/iva_porcentaje/iva/total`) y `ordenes_compra_items` (como `cotizacion_items` más `unidad`).
- **API** (`routes/ordenesCompra.js`, ~35 líneas de configuración sobre la fábrica `documentoComercial.js`): `GET /api/ordenes-compra?pagina=&limite=&folio=&cliente=&estado=`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`. El servidor calcula los montos; **EXENTA = IVA 0** (`ivaDeCompra`); el ejecutivo es el usuario logueado; el folio es máximo + 1 (mínimo 1073).
- **Buscador de proveedor:** `GET /api/clientes?q=…&tipo=EMPRESA` (`buscarClientesSql(q, tipo)`; sin `tipo` todo sigue igual).
- **Sincronización con los mantenedores:** `ordenes_compra` se suma a las tablas que siguen al cliente (`routes/clientes.js`) y al contacto y la dirección (`routes/ordenesVinculos.js`): editar el proveedor, su contacto o su dirección actualiza las OC vinculadas; borrar un contacto o dirección las desvincula conservando la copia.
- **Prueba (MySQL, base temporal):** 44 casos (folios 1073 y 1074, montos afecta y exenta, ítems con unidad y descripción, estado inválido → PENDIENTE, filtros, editar reemplaza ítems, sincronización con cliente/contacto/dirección, eliminar, folio = máximo + 1, buscador con y sin `tipo`).
- **SQL de Neon (lo corre el dueño; debe correrse ANTES de desplegar el backend, si no fallan las ediciones de clientes, contactos y direcciones; se puede correr más de una vez):**

```sql

CREATE TABLE IF NOT EXISTS ordenes_compra (
  id SERIAL PRIMARY KEY,
  folio INTEGER NOT NULL UNIQUE,
  fecha_emision DATE NOT NULL,
  fecha_valido_hasta DATE,
  condicion VARCHAR(100),
  estado VARCHAR(10) NOT NULL DEFAULT 'PENDIENTE',
  centro_costo VARCHAR(100) DEFAULT 'NO ASIGNADO',
  tipo_compra VARCHAR(10) NOT NULL DEFAULT 'AFECTA',
  moneda VARCHAR(10) NOT NULL DEFAULT 'CLP',
  glosa TEXT,
  cliente VARCHAR(200) NOT NULL,
  rut VARCHAR(20),
  fono_principal VARCHAR(50),
  email VARCHAR(100),
  cliente_tipo VARCHAR(10) DEFAULT 'EMPRESA',
  cliente_id INTEGER REFERENCES clientes(id) ON DELETE SET NULL,
  contacto VARCHAR(200),
  fono_contacto VARCHAR(50),
  email_contacto VARCHAR(100),
  cargo_contacto VARCHAR(100),
  contacto_id INTEGER,
  direccion VARCHAR(300),
  ciudad VARCHAR(100),
  comuna VARCHAR(100),
  direccion_id INTEGER,
  ejecutivo VARCHAR(100),
  ejecutivo_fono VARCHAR(20),
  ejecutivo_email VARCHAR(100),
  neto INTEGER NOT NULL DEFAULT 0,
  iva_porcentaje NUMERIC(5,2) NOT NULL DEFAULT 19,
  iva INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  orden_id INTEGER REFERENCES ordenes_trabajo(id) ON DELETE SET NULL,
  orden_numero VARCHAR(50),
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_oc_orden_id ON ordenes_compra (orden_id);
CREATE INDEX IF NOT EXISTS idx_oc_cliente_id ON ordenes_compra (cliente_id);
CREATE INDEX IF NOT EXISTS idx_oc_contacto ON ordenes_compra (contacto_id);
CREATE INDEX IF NOT EXISTS idx_oc_direccion ON ordenes_compra (direccion_id);
CREATE INDEX IF NOT EXISTS idx_oc_estado ON ordenes_compra (estado);

CREATE TABLE IF NOT EXISTS ordenes_compra_items (
  id SERIAL PRIMARY KEY,
  orden_compra_id INTEGER NOT NULL REFERENCES ordenes_compra(id) ON DELETE CASCADE,
  orden INTEGER NOT NULL DEFAULT 0,
  sku VARCHAR(100),
  detalle TEXT,
  descripcion TEXT,
  cantidad NUMERIC(12,2) NOT NULL DEFAULT 1,
  unidad VARCHAR(20),
  neto INTEGER NOT NULL DEFAULT 0,
  descuento NUMERIC(5,2) NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_oc_items_orden_compra ON ordenes_compra_items (orden_compra_id);
```

- **Cómo era antes y cómo volver:** antes no existía nada de la OC en el servidor. En `main`: `git checkout respaldo-antes-orden-compra -- backend/routes/clientes.js backend/routes/clientesConsulta.js backend/routes/ordenesVinculos.js backend/routes/documentoComercial.js backend/utils/busquedaClientes.js backend/utils/cotizacionTotales.js backend/server.js backend/crear_tablas.sql` y borrar `routes/ordenesCompra.js`, `utils/camposOrdenCompra.js` y `utils/filtrosOrdenesCompra.js`. Las tablas de Neon pueden quedarse (no molestan); para quitarlas ver «Punto de restauración antes de la Orden de Compra» más abajo.

### v2.235: código común de Cotización y Orden de Compra extraído (la Cotización queda IDÉNTICA) — solo local

**Qué es:** Paso 1 del plan de la Orden de Compra (`NOTAS-ORDEN-COMPRA.md`). Lo genérico de la Cotización pasó a archivos compartidos para que la OC los reutilice sin copiarlos. **Para el usuario no cambia nada** (ni pantalla, ni PDF, ni API, ni base de datos).

- **Backend:** `utils/documentoComercial.js` (conversores, grupos de columnas de tercero/ejecutivo/montos y `armarInsert`/`armarUpdate`), `routes/documentoComercial.js` (fábrica `crearRutasDocumento(cfg)`: folio, ítems, montos, vínculos, listado paginado, leer, crear, editar, eliminar; versión MySQL, la de PostgreSQL se porta en `deploy/cloud`). `routes/cotizaciones.js` pasó de 153 a ~30 líneas (solo configuración) y `utils/camposCotizacion.js` usa lo común.
- **Frontend:** `components/comunes/{DocItems,DocItemCard,MenuAcciones,DocumentoFormulario,DocumentoLista}.jsx`, `hooks/{useDocumentoFormulario,useDocumentoPagina}.js`, `utils/{documentoFormato,montosDocumento,pdfDocumento}.js`. `useBusquedaApi` acepta `{ extra }` (parámetros fijos, p. ej. `tipo=EMPRESA`). Los archivos de Cotización quedan como configuración: `CotizacionFormulario`, `CotizacionLista`, `useCotizacionFormulario`, `cotizacionFormato`, `cotizacionDoc`, `pages/Cotizaciones.jsx`. Se eliminaron `CotizacionAcciones.jsx` y `CotizacionFormItems.jsx` (ahora `MenuAcciones` y `DocItems`).
- **Prueba (antes y después, base MySQL temporal):** 23 respuestas de la API idénticas (folio, listado y filtros, ítems con descripción, montos, editar reemplaza ítems, sincronización al editar el cliente, eliminar); PDF real idéntico; lista, formulario nuevo/editar/ver y móvil idénticos píxel a píxel. En escritorio, dos corridas del MISMO código difieren 1 px en algunas capturas (ruido del renderizado, ya visto antes); con 1 px de tolerancia el contenido es igual. Build y ESLint (`no-undef`) sin errores.
- **Cómo era antes y cómo volver:** `git checkout respaldo-antes-orden-compra -- backend/routes/cotizaciones.js backend/utils/camposCotizacion.js frontend/src` deja todo como en v2.234 (también hay que borrar los archivos nuevos listados arriba, que ya no se usarían).

### Punto de restauración antes de la Orden de Compra (sin cambios de código)

**Qué es:** el dueño pidió construir la **Orden de Compra** y dejar «todo documentado hasta aquí, porque todo funciona impecable, para poder volver a esta versión si algo no gusta». Antes de escribir una línea de la OC se dejó este respaldo. **No hay cambios de código ni de base de datos en esta entrada.** El diseño acordado y los pasos están en `NOTAS-ORDEN-COMPRA.md`.

- **Estado respaldado (todo publicado, probado y en línea):** versión **v2.234**. `main` = **`e3a1ce4`** y `deploy/cloud` = **`4faf8ef`** (iguales a GitHub, sin cambios pendientes). Vercel en Production con `e3a1ce4`, Render con `4faf8ef`, Neon con los 23 índices de v2.224 y la columna `cotizacion_items.descripcion` de v2.228. Todos los módulos funcionando: Clientes (ficha Empresa en dos mitades), Contactos, Direcciones, Equipos, Orden de Trabajo, Cotizaciones (con descripción por ítem y PDF centrado y sin el encabezado del navegador) y Usuarios; Informes y Orden de Compra eran páginas vacías.
- **Etiquetas de git (anotadas, con el comando para volver en su mensaje):**
  - `respaldo-antes-orden-compra` → `e3a1ce4` (rama `main`, MySQL, Vercel).
  - `respaldo-nube-antes-orden-compra` → `4faf8ef` (rama `deploy/cloud`, PostgreSQL, Render).
  - Se suben a GitHub, así existen también en otro PC. Ver los respaldos: `git tag -l "respaldo-*"`.
- **Cómo volver a un archivo tal como estaba:** `git checkout respaldo-antes-orden-compra -- <archivo>` (en `main`) o `git checkout respaldo-nube-antes-orden-compra -- <archivo>` (en `deploy/cloud`). **Ver todo lo que cambió desde entonces:** `git diff respaldo-antes-orden-compra..main --stat`. **Volver entero** es una decisión grave: pedir permiso, crear una rama desde la etiqueta o deshacer con `git revert` los commits de la OC; sin `--force`.
- **Base de datos:** la OC **solo agrega** las tablas `ordenes_compra` y `ordenes_compra_items`; no cambia ninguna tabla existente, así que volver atrás no pierde datos y las tablas pueden quedarse sin dañar nada. Para quitarlas (solo si no se van a usar): `DROP TABLE IF EXISTS ordenes_compra_items; DROP TABLE IF EXISTS ordenes_compra;`. **Ojo:** cuando el código de la nube incluya la OC (`routes/clientes.js` y `routes/ordenesVinculos.js`), las tablas deben existir; no borrarlas antes de volver el código.
- **Versiones previstas:** v2.235 (extraer lo común; la Cotización debe quedar idéntica), v2.236 (OC backend y SQL de Neon), v2.237 (OC frontend y PDF). Cada una documentará «cómo era antes y cómo volver».

### v2.234: PDF de la cotización: el encabezado vuelve a quedar centrado

**Alcance:** solo frontend (`utils/cotizacionDoc.js`), sin backend ni SQL. Medido en Chrome (posición del nombre de HLS respecto del centro de la tarjeta del encabezado).

- **Qué pasaba (aviso del dueño, 27-nov-2026):** «el encabezado del PDF de la cotización no está centrado, se movió». Al quitar el cuadro de la derecha en v2.226, la tercera columna de la grilla del encabezado (`.enc`, `28mm 1fr auto`) quedó vacía y con ancho 0, mientras el logo de la izquierda sigue ocupando 28 mm: el centro de la columna del medio ya no era el centro de la tarjeta. **Medido: el nombre de HLS quedaba 14 mm a la derecha del centro** (la Orden de Servicio, 4 mm, porque su logo Brother a la derecha lo equilibra casi del todo; no se tocó).
- **Arreglo:** en los estilos propios de la cotización, `.enc { grid-template-columns: 28mm 1fr 28mm; }` (la columna derecha reserva el mismo ancho que la del logo). **Desvío medido después: 0 mm.** La Orden de Servicio sigue igual (4 mm).
- **Cómo era ANTES y cómo volver:** antes (v2.226 a v2.233) no había esa regla y la grilla usaba la de `pdfEstilos.js` (`28mm 1fr auto`). Para volver: `git checkout 7ed3043 -- frontend/src/utils/cotizacionDoc.js` (`7ed3043` = último commit publicado antes de v2.234). Para el encabezado de la cotización de antes de v2.226 (con el recuadro «COTIZACIÓN N° / RUT» a la derecha) ver v2.226.
- **Ajustes posibles:** si más adelante se decide qué va en el lado derecho del encabezado (ver el pendiente de v2.226), esa columna de 28 mm se puede usar para eso.

### v2.233: Auditoría de «los cambios no se reflejan»: registrar un cliente desde la OT y la memoria de las listas

**Alcance:** solo frontend (`useClienteOT.jsx` y `services/api.js`), sin backend ni SQL. Build OK. Pedido del dueño: «audita que no pase lo mismo en otro lado». Cada hallazgo se **reprodujo antes y se verificó después** con Chrome, un backend contra una base MySQL temporal y un cliente de prueba (la base se borró).

**Qué se revisó y qué se encontró**

| Camino | Resultado |
|---|---|
| Editar un cliente desde la OT o la cotización (vaciar fono o email) | **Fallaba** (v2.231, ya publicada) |
| **Registrar un cliente nuevo desde la OT** y dejar su fono o email en blanco en la ficha | **Fallaba**: la OT conservaba los datos escritos a mano. Corregido |
| **Memoria de las listas** (60 s) al editar un cliente: la lista de **Cotizaciones** seguía con el nombre viejo | **Fallaba**. Corregido |
| Editar un cliente desde Clientes y abrir después la OT | Bien (el formulario de la OT lo lee del servidor) |
| Elegir un cliente en la OT o la cotización (`datosAlElegirCliente`) | Bien: reemplaza todos sus datos, vacíos incluidos |
| Elegir o editar un contacto o una dirección en la OT (`contactoEnOT`, `direccionEnOT`) | Bien: copia lo del registro, `|| ""` |
| Elegir o editar un equipo en la OT | Bien (la serie es de la OT y no se toca, a propósito) |
| Servidor: editar un contacto, una dirección o un equipo | Bien: las OT y cotizaciones vinculadas toman exactamente lo nuevo y, si quedó vacío, vacío (`|| null`) |
| Servidor: editar un cliente | Bien: pisa en las OT y cotizaciones vinculadas solo lo que cambió, **vaciados incluidos** (regla de v2.200; comprobado) |
| Cotización | Usa los mismos componentes y hooks que la OT: ya cubierta |

- **Registrar cliente desde la OT (`guardarNuevoClienteDesdeOT`):** tenía `rut: fresh.rut || prev.rut` (y lo mismo con el email y el fono). Ahora el dato de la OT sigue al del cliente nuevo si este lo cambió respecto de lo que la OT llevó a la ficha (`prefillCliente`), también si lo dejaron en blanco. El contacto y la dirección no cambian: sin check «En la OT» no viaja nada (decisión de diseño). La función `cambio` quedó una sola vez en el hook, compartida con la edición.
- **Memoria de listas (`services/api.js`):** al escribir en `/api/clientes` se invalidan también `/api/ordenes` y `/api/cotizaciones`, porque el servidor reescribe esos datos en sus OT y cotizaciones. Antes la lista de cotizaciones mostraba el nombre viejo hasta 60 s.
- **Qué NO se corrige solo (por diseño):** una OT es una copia de lo que tenía al guardarse. **Las OT que ya guardaron un fono o email viejo (por el fallo de v2.231, que reescribía el dato al guardar la OT) los conservan**; el arreglo evita que vuelva a pasar, pero no limpia lo ya guardado. Tampoco se sincroniza una OT sin vínculo (`cliente_id` vacío: se escribió a mano o es antigua). Para limpiar OT concretas hay SQL en las notas de `CONTINUAR_LUNES.md`.
- **Cómo era ANTES y cómo volver:** registrar: `rut: fresh.rut || prev.rut, email: fresh.email || prev.email, fonoPrincipal: fresh.telefono || prev.fonoPrincipal`; `api.js` no invalidaba `/api/ordenes` ni `/api/cotizaciones` al escribir en clientes. Para volver: `git checkout 66a315d -- frontend/src/components/ordenes/useClienteOT.jsx frontend/src/services/api.js` (`66a315d` = último commit publicado antes de v2.233; ojo: eso también deshace v2.231 si se vuelve más atrás, por eso se usa este commit).

### v2.232: PDF: se quita el margen de página de v2.229 (el navegador dibujaba su propio encabezado y pie)

**Alcance:** solo frontend (`utils/pdfEstilos.js`), sin backend ni SQL. **Corrige un error introducido en v2.229.**

- **Qué pasó (aviso del dueño, 27-nov-2026):** «al generar un PDF desde la OT aparece un encabezado extra con fecha y hora, número de orden y datos». En v2.229 se cambió `@page { margin: 0 }` a `margin: 9mm 0 8mm` para que la segunda hoja no quedara pegada al borde. Con un margen de página mayor que 0, **el navegador dibuja sus propios encabezado y pie al imprimir** (fecha y hora, título del documento —que lleva el número de orden—, dirección y número de página) dentro de ese margen. Afectaba al PDF de la **Orden de Servicio** y al de la **cotización** (comparten `pdfEstilos.js`).
- **Por qué no se vio al probar:** las pruebas generaban el PDF directamente con `page.pdf()`, que no dibuja encabezado ni pie del navegador. Lo que ve el dueño es la impresión real (`window.print()` con «Encabezados y pies de página» activado por defecto). **Para probar PDF de este sistema hay que imprimir con ese diálogo, o dejar siempre `@page { margin: 0 }`.**
- **Arreglo:** `@page { margin: 0 }` otra vez (el navegador no tiene margen donde dibujar su encabezado) y el espacio de arriba y de abajo de **cada** hoja se logra repitiendo el relleno de `.page` con `box-decoration-break: clone` (con `padding: 9mm 12mm 8mm` y `min-height: 297mm` como antes de v2.229). Comparado con el PDF de antes de v2.229: las primeras hojas de la cotización, de una Orden de Servicio corta y de una larga son **idénticas** a las de antes; solo cambian las hojas 2 y siguientes, que ahora tienen su espacio arriba. Comprobado en Chrome 155.
- **Cómo era ANTES de v2.232 (v2.229 a v2.231) y cómo volver:** `@page { size: A4 portrait; margin: 9mm 0 8mm; }` y `.page { … min-height: 279.6mm; padding: 0 12mm; … }` (con eso el navegador sí dibujaba su encabezado y pie al imprimir). **No se recomienda volver.** Si se quisiera: `git checkout 66a315d -- frontend/src/utils/pdfEstilos.js`. Para el comportamiento anterior a v2.229 (hoja 2 pegada al borde y sin encabezado del navegador): `git checkout bdb5a50 -- frontend/src/utils/pdfEstilos.js`.
- **Riesgo conocido:** `box-decoration-break: clone` en contenedores `display:flex` se ve bien en Chrome 155; en un Chrome muy antiguo la hoja 2 volvería a quedar pegada al borde (sin otro daño).

### v2.231: Editar un cliente desde la OT o la cotización: si se vacía el fono o el email, también se vacían en el formulario

**Alcance:** solo frontend (`components/ordenes/useClienteOT.jsx`), sin backend ni SQL. Build OK. **Reproducido y verificado** con Chrome, un backend contra una base MySQL temporal y un cliente de prueba con fono y email (la base se borró).

- **Qué pasaba (aviso del dueño, 26-nov-2026):** «eliminé el teléfono y el correo de la empresa y el cambio no se reflejó en la OT». Al editar el cliente **desde la OT** (botón «Editar» o «Editar completo») y dejar el fono o el email en blanco, el formulario de la OT seguía mostrando los datos viejos. El servidor **sí** los vaciaba en las OT guardadas del cliente (v2.200, en MySQL y en PostgreSQL); lo que fallaba era el formulario abierto, que tenía `email: fresh.email || prev.email` y `fonoPrincipal: fresh.telefono || prev.fonoPrincipal` («si el cliente no tiene ese dato, se conserva el de la OT»). Pasaba igual al editar un cliente desde la **cotización** (usa el mismo hook).
- **Arreglo:** el formulario sigue ahora la **misma regla que el servidor**: el dato de la OT se pisa solo si el del cliente **cambió** (comparando con el cliente antes de editar), y si el cliente quedó en blanco, la OT también. Si el dato del cliente no cambió, se conserva lo que ya estaba escrito en la OT (una OT con un fono distinto al del cliente no lo pierde al cambiar, por ejemplo, la razón social). Aplica a RUT, email y fono.
- **Qué se comprobó (4 casos):** al elegir el cliente en una OT nueva trae su fono y su email; al vaciarlos desde «Editar» en la OT, el formulario los muestra vacíos (antes del arreglo seguían con el valor viejo); la OT guardada del cliente queda sin ellos en el servidor; y editando el cliente desde **Clientes** y abriendo después la OT, también aparece vacía (esa vía ya funcionaba).
- **Cómo era ANTES y cómo volver:** las tres líneas eran `rut: fresh.rut || prev.rut,` `email: fresh.email || prev.email,` `fonoPrincipal: fresh.telefono || prev.fonoPrincipal,` con el comentario «Si el cliente no tiene ese dato, se conserva el que ya estaba escrito en la OT». Para volver: `git checkout 8ea4544 -- frontend/src/components/ordenes/useClienteOT.jsx` (`8ea4544` = último commit publicado antes de v2.231).
- **Para tener en cuenta:** una OT **no vinculada** a un cliente del mantenedor (escrita a mano) no se sincroniza; y una OT ya guardada solo se actualiza con el cliente cuando se edita este (servidor) o cuando se abre y se vuelve a guardar. Las OT guardadas antes de v2.200 pudieron quedar con datos que el cliente ya no tiene.

### v2.230: Ficha de cliente: Empresa en dos mitades armónicas, Persona con el mismo RUT

**Alcance:** solo frontend (`ClienteFormulario.jsx` y `Clientes.css`), sin backend ni SQL. Build OK. Se capturó la ficha en Chrome con y sin el cambio y se midió la posición y el ancho de cada campo; se revisó en 320, 375, 768, 900, 1024 y 1366 px (nuevo Empresa, nuevo Persona, editar con contacto y dirección vinculados y «Editar completo» desde la OT).

- **Pedido del dueño (en varias rondas):** en Empresa, repartir los campos por todo el ancho (empresa, RUT, razón social, fono y email a un lado; dirección, ciudad y comuna al otro), **sin la línea de división**, **sin agrandar los campos** y que se vea **armónico** (la primera versión «se veía desordenada»). Después: **Persona con el RUT igual que en Empresa.** El dueño aprobó el resultado final.
- **Empresa, ficha a todo el ancho** (`cf-grid-empresa`: 2 columnas iguales, 3 filas, `grid-auto-flow: column`, 30 px entre las mitades). **Izquierda:** Tipo | RUT, Razón social, Fono | Email. **Derecha:** Dirección (a la altura de Tipo | RUT) y Ciudad | Comuna (a la de Razón social); la tercera fila de la derecha queda libre. **Todo sobre las mismas columnas de 227 px:** Tipo y RUT miden ahora 227 px (antes 200 px), así RUT cae sobre Email (x = 291) y Tipo sobre Fono (x = 58); Razón social y Dirección miden 460 px, Ciudad y Comuna 227 px. **El lado derecho empieza en x = 691, la misma línea que el contenido del cuadro «Direcciones» de abajo** (y el izquierdo en x = 58, la del cuadro «Contactos»). Sin la línea con el punto del medio.
- **Persona:** Tipo y RUT también de 227 px, sobre las mismas columnas que Fono y Email (el resto de la ficha, igual que antes). Lo mismo en la edición «solo cliente» desde la OT.
- **Móvil (≤ 767 px):** una sola columna, en el orden de siempre (Tipo | RUT lado a lado, Razón social, Fono, Email, Dirección, Ciudad, Comuna); la grilla vuelve a filas. Comprobado a 320 y 375 px sin desborde horizontal.
- **Error que salió en la revisión (y se corrigió):** a 768 px (tablet) las filas de 460 px ensanchaban la columna de la grilla y se salían de la ficha hasta x = 1000. Arreglo: columnas `minmax(0,1fr)`. Comprobado de nuevo a 768, 900 y 1024 px.
- **Falsos avisos de la prueba:** marcaba «recortados» 2 campos de menos de 60 px: son los check «En la OT» de las tablas de vínculos (no hay desborde ni recortes reales).
- **Cómo era ANTES y cómo volver:** antes (v2.215 a v2.229, commit `45ab56d`), el recuadro de la empresa a todo el ancho tenía **todos** sus campos en una sola columna de 460 px a la izquierda (Tipo | RUT de 200 px cada uno, Razón social, Fono | Email, Dirección, Ciudad | Comuna), con una **línea vertical con un punto en el centro** (`background-image` de `.cf-sec-ancha`) y el espacio de la derecha vacío; en Persona, Tipo y RUT también de 200 px. Regla anterior en `Clientes.css`: `.cf-sec-ancha>.cf-r1,.cf-sec-ancha>.cf-r2,.cf-sec-fija>.cf-r1,.cf-sec-fija>.cf-r2{width:460px;max-width:100%}`. **Para volver:** `git checkout respaldo-ficha-cliente-antes-v2.230 -- frontend/src/components/clientes/ClienteFormulario.jsx frontend/src/styles/Clientes.css` (la etiqueta `respaldo-ficha-cliente-antes-v2.230` apunta a `45ab56d`; se sube a GitHub junto con v2.230, así existe también en otro PC). Ver los respaldos: `git tag -l "respaldo-*"`.
- **Historia de este diseño (26-nov-2026):** primera versión con los campos estirados a toda la mitad y la línea del medio (no se publicó); luego sin línea y con los campos de su tamaño, pero con Tipo y RUT de 200 px desalineados con Fono y Email (se veía desordenado); la versión final es la de arriba.
- **Ajustes posibles:** usar la tercera fila de la derecha; centrar cada bloque dentro de su mitad; las otras fichas (Contacto, Dirección, Equipo) no se tocaron.

### v2.229: PDF: las hojas 2 y siguientes ya no quedan pegadas al borde; la descripción del ítem crece con su texto

**Alcance:** solo frontend (`utils/pdfEstilos.js`, `OrdenTrabajo.css`, `CotizacionFormItems.jsx`), sin backend ni SQL. Build OK. Probado generando los PDF reales con Chrome (A4) y comparando antes y después.

- **Pedido del dueño:** al pasar «Datos Bancarios» a la segunda hoja, quedaba muy pegado al borde de arriba.
- **Causa:** la hoja usaba `@page { margin: 0 }` y el margen de arriba estaba como relleno de `.page`, que solo vale en la primera hoja. **Arreglo:** `@page { margin: 9mm 0 8mm }` (se repite en todas las hojas) y `.page` sin relleno vertical, con `min-height: 279.6mm` (alto útil de la hoja; así el pie de la Orden de Servicio sigue pegado al fondo). Quitar ese `min-height` hacía subir el pie de la Orden de Servicio; se comprobó y se mantuvo.
- **Alcance real:** `pdfEstilos.js` lo comparten el PDF de la cotización y el de la Orden de Servicio, así que también mejora las hojas 2 y 3 de una Orden de Servicio larga. Comparado antes y después con 3 documentos (cotización completa de 2 hojas, Orden de Servicio corta de 1 y larga de 3): mismo número de hojas en los tres; el cuerpo de la hoja 1 es idéntico; difieren el trazo finísimo del borde de la tarjeta de arriba y el pie, unos 0,4 mm más arriba (invisible a simple vista).
- **Formulario de la cotización, descripción de cada ítem:** el cuadro (`of-descripcion`) crece con el texto (mínimo 3 líneas, máximo unas 12; `field-sizing: content`), así se ve completa también en modo Ver. Antes quedaba cortada con scroll. Comprobado en Ver y en Editar con una cotización de 5 ítems (3 con descripción, la más larga de 108 px de alto).
- **Cotización de prueba en la MySQL local (26-nov-2026):** folio 2801, «COMERCIALIZADORA E INVERSIONES HORIZONTE SPA», 5 ítems (3 con descripción, una de 4 líneas), glosa, contacto y dirección completos, condición «Crédito 30 días», neto 1.102.391 y total 1.311.845. Sirve para probar el formulario y el PDF; se puede borrar desde la lista.
- **Cómo era ANTES de v2.229 y cómo volver (por si se quiere revertir):**
  - **Hojas del PDF.** Antes (`utils/pdfEstilos.js`): `@page { size: A4 portrait; margin: 0; }` y `.page { width: 210mm; min-height: 297mm; padding: 9mm 12mm 8mm; … }`, es decir, el margen de arriba y de abajo era relleno de `.page` y solo valía en la primera hoja (la segunda quedaba pegada al borde). Ahora: `@page { … margin: 9mm 0 8mm; }` y `.page { … min-height: 279.6mm; padding: 0 12mm; … }`. Para volver: `git checkout bdb5a50 -- frontend/src/utils/pdfEstilos.js` (`bdb5a50` = último commit publicado antes de v2.229). Ojo: afecta también a la Orden de Servicio.
  - **Descripción del ítem.** Antes: cuadro de 3 líneas fijas (`rows={3}`, sin la clase `of-descripcion`), con scroll si el texto era más largo. Ahora crece con el texto (`field-sizing: content`, mínimo 60 px y máximo 260 px). Para volver: `git checkout bdb5a50 -- frontend/src/components/cotizaciones/CotizacionFormItems.jsx frontend/src/styles/OrdenTrabajo.css` (o quitar a mano la clase `of-descripcion` del `textarea` y su regla en `OrdenTrabajo.css`).
- **Aprendido:** `box-shadow` de 0,4 pt y `@page margin` conviven bien; el PDF real se puede revisar página por página generándolo con Chrome (`page.pdf`) y convirtiéndolo a imágenes (`pdf-to-img`), sin imprimir.

### v2.228: Cotización: el Detalle del ítem queda pequeño y la descripción larga va aparte, con un check

**Alcance:** frontend y backend (MySQL en `main` y portado a PostgreSQL en `deploy/cloud`) y **una columna nueva**. Build OK. Probado con una base MySQL temporal (API, formulario en Chrome y PDF) y con **PostgreSQL real** (`embedded-postgres`: los 5 casos de la API de la descripción y la regresión de Cotizaciones); las bases temporales se borraron.

- **Pedido del dueño:** el campo Detalle debe medir lo mismo que Cant. y no agrandarse nunca; para detallar mejor, un check «Desc.» muestra debajo un cuadro de texto nuevo, que sale en el PDF solo si está marcado y se escribió.
- **Detalle:** una línea fija de la altura de Cant. (23,05 px contra 23,06 px; 44 px en móvil; clase `of-detalle`), sin agrandarse con el texto. Enter no hace nada en él (antes cerraba el formulario) y no acepta saltos de línea.
- **Check «Desc.»:** va **antes del Detalle** (entre SKU y Detalle), como un campo más: la etiqueta «Desc.» arriba con el mismo estilo que SKU, Detalle o Cant., y a la altura de los inputs solo el check. Abreviado a propósito para no quitarle ancho al Detalle; tiene `title` y `aria-label` «Descripción». La fila del ítem sigue en **una sola línea** (comprobado).
- **Descripción:** al marcarlo aparece **debajo de los campos** un cuadro de texto «Descripción» de 3 líneas. Desmarcar un ítem con texto pregunta «¿Quitar la descripción de este ítem?» y la borra. El check no se guarda: se deduce de si hay texto (`conDescripcion` en el formulario).
- **Datos:** nueva columna `cotizacion_items.descripcion TEXT` (después de `detalle`). El servidor la guarda (en una sola consulta con los demás campos) y la devuelve con cada ítem; los montos no cambian por ella.
- **PDF:** la descripción sale en la celda del Detalle, debajo del texto del detalle (7,5 pt, gris `#4B5563`, respeta los saltos de línea), solo en los ítems que la tienen. Comprobado renderizando un PDF de muestra.
- **SQL (hay que correrlo ANTES de publicar el backend; si no, guardar una cotización da error 500):**
  - MySQL local: **ya aplicado el 26-nov-2026** en `soporte_tecnico_db` (`ALTER TABLE cotizacion_items ADD COLUMN descripcion TEXT AFTER detalle;`; los 2 ítems existentes siguen intactos). El esquema `crear_tablas.sql` ya la incluye.
  - **Neon (lo corre el dueño en el SQL Editor; línea en blanco al inicio; se puede repetir):**

```sql

ALTER TABLE cotizacion_items ADD COLUMN IF NOT EXISTS descripcion TEXT;
```

- **Publicación (26-nov-2026):** el port a PostgreSQL ya está hecho (`guardarItems` con la columna `descripcion` en el `INSERT` multifila de 9 columnas y el `SELECT` de ítems de `GET /:id`). **Si el SQL de Neon no se corrió antes de que Render termine de desplegar, ver o guardar cotizaciones da error 500 hasta que se corra** (se arregla solo al correrlo; no se pierde nada).
- **Datos de prueba en la MySQL local (26-nov-2026):** una cotización «EMPRESA DE PRUEBA DESCRIPCION» con un ítem con descripción y otro sin ella, para ver el formulario y el PDF; se puede borrar desde la lista de Cotizaciones.
- **Se probó (22 comprobaciones, todas bien):** crear con una descripción larga con saltos de línea (se guarda completa), ítem sin descripción (queda vacío), montos intactos, editar reemplaza la descripción, Detalle de la misma altura que Cant. y sin agrandarse con mucho texto, Enter sin efecto, check antes del Detalle, fila de una sola línea, el cuadro aparece al marcar y desaparece al desmarcar.
- **Comprobado después (26-nov-2026):** el modo Ver con una cotización de 5 ítems (3 con descripción): los checks quedan marcados y deshabilitados y las descripciones se ven con su texto.
- **Cómo era el Detalle ANTES de v2.228 y cómo volver (por si se quiere revertir):**
  - **Antes (v2.227 y anteriores, commit `5b54eed`):** el Detalle era un `<textarea rows={1} … style={{ resize: "vertical", fontFamily: "inherit", minHeight: 0, height: 40 }} />` de **40 px de alto** (más alto que Cant., que mide 23 px), sin check, sin descripción aparte y sin la columna `descripcion`; ocupaba `flex: "1 1 200px"` (unos 200 px de ancho). Se podía agrandar arrastrando la esquina y aceptaba saltos de línea.
  - **Versión intermedia que se descartó:** Detalle de la altura de Cant. que se abría como panel flotante de 130 px al escribir (commit `4c136fb`); el dueño prefirió el check con la descripción aparte.
  - **Para volver al Detalle de 40 px, sin check ni descripción (frontend):** `git checkout 5b54eed -- frontend/src/components/cotizaciones/CotizacionFormItems.jsx frontend/src/styles/OrdenTrabajo.css frontend/src/utils/cotizacionDoc.js frontend/src/utils/cotizacionFormato.js`. El PDF volvería a mostrar solo el detalle.
  - **Backend:** no hace falta tocarlo. La columna `descripcion` y el código que la guarda pueden quedarse (es un campo extra opcional y no molesta). Si se quiere quitar también: en `main` `git checkout 5b54eed -- backend/routes/cotizaciones.js backend/utils/cotizacionTotales.js backend/crear_tablas.sql`, y en `deploy/cloud` `git checkout 8ba5c01 -- backend/routes/cotizaciones.js backend/utils/cotizacionTotales.js` (`8ba5c01` = último commit publicado de esa rama antes de v2.228); la columna en la base se deja o se borra con `ALTER TABLE cotizacion_items DROP COLUMN descripcion;` (se pierden las descripciones ya escritas).


## Fecha: 2026-11-25

### v2.227: Textos de ayuda dentro de los buscadores de la OT y la cotización; «Glosa» alineada

**Alcance:** solo frontend, sin backend ni SQL. Build OK y ESLint sin `no-undef`. Alineación medida con Chrome (posición x del borde izquierdo de cada título y campo): a 1366 px todos en 59 y a 375 px todos en 47.

- **Orden de Trabajo y Cotización (mismo componente `OrdenBuscadorCliente`):** el texto «Buscar y Seleccionar Cliente» pasó de etiqueta (con lupa) sobre el campo a **placeholder dentro del input** (con `aria-label`). Con el cliente fijo (`clienteFijo`) se conserva el título «Cliente Asignado».
- **Se quitó el título «Datos del Cliente»** que iba sobre el buscador, ahora también en la OT. La opción `sinTitulo` de `OrdenFormCliente` se eliminó (ya no hace falta: ninguna pantalla lo muestra). El recuadro interior «Datos del cliente» (con el selector Empresa/Persona) se mantiene.
- **Orden de Trabajo, equipo:** se quitó el título «Datos del Equipo» y «Buscar por Modelo» pasó a ser el placeholder del input (`OrdenFormEquipo`).
- **Cotización, «Glosa»:** su título y su cuadro de texto estaban pegados al borde de la sección; ahora van dentro de un `of-caja` transparente (misma técnica que «Ejecutivo y Condiciones», v2.220), con la misma sangría que Cliente, Contacto y Dirección.

### v2.226: PDF de la cotización sin la razón social ni el RUT de HLS en el encabezado

**Alcance:** solo frontend (`utils/cotizacionDoc.js`), sin backend ni SQL. Verificado renderizando el PDF con datos de ejemplo en Chrome (sin tocar la base).

- **Qué se quitó (pedido del dueño, «de momento, luego veremos qué hacer ahí»):** el bloque de la derecha del encabezado con «HLS Soluciones E.I.R.L.» y el RUT de la empresa (`.emp-rut`, su CSS y el import `EMPRESA_RAZON_SOCIAL`). El encabezado queda con el logo y los datos de HLS (nombre, dirección, fono, email y web) y la barra «Cotización N° …» con Emisión y Válido hasta.
- **Lo que se conserva:** el RUT del **cliente** (Datos de Cliente) y el RUT de HLS en **Datos Bancarios** (pie del documento; son datos de pago).
- **Antecedentes para decidir qué va ahí (ver v2.217 y las notas del 25-nov):** hasta v2.208 el encabezado tenía un recuadro con borde azul (`#0C4A8C`, radio 7 pt, relleno `1,4 mm 5 mm`) con «COTIZACIÓN» (10 pt), «N° folio» (12 pt), el RUT de HLS (6,5 pt) y la razón social (8 pt). Desde v2.209 ese recuadro se reemplazó por la razón social y el RUT sueltos, y «Cotización N°» pasó a la barra azul. Para recuperar el recuadro anterior: `git show 5d894a9:frontend/src/utils/cotizacionDoc.js` (clases `.folio-box`, `.rut-emp`, `.razon-emp`).
- **Constantes que siguen en `utils/empresa.js`:** `EMPRESA_RUT` y `EMPRESA_RAZON_SOCIAL` (esta última ya no se usa en el PDF de la cotización).

### v2.225: Un solo `HeaderModulo` y una sola `BarraFiltros`; CSS compartido y `index.css` partido (escalabilidad, pasos 4 y 5)

**Alcance:** solo frontend. **Sin SQL de Neon.** Build y ESLint OK (sin `no-undef`). Se tomaron **44 capturas** (22 pantallas × escritorio y móvil, con 20.000 registros por tabla) antes de empezar y se compararon píxel a píxel después de cada paso (`pixelmatch`; script en una carpeta temporal, no versionado). Las que cambiaron son estandarizaciones (abajo); lo demás quedó idéntico.

- **`HeaderModulo` + `utils/menuModulos.js`:** reemplazan a los 7 `Header*` (Cliente, Contacto, Dirección, Equipo, Cotización, OT y Usuario, ~45 líneas cada uno, casi iguales) y al menú pegado dentro de `Informes` y `OrdenCompra`. El orden, icono y color del menú están en un solo lugar y cada pantalla oculta su propio botón. Se borraron los 7 archivos.
- **`BarraFiltros` + `styles/filtros.css`:** reemplazan a los 6 `Filtros*` y a sus clases triplicadas (`filtro-grupo-contactos|direcciones|equipos`, `btn-limpiar-*`, `.filtros-cliente`, `.filtro-grupo`). Clases nuevas únicas: `filtro-campo` y `btn-limpiar`. API: `acciones=[{texto, onClick, Icono}]`, `campos=[{valor, onChange, placeholder, transformar}]`. Se quitaron los bloques de filtros de `Equipos.css`, `Contactos.css`, `Direcciones.css`, `clientes-componentes.css`, `Clientes.css` e `index.css`.
- **Formularios de Contactos y Direcciones con las clases `ef-` de Equipos:** sus hojas `Contactos.css` y `Direcciones.css` eran copia de las de Equipos con otro prefijo (`cof-`, `dif-`) y se borraron; `Equipos.css` pasó a llamarse `mantenedor.css` (la comparten los tres). `ef-r2` ahora mide un tercio del ancho (estándar de los mantenedores). Los botones `ef-btn-p|s|c` pasaron a `botones.css` con los de las otras fichas.
- **`index.css` (1.107 líneas) partido por tema, en el mismo orden:** `base.css` (51), `login.css` (51), `cabecera.css` (159), `tablas.css` (350), `responsive-escritorio.css` (163) y `responsive-movil.css` (340); `index.css` quedó como lista de `@import` (**el orden importa**: es el de la cascada). Resultado verificado: las 44 capturas idénticas antes y después de partirlo.
- **Lo que cambió a la vista (estandarización, regla «todo el proyecto estándar»):** (1) los títulos de Cotizaciones, Informes y Orden de Compra tenían una separación icono-título distinta de las otras seis pantallas; ahora iguales. (2) La barra de filtros de **Clientes** medía 4 px menos que las de los demás módulos y en móvil se apilaba en columna; ahora es igual a las otras (en móvil, grilla de 2 columnas con Limpiar a todo el ancho). (3) **Direcciones** tenía el filtro a 220 px; ahora 200 como todos. (4) El botón Limpiar y los botones de los formularios de Contactos y Direcciones en móvil miden 40 px, como pide la regla del proyecto y como ya hacían Equipos, Clientes y la OT.
- **Aprendido (verificación visual):** ocultar las barras de desplazamiento (`::-webkit-scrollbar{display:none}`) y esperar 1,2 s antes de capturar hace las capturas repetibles; aun así `d_clientes` y `d_ot` fluctúan 1 px en la fila del menú entre corridas idénticas (ruido de renderizado, no cambios). Método: levantar el backend contra una base temporal en otro puerto (preload que cambia el 5001 por el 5099 sin tocar el código) y el frontend con `VITE_API_URL`.

### v2.224: Cotizaciones paginadas en el servidor, residuos de Clientes y Equipos, hooks unificados e índices (escalabilidad, pasos 2 y 3)

**Alcance:** backend (MySQL en `main`, portado a PostgreSQL en `deploy/cloud`) y frontend. **SQL de Neon abajo (YA CORRIDO en Neon el 25-nov-2026: 24 comandos `CREATE`, 23 índices verificados con `pg_indexes`)** (índices; no cambia datos). Probado en **MySQL y PostgreSQL reales** con 20.000 clientes, 20.000 equipos y 15.000 cotizaciones (más 20.000 contactos y direcciones).

- **Cotizaciones:** `GET /api/cotizaciones?pagina=&limite=&folio=&cliente=&orden_id=` filtra y pagina en el servidor (`utils/filtrosCotizaciones.js`, idéntico en las dos ramas; folio con `CONCAT('', folio)`, que funciona en los dos motores). Antes la lista pedía `limit=10000` y filtraba en el navegador. Los ítems se guardan con **una sola consulta** (antes un `INSERT` por ítem). `useCotizacionesListado` quedó sobre el hook genérico.
- **Clientes:** `buscarDuplicadoRut` compara en la base con la expresión `RUT_NORMALIZADO` (sin puntos, guion ni espacios; devuelve una fila) en vez de leer todos los clientes en cada alta y edición. El filtro de RUT del listado usa la misma expresión (así comparte el índice). `GET /api/clientes` y `GET /api/equipos` sin parámetros devuelven los 100 más recientes (antes todos; ninguna pantalla los usaba).
- **Utilidad común:** `paginacion()` (en `utils/filtrosOrdenes.js`) arma los datos de paginación para Contactos, Direcciones, Cotizaciones, Clientes y Equipos.
- **Frontend:** `useClientesListado` y `useEquiposListado` ahora se apoyan en `useListadoPaginado` (de ~50 líneas a ~12 cada uno), con la misma forma de respuesta que antes (las pantallas no cambiaron).
- **Hallazgo:** `ordenes_trabajo` no tenía índice por `cliente_id`, y cada edición de un cliente sincroniza sus OT con `UPDATE … WHERE cliente_id = ?` (recorrido completo con 14.581 OT). Se agregó `idx_ot_cliente_id` a `crear_tablas.sql`. **Para tu base MySQL local** (YA APLICADO el 25-nov-2026 en `soporte_tecnico_db`, que tenía 0 OT): `ALTER TABLE ordenes_trabajo ADD INDEX idx_ot_cliente_id (cliente_id);`
- **Medido en PostgreSQL con 20.000 filas (antes → después de los índices):** razón social contiene 5,2 → 1,1 ms; RUT repetido 1,0 → 0,2 ms; RUT por prefijo 10,4 → 0,3 ms; buscador de contactos (5 columnas con OR) 13,6 → 0,4 ms; nombre de contacto 4,8 → 0,9 ms; dirección 5,0 → 1,0 ms; modelo de equipo 4,2 → 1,0 ms; cliente de cotización 3,9 → 1,2 ms. Todas pasan a usar índice; la ventaja crece con el volumen. En MySQL no se agregan índices de texto (los B-tree no ayudan a `LIKE '%…%'`).
- **SQL para Neon (lo corre el dueño en el SQL Editor; empezar con una línea en blanco y revisar la primera palabra; es seguro repetirlo, usa `IF NOT EXISTS`):**

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_clientes_razon_trgm ON clientes USING gin (lower(razon_social) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_clientes_codigo_trgm ON clientes USING gin (lower(codigo) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_clientes_rut_norm ON clientes ((replace(replace(replace(upper(rut), '.', ''), '-', ''), ' ', '')) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_clientes_rut_norm_trgm ON clientes USING gin ((replace(replace(replace(upper(rut), '.', ''), '-', ''), ' ', '')) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_contactos_nombre_trgm ON contactos USING gin (lower(nombre) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_contactos_codigo_trgm ON contactos USING gin (lower(codigo) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_contactos_email_trgm ON contactos USING gin (lower(email) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_contactos_fono_trgm ON contactos USING gin (lower(fono) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_contactos_cargo_trgm ON contactos USING gin (lower(cargo) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_direcciones_direccion_trgm ON direcciones USING gin (lower(direccion) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_direcciones_codigo_trgm ON direcciones USING gin (lower(codigo) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_direcciones_ciudad_trgm ON direcciones USING gin (lower(ciudad) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_direcciones_comuna_trgm ON direcciones USING gin (lower(comuna) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_equipos_modelo_trgm ON equipos USING gin (lower(modelo) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_equipos_codigo_trgm ON equipos USING gin (lower(codigo) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_equipos_serie_trgm ON equipos USING gin (lower(serie) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_equipos_equipo_trgm ON equipos USING gin (lower(equipo) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_equipos_marca_trgm ON equipos USING gin (lower(marca) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_ot_cliente_id ON ordenes_trabajo (cliente_id);
CREATE INDEX IF NOT EXISTS idx_ot_numero_trgm ON ordenes_trabajo USING gin (lower(numero_orden) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_ot_cliente_trgm ON ordenes_trabajo USING gin (lower(cliente) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_ot_serie_trgm ON ordenes_trabajo USING gin (lower(serie) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_cotizaciones_cliente_trgm ON cotizaciones USING gin (lower(cliente) gin_trgm_ops);
```

### v2.223: Contactos y Direcciones: listado y buscador paginados en el servidor (escalabilidad, paso 1)

**Alcance:** backend (MySQL en `main`; portado a PostgreSQL en `deploy/cloud`, con `STRING_AGG` y `numerarMarcadores`) y frontend. **Sin SQL de Neon.** Build y ESLint OK. Probado con 22 casos, **en MySQL y en PostgreSQL real (`embedded-postgres`)**, contra una base temporal con **20.000 contactos y 20.000 direcciones** (300 clientes vinculados) y en pantalla con Chrome; la base temporal se borró. En PostgreSQL la primera página y la última tardaron 0,5 a 0,8 s en frío (el OFFSET de la última recorre 20.000 filas) y el resto 3 a 25 ms.

- **Qué pasaba:** las listas de Contactos y Direcciones traían **todas** las filas (cada una con una subconsulta `GROUP_CONCAT` de sus clientes) y filtraban y paginaban en el navegador. Con los 5.698 contactos del sistema antiguo (y más) no escala. Las listas de OT, Clientes y Equipos ya estaban en el servidor; estas dos se habían pasado por alto (el md solo decía que sus *buscadores* consultaban al servidor).
- **Backend:** una sola consulta para los dos catálogos, sin repetir código: `utils/catalogoConsulta.js` (configuración de cada catálogo, filtros, orden, límites y `paginacion`; idéntico en las dos ramas) y `routes/catalogoConsulta.js` (el `GET /`, que montan `contactos.js` y `direcciones.js` antes de `/:id`; contiene el SQL propio de cada motor). `GET /api/contactos|direcciones`: `?pagina=&limite=&nombre=|direccion=` devuelve `{ contactos|direcciones, pagination }` (límite máximo 100); `?q=` devuelve hasta 20 sugerencias (máximo 50 con `?limite=`), las que empiezan con el texto primero; sin parámetros, los 100 más recientes (antes todas). El texto se busca escapando `%` y `_` (como Equipos). `duenos` se calcula solo para las filas devueltas.
- **Frontend:** hook genérico `hooks/useListadoPaginado.js` (página persistente, filas según la pantalla, filtros con 300 ms de espera, respuestas viejas descartadas) y dos hooks finos, `useContactosListado.js` y `useDireccionesListado.js` (15 líneas cada uno). `Contactos.jsx` y `Direcciones.jsx` bajaron de ~190 a 147 líneas; los formularios ya no reciben la lista completa (no la usaban).
- **Medido (20.000 registros):** página de 6 filas 6 a 55 ms (la primera, en frío, 245 a 416 ms); filtro 26 a 55 ms; buscador 34 a 119 ms con ≤ 11 KB. Antes cada visita a la pantalla descargaba las 20.000 filas (~4 MB estimados a partir de las 100 filas = 21 KB).
- **Ojo al probar en local:** hay que **reiniciar el backend** (`node server.js`); con el frontend nuevo y el backend viejo la lista da error.
- **Siguiente (plan de escalabilidad):** 2) Cotizaciones en el servidor (filtros por folio y cliente, insert de ítems en una sola consulta); 3) índices (SQL de Neon); 4) un solo `Header` y un solo `Filtros` reutilizables, y que Clientes y Equipos usen `useListadoPaginado`; 5) limpiar `index.css` y compartir CSS entre mantenedores.

## Fecha: 2026-11-24

### v2.221: Vistas móviles: ficha de cliente completa y Usuarios sin tabla duplicada

**Alcance:** solo frontend (`Clientes.css`, `index.css`, `ClienteFormulario.jsx`), sin backend ni SQL de Neon. Build OK. Se revisó con Chrome headless (puppeteer-core en una carpeta temporal, token firmado con el `JWT_SECRET` local) a 320, 375, 414 y 768 px, abriendo los formularios de Clientes (Empresa y Persona, nuevo y editar), Contactos, Direcciones, Equipos, OT, Cotizaciones y Usuarios, y midiendo si algún elemento pasa del ancho de la ventana.

- **Cliente nuevo/editar cortaba los campos a la derecha** (la sección medía 508 px en una ventana de 375): la grilla `1fr` no se encogía por el ancho fijo de 460 px de v2.215 y por el `200px 200px` de Tipo/RUT. Arreglo: `.cf-grid` móvil con `minmax(0,1fr)`, `.cf-grid>*{min-width:0}`, sin la marca del medio en móvil y Tipo/RUT con `minmax(0, 200px)`.
- **La ficha no mostraba los contactos ni las direcciones vinculados en móvil:** la regla global `.table-wrapper{display:none}` (≤768 px, el listado usa tarjetas) también los ocultaba. Ahora `.cf-vinc .table-wrapper{display:block}`: se ven con scroll horizontal dentro de la tabla (las columnas «En la OT» y quitar quedan a la derecha).
- **Usuarios (≤768 px) mostraba la tabla de escritorio y las tarjetas a la vez:** `.table-container:has(table)` se oculta en móvil junto con `.table-wrapper`.
- Sin cambios (ya cabían): listados y formularios de Contactos, Direcciones, Equipos, OT y Cotizaciones, Inicio, Informes y Orden de Compra.
### v2.222: Móvil: separación en las tarjetas de los listados y revisión con datos reales

**Alcance:** solo frontend (`index.css`, `GestionUsuarios.jsx`), sin backend ni SQL de Neon. Build OK; sin ver en el celular real.

- **Tarjetas de los listados en móvil (todos los módulos):** `.data-card-row` con `gap: 12px` (la etiqueta iba pegada al valor largo, por ejemplo «ClientePRUEBA…» en la OT). En Usuarios, el pie de cada tarjeta (botón Activo y «⋯») con `gap: 8px` (iban pegados).
- **Revisión con datos reales (25-nov):** se cargaron un cliente, contacto, dirección, equipo, OT y cotización «PRUEBA MOVIL» con textos largos y se abrieron en Editar/Ver a 375 px, más un barrido de 600, 820 y 1024 px (script puppeteer-core en la carpeta temporal, no versionado). Sin campos cortados ni desborde en Contactos, Direcciones, Equipos, OT, Cotizaciones ni Usuarios. Los datos de prueba ya se borraron. Quedan solo: textos largos de las tablas con puntos suspensivos (intencional) y la lista de OT a ~820 px, que se desplaza horizontalmente dentro de su caja.
- **Aprendido:** al capturar una OT en Editar hay que esperar más de 1 s: los insumos se cargan tras una consulta del cliente y salían vacíos en la captura (no es un fallo).
- **Pendiente posible:** los vínculos de la ficha en móvil podrían pasar a tarjetas (hoy scroll horizontal); los filtros de Cotizaciones, Usuarios y OT en móvil se ven distintos a los de Clientes (botones con otro margen, Limpiar a la izquierda).

### v2.220: «Ejecutivo y Condiciones» con la misma sangría que Datos del contacto y de la dirección

**Alcance:** solo frontend (`CotizacionFormEjecutivo.jsx`), sin backend ni SQL de Neon. Build OK; **sin ver en pantalla** (el dueño lo veía más a la izquierda que Contacto y Dirección).

- El título y los campos de «Ejecutivo y Condiciones» iban pegados al borde de la sección celeste; los otros bloques van dentro de una caja `of-caja` (borde 1,5 px + relleno 10 px). Ahora van dentro de una `of-caja` con `background` y `borderColor` transparentes (`marginBottom: 0`): misma sangría y se conserva el fondo celeste.
- **Pendiente:** la «Glosa» tiene el mismo desfase (no se tocó, no se pidió). Si tras recargar sigue desalineado, medir en Chrome headless contra «Datos de la dirección» (ver v2.217).
- **Para volver:** quitar el `<div className="of-caja" …>` interior y su cierre en `CotizacionFormEjecutivo.jsx`.

### v2.219: Registrar un cliente (o contacto, dirección, equipo) desde un formulario ya no guarda ese formulario

**Alcance:** solo frontend, sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK; sin probar en pantalla.

- **Qué pasaba:** en una cotización nueva, al registrar el cliente desde el modal «Registrar Cliente», la cotización se guardaba sola, aparecía la alerta y el formulario se cerraba hacia el listado (parecía culpa de «Agregar ítem»; ese botón es `type="button"` y no guarda). **Causa:** los modales son portales (`createPortal`) dibujados dentro del `<form>` de la cotización; en React el evento `submit` de un portal sube por el árbol de React hasta el formulario padre, aunque en el DOM esté fuera. El mismo fallo existía en la OT (`guardarOrden`).
- **Arreglo:** el contenedor de cada modal detiene el evento con `onSubmit={(e) => e.stopPropagation()}`: `useClienteOT.jsx` (3 modales de cliente), `ModalEditarCatalogo.jsx` (contacto y dirección) y `OrdenFormEquipo.jsx` (2 modales de equipo).
- **Regla:** todo modal nuevo con `<form>` que se dibuje con `createPortal` dentro de otro formulario debe llevar ese `onSubmit` en su contenedor.

### v2.218: Glosa de la cotización en su propia caja y «Ejecutivo y Condiciones» con su fondo celeste

**Alcance:** solo frontend (`CotizacionFormEjecutivo.jsx`), sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK; sin probar en pantalla. Alturas medidas en Chrome (escritorio).

- **Glosa aparte:** deja de ir dentro de «Ejecutivo y Condiciones» y pasa a su propia caja (`of-sec primary`, fondo `--primary-light` `#e6f0fa`) con su título «Glosa» (`of-caja-titulo`) y el cuadro de texto debajo (`aria-label="Glosa"`).
- **«Ejecutivo y Condiciones» vuelve al fondo celeste** que tenía antes de v2.217: `of-sec success` (`--success-light` `#e0f7fc`), sin la caja blanca interior. **Se mantiene el título de v2.217** (`of-caja-titulo`: `.72rem`, peso 700, color `--primary`), el mismo que «Datos del cliente / contacto / dirección».
- **Alto de los campos (sin cambios respecto a v2.217):** texto 23,06 px (igual que Cliente, Contacto y Dirección); fecha y lista «Condición» fijadas a 23,06 px (por defecto salían 25 px). Medido: Dirección y Ciudad 23,06 px; Ejecutivo 23,06 px; fechas y lista 23,05 px. El buscador («Buscar Cliente/Contacto/Dirección», `.bc-fila .bc-input`) mide 24 px por su propia regla en `campo-catalogo.css`; no se tocó (compartido con la OT y la ficha de cliente).
- **Para volver al diseño de v2.217** (caja blanca azulada, Glosa dentro): `git checkout 1bc616f -- frontend/src/components/cotizaciones/CotizacionFormEjecutivo.jsx`. Los colores de v2.216 y anteriores y cómo volver a ellos están en v2.217.

### v2.217: «Ejecutivo y Condiciones» de la cotización con la misma caja, título y alto que Cliente, Contacto y Dirección

**Alcance:** solo frontend (`CotizacionFormEjecutivo.jsx`), sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK; sin probar en pantalla. Se midió en Chrome (escritorio) antes de cambiar.

- **Por qué:** esa sección usaba otro estilo que «Datos del cliente / contacto / dirección» (título más chico y otro color de fondo) y sus campos de fecha y lista salían más altos que los de texto. Medido: campos de texto 23,06 px (iguales en Cliente y Ejecutivo); fecha 25,06 px y lista 25,00 px.
- **Qué cambió:** la sección pasa a la misma caja y título que las otras (`of-caja` + `of-caja-titulo`, dentro de un `of-sec primary`), y las fechas y la lista «Condición» quedan en `height: 23.06px` (sin cortar el texto, comprobado). Los campos de texto no se tocan y el largo no cambia (tres por línea). Se quitó una regla global de 24 px que se había probado para todo el formulario y se descartó.

**Colores y estilos que tenía antes (por si se quiere volver):**

| | Antes (v2.216 y anteriores) | Ahora (v2.217) |
|---|---|---|
| **Fondo de la sección** | `of-sec success`: `var(--success-light)` = **`#e0f7fc`** (celeste claro) | `of-sec primary`: `var(--primary-light)` = **`#e6f0fa`** (azul muy claro), con una caja interior blanca |
| **Caja interior** | no tenía (los campos iban directo sobre el celeste) | `of-caja`: fondo blanco, borde `1.5px solid var(--border)`, radio 8 px, padding `6px 10px 8px` |
| **Título «Ejecutivo y Condiciones»** | `of-st primary`: 10 px, peso 600, mayúsculas, espaciado `.5px`, color `var(--primary)` = **`#0C4A8C`** | `of-caja-titulo`: `.72rem` (11,5 px), peso 700, mayúsculas, espaciado `.4px`, color `var(--primary)` = **`#0C4A8C`** |
| **Alto de fecha y lista** | natural (≈ 25 px) | 23,06 px |

(Variables en `index.css`: `--primary #0C4A8C`, `--primary-light #e6f0fa`, `--success #00B5E2`, `--success-light #e0f7fc`. Clases en `OrdenTrabajo.css`: `.of-sec`, `.of-sec.success`, `.of-st`, `.of-caja`, `.of-caja-titulo`.)

**Para volver al estilo anterior** (celeste y título chico): `git checkout 3d4f9cf -- frontend/src/components/cotizaciones/CotizacionFormEjecutivo.jsx`. O a mano: en `CotizacionFormEjecutivo.jsx` cambiar el contenedor a `<div className="of-sec success" style={{ marginTop: 8 }}>`, quitar el `<div className="of-caja">` interior, el título a `<div className="of-st primary">` y quitar `ALTO_IGUAL` de las fechas y la lista.

### v2.216: Sin el título «Datos del Cliente» en el formulario de la cotización

**Alcance:** solo frontend (`OrdenFormCliente.jsx` y `CotizacionFormulario.jsx`), sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK; sin probar en pantalla.

- **Qué cambió:** en el formulario de Nueva/Editar/Ver Cotización se quita el título «Datos del Cliente» que iba arriba del buscador «Buscar y Seleccionar Cliente». `OrdenFormCliente` (compartido con la OT) recibe una opción nueva `sinTitulo` (por defecto `false`) y solo la cotización la activa; **la OT conserva su título**.

### v2.215: Ficha de cliente (Empresa y Persona) con Contactos y Direcciones más anchos

**Alcance:** solo frontend (`ClienteFormulario.jsx` y `Clientes.css`), sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK; sin probar en pantalla. Pedido del dueño para ver toda la información de Contactos y Direcciones.

- **Ficha de Empresa** (nuevo cliente o editar, tipo Empresa): antes eran 3 columnas iguales (Empresa | Contactos | Direcciones). Ahora la **Empresa va arriba a todo el ancho** (`cf-sec-ancha`, con `gridColumn: 1 / -1`) y **Contactos y Direcciones debajo, lado a lado, con la mitad del ancho cada uno** (`gridTemplateColumns: 1fr 1fr` en el grid). Los **campos y botones no cambian de tamaño**: los bloques del recuadro de la empresa quedan fijos en 460 px (Razón social y Dirección; Fono, Email, Ciudad y Comuna a unos 227 px; Tipo y RUT en 200 px), a la izquierda. En la mitad del recuadro hay una **marca** (línea que se desvanece con un punto azul al centro) que cae donde se dividen Contactos y Direcciones.
- **Ficha de Persona** (Persona + Direcciones): antes limitada a 1000 px (`maxWidth: 1000px`). Ahora mide lo mismo que la de Empresa (hasta 1500 px, `cf-wrap-ancho`), con dos columnas iguales; los campos de Persona conservan su tamaño (`cf-sec-fija`) y la tabla de Direcciones gana espacio.
- **No cambia:** la edición «solo cliente» desde la OT y el móvil (≤ 767 px, una columna).

**Cómo volver a como estaba (v2.214):** los dos archivos tal como estaban están en el commit `e9a94fd`. Para restaurarlos:

```
git checkout e9a94fd -- frontend/src/components/clientes/ClienteFormulario.jsx frontend/src/styles/Clientes.css
```

Si se prefiere deshacerlo a mano, son 4 cambios:
1. `ClienteFormulario.jsx`, `<div className="cf-grid cf-grid-3" ...>`: quitar el `style={!unaColumna ? { gridTemplateColumns: "1fr 1fr" } : undefined}` (vuelven las 3 columnas `auto-fit minmax(340px, 1fr)`).
2. `ClienteFormulario.jsx`, la sección `cf-sec cf-sec-empresa`: quitar las clases `cf-sec-ancha` / `cf-sec-fija` y el `style={{ gridColumn: "1 / -1" }}`.
3. `ClienteFormulario.jsx`, el contenedor `cf-wrap`: volver a poner `style={personaConDireccion ? { maxWidth: "1000px" } : undefined}` (la ficha de Persona vuelve a 1000 px) y su comentario.
4. `Clientes.css`: borrar las reglas `.cf-sec-ancha>.cf-r1,…{width:460px…}` y `.cf-sec-ancha{background-image:…}` (con sus comentarios, justo después de `.cf-sec-empresa{background:#f0f7ff}`).

Ajustes posibles sin deshacer: el ancho de los campos del recuadro (460 px en `Clientes.css`), la marca del medio (`.cf-sec-ancha{background-image…}`: se puede quitar entera) y el ancho máximo de la ficha (`.cf-wrap-ancho{max-width:1500px}`).

### v2.214: Ítems de la cotización: Detalle entre SKU y Cantidad y solo el número del ítem

**Alcance:** solo frontend (`CotizacionFormItems.jsx`), sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK y ESLint sin errores; sin probar en pantalla.

- **Orden de los campos de cada ítem:** SKU, **Detalle**, Cant., Neto, Descuento y Total (antes Detalle iba al final). El PDF de la cotización ya tenía ese orden y no cambia.
- **Número del ítem:** se quita la línea «Ítem N» de arriba; ahora se muestra **solo el número** (en azul) a la izquierda del SKU, en la misma fila. El botón de quitar ítem (papelera) pasa al final de la fila, después de Total.

## Fecha: 2026-11-23

### v2.213: «Válido hasta» visible en el PDF de la cotización

**Alcance:** solo frontend (`cotizacionDoc.js`), sin cambios de backend ni de base de datos (no hay SQL de Neon). Verificado por código (guardar la fecha, leerla del servidor y armar el HTML del PDF); no se vio el PDF renderizado.

- **Qué pasaba:** el dueño llenaba «Válido hasta» en el formulario y «no aparecía» en el PDF. La fecha sí se guardaba y se imprimía, pero iba abajo, en la zona de condiciones (fuente de 6 pt junto a los textos legales), donde pasaba desapercibida.
- **Qué cambió:** «Válido hasta» pasa a la barra del título, a la derecha, en un cuadro junto a «Emisión» (nuevo contenedor `.folios` con dos `.folio`). Abajo queda solo «Condición». Si la cotización no tiene fecha de validez no se imprime un cuadro vacío (solo «Emisión»).
- **Si vuelve a pasar:** pedir el folio y revisar qué fecha tiene guardada (`cotizaciones.fecha_valido_hasta`).

### v2.212: «Ejecutivo y Condiciones» de la cotización en dos líneas de tres campos

**Alcance:** solo frontend (`CotizacionFormEjecutivo.jsx`), sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK; sin probar en pantalla.

- **Qué cambió:** la sección usa dos filas de la grilla de 3 columnas ya existente (`of-r3`, la de la OT) en vez de `of-form-grid`, que repartía los campos según el ancho y los partía en más líneas. Línea 1: Ejecutivo, Fono Ejecutivo y Email Ejecutivo. Línea 2: Emisión, Válido hasta y Condición. Glosa sigue debajo a todo el ancho. En móvil (≤768 px) pasan a una columna. Sin clases CSS nuevas.

### v2.211: La pantalla de Usuarios sigue el estándar del proyecto

**Alcance:** solo frontend, sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK y ESLint sin errores; sin probar en pantalla.

- **Barra de filtros** (`components/usuarios/FiltrosUsuario.jsx`, nuevo, modelado sobre `FiltrosEquipo`): **Nuevo Usuario**, **Cambiar Password**, el filtro, **Limpiar** y la paginación en línea, todo en una fila dentro del recuadro blanco. Antes los dos botones estaban en una barra aparte arriba y la paginación abajo. El filtro lleva su nombre dentro del campo («Nombre o correo», con `aria-label`) y mide lo mismo que en los mantenedores (200 × 30 px). Reutiliza `filters-section`, `filters-content`, `filtro-grupo-equipos` y `btn-limpiar-equipos`; no hay clases nuevas.
- **Filas por página según el alto de la pantalla** (`useFilasPorPantalla`, antes 4 fijas) y paginación arriba (`Pagination enLinea`); se quitó la de abajo.
- **Sin cambios** para un usuario que no es admin (sigue viendo solo la información de su cuenta) ni en la tabla ni en el formulario.
- **Con esto todas las listas del proyecto usan el mismo estándar** (Clientes, Contactos, Direcciones, Equipos, OT, Cotizaciones y Usuarios). Informes y Orden de Compra siguen siendo páginas vacías.

### v2.210: La lista de Cotizaciones sigue el estándar del proyecto (barra de filtros, paginación arriba y filas según la pantalla)

**Alcance:** solo frontend, sin cambios de backend ni de base de datos (no hay SQL de Neon). Build OK; sin probar en pantalla (se vio con datos de prueba en local, ya borrados).

- **Barra de filtros** (`components/cotizaciones/FiltrosCotizacion.jsx`, nuevo, modelado sobre `FiltrosContacto`): **Nueva Cotización**, Folio, Cliente, **Limpiar** y la paginación en línea, todo en una fila dentro del recuadro blanco; los nombres van dentro de los campos (`placeholder` + `aria-label`) y los campos miden lo mismo que en los mantenedores (200 × 30 px). Reutiliza las clases `filters-section`, `filters-content`, `filtro-grupo-contactos` y `btn-limpiar-contactos`; no hay clases nuevas. Se quitó la barra anterior (estilo de la lista de OT) y la paginación de abajo.
- **Filas por página según el alto de la pantalla** (`useCotizacionesListado.js` usa `useFilasPorPantalla`, antes 4 fijas), como Clientes, Contactos, Direcciones, Equipos y OT.
- **Regla nueva del dueño (23-nov-2026): todo el proyecto debe ser estándar.** Una pantalla nueva o adaptada debe verse y comportarse como sus hermanas; está en `AGENTS.md` (sección 8) y en la memoria de Claude. **Desviación conocida:** la pantalla de **Usuarios** (4 filas fijas, paginación abajo y su propia barra de filtros) aún no es estándar; pendiente de estandarizar si el dueño lo pide.

## Fecha: 2026-11-20

### v2.209: Cotizaciones adaptada como la OT, todo en tablas (sin JSON) y PDF al estilo de la OT

**Alcance:** backend + frontend + **migración de Neon** (SQL más abajo). Probado: backend en MySQL (12 pruebas) y en PostgreSQL real con `embedded-postgres` (18 pruebas: migración idempotente y rutas), PDF y totales por código (6 comprobaciones). **El formulario y el PDF no se vieron en pantalla.** Orden de publicación: **SQL en Neon → push `deploy/cloud` (Render) → push `main` (Vercel)**; entre el SQL y el despliegue de Render, Cotizaciones de la web falla unos minutos (el backend viejo no entiende las columnas nuevas).

- **Formulario (`Cotizaciones.jsx` de 2.090 a 73 líneas):** repartido en `components/cotizaciones/` (`HeaderCotizacion`, `CotizacionFormulario`, `CotizacionFormItems`, `CotizacionFormEjecutivo`), `hooks/` (`useCotizacionFormulario`, `useCotizacionDesdeNavegacion`, `useCotizacionesListado`) y `utils/cotizacionFormato.js`. El cliente, el contacto y la dirección son los componentes de la OT (`OrdenFormCliente`, que muestra Adjuntos e Información Interna solo si recibe `adjuntos`): buscador de cliente en el servidor, Empresa/Persona, Editar/Registrar, «ya no vinculado». Se quitan «Otros Contactos» y las direcciones adicionales.
- **Todo en tablas:** nueva tabla `cotizacion_items` (una fila por ítem con su `total`) y montos en columnas de `cotizaciones` (`neto`, `iva_porcentaje`, `iva`, `total`). Las columnas JSON `items` y `contactos_extra` desaparecen. **El servidor calcula y guarda los montos** (`backend/utils/cotizacionTotales.js`: total del ítem = cantidad × neto × (1 − descuento %) redondeado; neto = suma; IVA 19 % redondeado); el formulario solo muestra una vista previa con la misma regla (`calcularTotales` en `cotizacionDoc.js`) y el PDF lee lo guardado.
- **Columnas idénticas a la OT:** `cliente`, `rut`, `fono_principal`, `email`, `cliente_tipo`, `cliente_id`, `contacto`, `fono_contacto`, `email_contacto`, `cargo_contacto`, `contacto_id`, `direccion`, `ciudad`, `comuna`, `direccion_id`. El INSERT/UPDATE sale de una lista (`backend/utils/camposCotizacion.js`, como `camposOrden.js`). La dirección es la elegida en el catálogo de Direcciones; la dirección propia de la ficha del cliente no se usa.
- **Mismos vínculos que la OT:** al guardar, `resolverVinculos` enlaza el contacto y la dirección con el mantenedor; al editar o eliminar un cliente, contacto o dirección, las cotizaciones vinculadas se actualizan igual que las OT (`routes/ordenesVinculos.js` y `routes/clientes.js` cubren las dos tablas). Al eliminar, la cotización conserva su copia sin vínculo.
- **Desde una OT** llegan solo los campos que existen en la cotización y en la OT (cliente, contacto, dirección y el vínculo a la OT); no se copian equipo, avería ni técnico.
- **PDF al estilo de la OT:** barra «Cotización N° …» con la fecha de emisión, secciones como tarjetas, una persona sin sección Contacto. Estilos y funciones comunes en `utils/pdfEstilos.js` y `utils/pdfHelpers.js`, usados también por `ordenServicioDoc.js` (comprobado que el PDF de la OT no cambió). Se elimina `ModalOpcionesPDFCotizacion.jsx` (servía para elegir contactos adicionales); el botón PDF genera el documento directo.
- **Esquema:** `crear_tablas.sql` con `cotizaciones` y `cotizacion_items` nuevos.

**SQL de Neon** (lo corre el dueño en el SQL Editor; un solo bloque atómico, se puede correr más de una vez; antes ya se había corrido `ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS cliente_tipo VARCHAR(10) DEFAULT 'EMPRESA';`). Empezar con una línea en blanco y revisar que no se perdió la primera letra:

```sql
DO $$
BEGIN
  -- Solo corre si la tabla todavía tiene el esquema antiguo (se puede ejecutar más de una vez sin riesgo).
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = current_schema() AND table_name = 'cotizaciones' AND column_name = 'cliente_razon_social') THEN

    -- 1) Tabla de ítems: una fila por ítem en vez del JSON
    CREATE TABLE IF NOT EXISTS cotizacion_items (
      id SERIAL PRIMARY KEY,
      cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE,
      orden INTEGER NOT NULL DEFAULT 0,
      sku VARCHAR(100),
      detalle TEXT,
      cantidad NUMERIC(12,2) NOT NULL DEFAULT 1,
      neto INTEGER NOT NULL DEFAULT 0,
      descuento NUMERIC(5,2) NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_cot_items_cotizacion ON cotizacion_items (cotizacion_id);

    -- 2) Columnas con los mismos nombres que la OT
    ALTER TABLE cotizaciones RENAME COLUMN cliente_razon_social TO cliente;
    ALTER TABLE cotizaciones RENAME COLUMN cliente_rut TO rut;
    ALTER TABLE cotizaciones RENAME COLUMN cliente_telefono TO fono_principal;
    ALTER TABLE cotizaciones RENAME COLUMN cliente_email TO email;
    ALTER TABLE cotizaciones RENAME COLUMN contacto_nombre TO contacto;
    ALTER TABLE cotizaciones RENAME COLUMN contacto_fono TO fono_contacto;
    ALTER TABLE cotizaciones RENAME COLUMN contacto_email TO email_contacto;
    ALTER TABLE cotizaciones RENAME COLUMN contacto_cargo TO cargo_contacto;
    ALTER TABLE cotizaciones RENAME COLUMN contacto_direccion TO direccion;
    ALTER TABLE cotizaciones RENAME COLUMN contacto_ciudad TO ciudad;
    ALTER TABLE cotizaciones RENAME COLUMN contacto_comuna TO comuna;
    ALTER TABLE cotizaciones ALTER COLUMN cliente TYPE VARCHAR(200);
    ALTER TABLE cotizaciones ALTER COLUMN fono_principal TYPE VARCHAR(50);
    ALTER TABLE cotizaciones ALTER COLUMN contacto TYPE VARCHAR(200);
    ALTER TABLE cotizaciones ALTER COLUMN fono_contacto TYPE VARCHAR(50);
    ALTER TABLE cotizaciones ALTER COLUMN direccion TYPE VARCHAR(300);

    -- 3) Montos en columnas
    ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS neto INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS iva_porcentaje NUMERIC(5,2) NOT NULL DEFAULT 19;
    ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS iva INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS total INTEGER NOT NULL DEFAULT 0;
    CREATE INDEX IF NOT EXISTS idx_cot_contacto ON cotizaciones (contacto_id);
    CREATE INDEX IF NOT EXISTS idx_cot_direccion ON cotizaciones (direccion_id);

    -- 4) Los ítems que ya estaban como JSON pasan a filas (con su total) y se calculan los montos
    INSERT INTO cotizacion_items (cotizacion_id, orden, sku, detalle, cantidad, neto, descuento, total)
    SELECT x.cotizacion_id, x.orden, x.sku, x.detalle, x.cantidad, x.neto, x.descuento,
           ROUND(x.cantidad * x.neto * (1 - x.descuento / 100))::integer
    FROM (
      SELECT c.id AS cotizacion_id, (j.ord - 1)::integer AS orden,
             NULLIF(TRIM(j.item->>'sku'), '') AS sku,
             NULLIF(TRIM(j.item->>'detalle'), '') AS detalle,
             GREATEST(0, COALESCE(NULLIF(j.item->>'cantidad', '')::numeric, 0)) AS cantidad,
             GREATEST(0, ROUND(COALESCE(NULLIF(j.item->>'neto', '')::numeric, 0)))::integer AS neto,
             LEAST(100, GREATEST(0, COALESCE(NULLIF(j.item->>'descuento', '')::numeric, 0))) AS descuento
      FROM cotizaciones c,
           LATERAL jsonb_array_elements(CASE WHEN c.items IS NULL OR TRIM(c.items) = '' THEN '[]'::jsonb ELSE c.items::jsonb END)
             WITH ORDINALITY AS j(item, ord)
    ) x
    WHERE x.sku IS NOT NULL OR x.detalle IS NOT NULL OR x.neto > 0;

    UPDATE cotizaciones c SET
      neto = COALESCE((SELECT SUM(i.total) FROM cotizacion_items i WHERE i.cotizacion_id = c.id), 0);
    UPDATE cotizaciones SET iva = ROUND(neto * iva_porcentaje / 100)::integer;
    UPDATE cotizaciones SET total = neto + iva;

    -- 5) Fuera el JSON y las columnas que ya no se usan
    ALTER TABLE cotizaciones DROP COLUMN IF EXISTS items;
    ALTER TABLE cotizaciones DROP COLUMN IF EXISTS contactos_extra;
    ALTER TABLE cotizaciones DROP COLUMN IF EXISTS cliente_direccion;
    ALTER TABLE cotizaciones DROP COLUMN IF EXISTS cliente_ciudad;
    ALTER TABLE cotizaciones DROP COLUMN IF EXISTS cliente_comuna;
    ALTER TABLE cotizaciones DROP COLUMN IF EXISTS cliente_direccion_id;
  END IF;
END
$$;
```

## Fecha: 2026-11-19

### v2.208: Nombres de los filtros dentro del recuadro en Clientes, Contactos, Direcciones y Equipos

**Alcance:** solo frontend, sin cambios de backend ni de base de datos. Build OK; sin probar en pantalla.

- **Qué cambió:** para ahorrar altura, en los filtros de los mantenedores el nombre del campo pasó de la etiqueta de arriba al texto de referencia (`placeholder`) del recuadro: Clientes «Razón Social / Nombre» y «RUT» (sin el icono de lupa), Contactos «Nombre», Direcciones «Dirección» y Equipos «Modelo». Cada campo conserva `aria-label`.
- **No cambia:** la lista de OT (sus etiquetas siguen arriba, a pedido del dueño), Cotizaciones y Usuarios. Los formularios Nuevo/Editar conservan sus etiquetas.
- **Archivos:** `FiltrosCliente.jsx`, `FiltrosContacto.jsx`, `FiltrosDireccion.jsx`, `FiltrosEquipo.jsx`.

## Fecha: 2026-11-18

### v2.207: Línea de división del PDF de la OT más fina

**Alcance:** solo frontend (`ordenServicioDoc.js`), sin cambios de backend ni de base de datos. Probado por el dueño en pantalla con el PDF generado.

- **Qué cambió:** el encabezado y cada sección del PDF de la Orden de Servicio dejan de usar `border` y dibujan su línea con `box-shadow: 0 0 0 .4pt #64748B` (sin desenfoque), y se quita la sombra suave de las tarjetas. Gris oscuro, delgada pero visible; el fondo de página sigue blanco (v2.206).
- **Por qué `box-shadow` y no `border`:** Chrome y Edge redondean cualquier `border` menor a 1 px hacia arriba, así que bajar de 1 pt a 0,5, 0,35 o 0,2 pt no cambiaba nada en el PDF. El spread del `box-shadow` sí admite valores fraccionarios. Ajustar el grosor: cambiar el `.4pt` (queda en `.header-card` y `.sec`).
- **Aprendido (no es del código):** al imprimir con la vista previa del navegador el PDF sale en blanco y negro si el destino es una impresora monocromática o sin color por defecto (menú «Color» del diálogo); con «Guardar como PDF» sale en color. El código y el SVG azul del logo de Brother no cambiaron.

### v2.206: PDF de la OT con fondo blanco y divisiones finas; «Con OT» en la lista de Cotizaciones

**Alcance:** solo frontend, sin cambios de backend ni de base de datos. Build OK; sin probar en pantalla ni con el PDF generado.

- **PDF de la Orden de Servicio** (`ordenServicioDoc.js`): el fondo de la página pasa de gris azulado (`#EEF2F7`) a blanco, y el borde del encabezado y de cada sección sube de `.5pt #E2E8F0` (casi invisible sobre blanco) a `.35pt #64748B`: línea **delgada pero oscura** para que se note la división por secciones (el dueño pidió «menos gruesa», no «menos clara»; con 1pt quedaba muy marcada). Sin otros cambios: sombras, azul `#0C4A8C` y logos igual.
- **Cotizaciones:** el título de la columna del punto naranja de la lista (antes vacío) dice «Con OT»; `th.col-ot-dot` ya no tiene ancho fijo de 26 px (`ordenes-componentes.css`). El punto queda igual.
- **Aprendido (PDF en blanco y negro al imprimir):** el HTML del PDF sigue trayendo los colores (azul de los textos y SVG azul del logo de Brother) y `print-color-adjust: exact`; si al imprimir sale en blanco y negro, es la opción **Color** del diálogo de impresión del navegador (que recuerda la última elección por destino/impresora). Se resuelve en el diálogo: Color = «Color», destino «Guardar como PDF», «Gráficos de fondo» marcado. No se cambió código por esto.

### v2.205: Filas por página según el alto de la pantalla y título «Cotizado» en la lista de OT

**Alcance:** solo frontend, sin cambios de backend ni de base de datos. Build OK; sin probar en pantalla (se vio con 45 registros de ejemplo en local, ya borrados).

- **Filas según la pantalla:** nuevo hook `hooks/useFilasPorPantalla.js`: `(alto de la ventana − 280 px) / 58 px`, mínimo 4 y máximo 20 (en móvil, ≤768 px, queda en 4); se recalcula al cambiar el tamaño de la ventana. Lo usan Clientes, Equipos y OT (piden esa cantidad al servidor, `limite` máximo 100) y Contactos y Direcciones (`slice` en el navegador). Reemplaza los 6 fijos de v2.203 y los 4 de la OT. Los dos números (280 y 58) son estimaciones: si sobra o falta espacio, se ajustan en el hook.
- **Cotizado:** el título de la columna del punto de cotizaciones en la lista de OT (antes vacío) ahora dice «Cotizado». El punto queda igual. `th.col-cot-dot` ya no tiene ancho fijo de 26 px (`ordenes-componentes.css`).
- **No cambia:** Cotizaciones y Usuarios siguen con 4 por página.

## Fecha: 2026-11-17

### v2.204: Títulos de columna de la lista de Clientes en mayúsculas

**Alcance:** solo frontend (`Clientes.css`), sin cambios de backend ni de base de datos. Build OK; sin probar en pantalla.

- **Qué cambió:** la tabla de Clientes mostraba sus títulos (Razón social / Nombre, RUT, Teléfono, Email, Acciones) en minúscula por la regla `.table-wrapper.tabla-clientes th`; se quitó para que tomen el estilo general de las tablas (mayúsculas), como Contactos, Direcciones y Equipos.
- **No cambia:** la tabla de contactos y direcciones dentro de la ficha del cliente (`.cf-vinc .table-wrapper th`) conserva sus títulos normales.

### v2.203: Altas rápidas con etiqueta en la ficha del cliente, etiquetas en mayúsculas y 6 registros por página en los mantenedores

**Alcance:** solo frontend, sin cambios de backend ni de base de datos. Build OK; sin probar en pantalla (se vio con 14 registros de ejemplo en local, ya fuera del código).

- **Altas rápidas de la ficha del cliente** (`VinculosCliente.jsx`): los campos de «Nuevo» contacto (Nombre *, Cargo, Email, Fono) y dirección (Dirección *, Ciudad, Comuna) ya no usan texto gris adentro, sino su nombre como etiqueta arriba (`cf-field` + `label`), igual que Empresa/Persona. Los buscadores «Buscar contacto…» / «Buscar dirección…» conservan su texto de ayuda.
- **Etiquetas en mayúsculas:** `.cf-field label` (`Clientes.css`) toma el estilo de los otros mantenedores (10 px, negrita, gris, mayúsculas, `letter-spacing .3px`; también en móvil).
- **6 registros por página** (antes 4) en Clientes, Contactos, Direcciones y Equipos, al haberse liberado espacio con la paginación en la fila de filtros: `CLIENTES_POR_PAGINA` y `EQUIPOS_POR_PAGINA` (piden la página al servidor, límite máximo 100) y `contactosPorPagina` / `direccionesPorPagina`. La OT, Cotizaciones y Usuarios siguen en 4.

### v2.202: Vuelven los textos de referencia de las altas rápidas de la ficha del cliente

**Alcance:** solo frontend (`VinculosCliente.jsx`, `CampoCatalogo.jsx`), sin cambios de backend ni de base de datos. Build OK; sin probar en pantalla.

- **Por qué:** en v2.200 se quitaron los placeholders de todos los formularios, pero en el «Nuevo cliente» (y al editarlo) los campos de alta rápida de contacto y dirección no tienen etiqueta, así que quedaron sin nombre.
- **Qué vuelve:** Nombre *, Cargo, Email y Fono (contacto); Dirección *, Ciudad y Comuna (dirección); y los textos de los buscadores «Buscar contacto por nombre, email, fono o cargo…» y «Buscar dirección, ciudad o comuna…». `CampoCatalogo` vuelve a aceptar `placeholder`.
- **Sigue sin textos de referencia:** la OT, los formularios y filtros de los mantenedores y los campos propios de la ficha del cliente (todos tienen etiqueta).

### v2.201: La paginación sube a la fila de filtros, al lado de Limpiar

**Alcance:** solo frontend, sin cambios de backend ni de base de datos. Build OK; sin probar en pantalla (se vio con 10 registros de ejemplo en local, ya no son parte del código).

- **Qué cambió:** en la lista de OT, Clientes, Contactos, Direcciones y Equipos, los botones de página (‹ 1 2 3 … ›) van en la misma fila que el botón de nuevo, los filtros y **Limpiar**, justo después de este. Desaparecen el texto «Mostrando página X de Y» y la barra de abajo. Si hay una sola página no se muestra nada.
- **Cómo:** `Pagination.jsx` tiene la variante `enLinea` (solo los botones); cada `Filtros*` y `OrdenLista.jsx` la reciben (`paginaActual`, `totalPaginas`, `onPageChange`). Botones más compactos (padding 4×10) para calzar con los filtros de 30 px; en móvil quedan centrados en su propia línea (bloque en `index.css`).
- **No cambia:** Cotizaciones y Usuarios siguen con la paginación abajo.

### v2.200: No se borran fono/RUT/email de la OT al editar un cliente; sin textos de referencia; botón "nuevo" en la fila de filtros

**Alcance:** backend (`routes/clientes.js`, sin cambios de base de datos ni SQL de Neon) y frontend. Hay que publicar `deploy/cloud` (Render) y luego `main` (Vercel). Build OK; sin probar en pantalla.

- **Datos que se borraban:** `PUT /api/clientes/:id` reescribía RUT, fono y email de **todas** las OT del cliente con los de la ficha; si la ficha tenía el fono vacío, las OT quedaban sin teléfono. Ahora solo se pisa el dato que **cambió** en el cliente (razón social y tipo se siguen sincronizando). En `useClienteOT.jsx`, al guardar la edición del cliente desde la OT, RUT, email y fono conservan lo escrito en la OT si la ficha no tiene ese dato (antes `|| ""`). Efecto: vaciar a propósito el fono del cliente no lo vacía en las OT ya guardadas.
- **Sin placeholders:** se quitaron los textos grises de referencia de la OT, Clientes, Contactos, Direcciones y Equipos (formularios, filtros, buscadores y `CampoCatalogo`, que ya no acepta `placeholder`). Cotizaciones, Usuarios y Login no se tocaron.
- **Filtros en una fila:** en Clientes, Contactos, Direcciones y Equipos, **Nuevo …** pasó a la fila de filtros, antes de **Limpiar** (prop `onNuevo` de los `Filtros*`). Sin cambiar el ancho de los campos.
- **Lista de OT** (`ordenes-componentes.css`): filtros en recuadro blanco como los de los mantenedores; ≥1200 px todo en una línea (botón, filtros, Limpiar), 769–1199 px los filtros bajan entre ellos, ≤768 px sin cambios; N° de Orden, Cliente y Serie con ancho propio (0,9; 1,3 desde 1500 px); filtros de 30 px de alto; **Limpiar** con 20 px de separación. Cotizaciones comparte estas reglas y cambia igual.
- **Altura de inputs de filtro** de los cuatro mantenedores: 30 px desde 769 px (bloque en `index.css`); en móvil 44 px como antes.

## Fecha: 2026-11-12

### v2.199: El número de OT ya no falla con guardados simultáneos; el backend en la nube ya no llena el log con errores de `index.html`

**Alcance:** solo backend (`routes/ordenes.js`, `server.js` y `utils/numeroRepetido.js` nuevo), sin cambios de base de datos ni de pantalla. Hay que publicar `deploy/cloud` (Render) y `main`.

- **Por qué (log de Render):** el servidor asigna el número como "último + 1" al guardar. Dos guardados casi simultáneos (doble clic, o reintento mientras Render despertaba) calculaban el mismo y el segundo fallaba con `duplicate key ... ordenes_trabajo_numero_orden_key (OT-2026-02806)` y el usuario veía "Error del servidor". La OT sí se había creado con el primer intento.
- **Qué hace ahora:** `POST /api/ordenes` crea la OT dentro de `crearOrden`, y las llamadas pasan por una cola (`enCola`) que numera de a una en cada proceso del servidor. Por si hubiera otro proceso, si la base rechaza un número repetido se reintenta con el siguiente (hasta 5 veces). `utils/numeroRepetido.js` (`esNumeroRepetido`, igual en las dos ramas) reconoce el error en MySQL (`ER_DUP_ENTRY`) y en PostgreSQL (`23505`). Se quitó la comprobación previa "El número de orden ya existe", que quedaba redundante.
- **`index.html` en Render:** `server.js` respondía cualquier ruta que no es de la API con `frontend/dist/index.html`, que en Render no existe (el frontend está en Vercel) y llenaba el log de `ENOENT`. Ahora responde 404 `{ msg: "No encontrado" }` si el archivo no existe.
- **Pruebas:** MySQL local, 12 guardados simultáneos: 12 con 201 y 12 números distintos (con solo reintento, 6 simultáneos dejaban uno con error; por eso se agregó la cola). PostgreSQL real (`embedded-postgres`, esquema con booleanos como en Neon): 12 simultáneos en un servidor, 12/12; y dos servidores a la vez (6 + 6, fuerza el reintento), 12/12 con 12 números distintos. Datos de prueba borrados.
- **Portado a mano:** en `deploy/cloud`, `ordenes.js` se resolvió tomando la versión PostgreSQL y reaplicando el cambio (`pool.connect()`, `BEGIN/COMMIT`, `RETURNING id`); `server.js` y `numeroRepetido.js` son idénticos en las dos ramas.

### v2.198: Los correos se muestran como se escribieron (no en mayúscula) en los listados

**Alcance:** solo frontend, sin cambios de backend ni de base de datos. Sin probar en pantalla (build OK).

- **Por qué:** los correos se guardan tal como se escriben, pero las celdas de tablas y tarjetas tienen `text-transform: uppercase` (`.table-wrapper td`, `.data-card-value`, `.data-card-row .value`) y los mostraban en mayúscula.
- **Qué cambió:** estilo puntual `textTransform: none` en la celda del correo en `ClienteLista.jsx` (tabla y tarjeta), `ContactoTabla.jsx`, `ContactoCard.jsx`, `GestionUsuarios.jsx` (tabla y tarjeta) y la columna Email de `VinculosCliente.jsx`. Sin clases CSS nuevas.
- **No cambia:** los PDF y el desplegable del buscador ya mostraban el correo tal cual. Los correos ya guardados en mayúscula se siguen viendo así; solo cambian los nuevos o corregidos a mano.

### v2.197: Contacto, dirección y equipo escritos a mano ya no se bloquean mientras se escribe

**Alcance:** solo frontend (`OrdenFormCliente.jsx`, `OrdenFormEquipo.jsx`, `CampoCatalogo.jsx`), sin cambios de backend ni de base de datos. Subido para probar en la web; **sin probar en pantalla** (build OK, ESLint no se pudo correr).

- **Por qué:** al escribir a mano una dirección que ya existía en Direcciones (`GARCIA REYES 55`), los campos Dirección, Ciudad y Comuna se bloqueaban juntos sin traer la ciudad ni la comuna del registro, y no se podía seguir. El contacto (nombre, fono, email, cargo) y el equipo (Equipo, Marca y Modelo, que son opcionales) tenían el mismo defecto. Además la coincidencia se revisa 300 ms después de escribir y es exacta, así que un registro más corto que lo escrito (`NOTE` mientras se escribe `NOTEBOOK`, `ROBERTO` mientras se escribe `ROBERTO SEGUNDO`) bloqueaba a mitad de escritura.
- **Regla nueva:** los campos solo se bloquean cuando el dato viene **del buscador o de una OT guardada**; lo escrito a mano queda libre aunque ya exista (aparece **Editar** y no **Registrar**, así que no se duplica). Los estados `contactoAMano`, `direccionAMano` (OrdenFormCliente) y `equipoAMano` (OrdenFormEquipo) se reinician al cambiar de OT (`numeroOrden`) o de cliente.
- **Autofill de respaldo:** si el dato elegido o guardado está en el catálogo y quedan campos vacíos, se completan con los del registro (dirección: ciudad y comuna; contacto: email, fono y cargo). `CampoCatalogo` ahora entrega el registro como segundo argumento de `onEnCatalogo(valor, registro)`. Lo escrito a mano no se toca.
- **Lo que no cambia:** al guardar, el servidor enlaza lo escrito con el registro existente por nombre, texto o Equipo+Marca+Modelo (v2.191). Si lo escrito difiere del registro, la OT conserva su copia, pero al editar el registro en el mantenedor se reescriben los textos de todas las OT enlazadas.
- **Pendiente de probar:** escribir a mano una dirección, un contacto y un equipo que ya existen y completar los demás campos; elegir los mismos desde el buscador (deben bloquearse con **Editar**); guardar y reabrir la OT (deben verse bloqueados).

### v2.196: Registrar cliente desde la OT respeta el tipo elegido y conserva la dirección de la persona

**Alcance:** solo frontend (`useClienteOT.jsx`, `ClienteFormulario.jsx`), sin cambios de backend ni de base de datos. Probado en pantalla por el dueño en local para Persona; la prueba de Empresa y del cambio de tipo dentro de la ficha quedó pendiente.

- **Tipo por defecto:** al pulsar **Registrar** en la OT, la ficha siempre abría como Empresa. Ahora el prefill (`prefillDeOrden`, antes duplicado en dos bloques) lleva `tipo` desde `nuevaOrden.clienteTipo`.
- **Dirección que se perdía:** una persona no usa los campos de dirección propios del cliente sino una dirección vinculada de Direcciones, así que al ser Persona la dirección escrita en la OT desaparecía. Ahora, al registrar una persona desde la OT, la ficha registra esa dirección en Direcciones (o reutiliza la existente con `reutilizar: true`) y la vincula. Ocurre una sola vez por ficha: si el usuario la quita, no vuelve.
- **Efecto secundario conocido:** si se cancela la ficha después de que apareció la dirección, esa dirección queda registrada en Direcciones.

## Fecha: 2026-11-10

### v2.195: Aviso de contacto/dirección no registrado ya no dice "ya no"

**Alcance:** solo frontend (`OrdenFormCliente.jsx`), sin cambios de backend ni de base de datos.

- **Por qué:** si el contacto o la dirección de la OT todavía no está en el catálogo, el aviso decía "ya no está vinculado al cliente", pero nunca lo estuvo.
- **Qué cambió:** en ese caso (editable y sin registrar) dice "Este contacto no está vinculado al cliente (primero Regístralo)" y lo mismo para la dirección. Si ya está registrado, o en modo Ver, sigue "ya no está vinculado" (con el botón Vincular al cliente).

## Fecha: 2026-11-05

### v2.194: OT sin el texto "Datos de la Orden" para dar espacio a la fecha de creación

**Alcance:** solo frontend (`OrdenFormDatos.jsx`), sin cambios de backend ni de base de datos.

- **Por qué:** con las 5 casillas marcadas (Ingreso, Término, Entrega, Compra, Garantía) la fila de datos no alcanzaba y la fecha de creación ("Creada") se perdía.
- **Qué cambió:** se quitó el título "Datos de la Orden" de la cabecera de la OT; la fila ya no reserva los 110 px de ese título.

## Fecha: 2026-10-26 (publicado)

### v2.193: Editar o eliminar un equipo, contacto o dirección refresca el listado de OT; editar el equipo desde la OT ya no borra la serie

**Alcance:** solo frontend (sin cambios de backend ni de base de datos). Probado en pantalla por el dueño en local.

- **Listado de OT viejo:** `services/api.js` guarda los listados 60 s y al escribir en Equipos, Contactos o Direcciones no invalidaba el de OT, así que la OT se abría con el texto anterior aunque el servidor ya la hubiera actualizado (v2.191). Ahora esas escrituras también invalidan `/api/ordenes`.
- **Serie borrada:** al guardar el botón **Editar** del equipo dentro de la OT, `OrdenFormEquipo.jsx` volvía a escribir la serie con la del mantenedor (que no guarda serie) y borraba la de la OT. Ahora solo se actualizan Equipo, Marca y Modelo.
- **Trampa para probar en local:** el backend local no se recarga solo; tras cambios de `routes/*.js` hay que reiniciarlo. El reenlace de v2.192 ocurre solo al **crear** el registro: si las OT quedaron sin vínculo con un backend viejo, reiniciar después no las enlaza (eliminar y volver a crear el equipo).

### v2.192: Al crear un equipo, contacto o dirección se reenlazan las OT sin vínculo con el mismo texto

**Alcance:** backend, sin cambios de base de datos ni de pantalla. **Publicado el 26-oct-2026** (`deploy/cloud` en `6e744d1`, `main` en `4b2ab78`).

- **Por qué:** si se eliminaba un equipo, contacto o dirección compartido por varias OT y se volvía a registrar, solo se enlazaba la OT que se guardaba; las otras se veían bien pero seguían sin vínculo y no se actualizaban al editar el registro.
- **Qué hace:** `ordenesVinculos.js` tiene `reenlazarOrdenesDeEquipo`, `reenlazarOrdenesDeContacto` y `reenlazarOrdenesDeDireccion`, que se llaman en el alta de `equipos.js`, `contactos.js` y `direcciones.js`. Actualizan las OT con el vínculo vacío y el mismo texto (sin distinguir mayúsculas ni espacios; equipo = Equipo + Marca + Modelo). Una OT ya vinculada no se toca.
- **Pruebas:** PostgreSQL real (`embedded-postgres`) 7/7 y MySQL en base temporal OK. Se probaron las funciones directamente; no se repitió la suite completa de 104 pruebas.
- **No cubierto:** si el contacto o la dirección ya existe y se registra con `reutilizar`, solo se enlaza la OT que se guarda. Equipos da error en ese caso. Considerarlo al importar el histórico (pasada masiva de enlace).

## Fecha: 2026-10-24 (publicado el 26-oct-2026)

### v2.191: La OT queda vinculada a su equipo, contacto y dirección del mantenedor: editar uno actualiza todas las OT que lo usan

**Alcance:** backend (columnas nuevas, enlace al guardar y sincronización al editar); la pantalla no cambió. **Publicado el 26-oct-2026** (SQL de Neon corrido, `deploy/cloud` en `eb5a1e7`, `main` en `5ae0322`).

- **Por qué:** la OT solo toma datos de sus mantenedores (Clientes, Equipos, Contactos, Direcciones) y un mismo registro puede estar en muchas OT. Antes solo el cliente se actualizaba en todas sus OT (`cliente_id`); equipo, contacto y dirección eran copias sin vínculo, así que al renombrar un equipo las demás OT quedaban con el nombre viejo y pedían "Registrar" (pasó el 23-oct-2026 con `NOTE HP 445 G9`).
- **Base de datos:** `ordenes_trabajo.equipo_id`, `contacto_id` y `direccion_id` (INT, con índices). Se agregaron a `crear_tablas.sql`. Las OT siguen guardando la copia de los textos.
- **Enlace al guardar la OT:** `routes/ordenesVinculos.js` (`resolverVinculos`) busca en el mantenedor el registro que identifica a cada dato, igual que al detectar repetidos: equipo = Equipo + Marca + Modelo, contacto = su nombre, dirección = su texto (sin distinguir mayúsculas ni espacios). Lo escrito a mano que no existe queda sin vínculo. Los ids se agregan en `utils/camposOrden.js`. **No hubo que tocar los buscadores de la pantalla.**
- **Al editar un registro del mantenedor** (`equipos.js`, `contactos.js`, `direcciones.js`): se actualizan los textos en todas las OT vinculadas: Equipo, Marca y Modelo (la **serie** es de cada OT y no se toca); nombre, fono, email y cargo del contacto; dirección, ciudad y comuna. **Al eliminarlo:** las OT conservan su copia y pierden el vínculo (`desvincularOrdenes`), y la OT lo muestra como "no está en el mantenedor".
- **Migración local (23-oct-2026):** columnas e índices agregados a `soporte_tecnico_db` y OT existentes vinculadas por coincidencia de texto (6 de equipo, 1 de contacto, 4 de dirección).
- **Pruebas:** MySQL 21/21 en una base temporal: dos OT con el mismo equipo (escrito con otras mayúsculas) y series distintas quedan vinculadas; al editar el equipo, el contacto o la dirección en el mantenedor las dos OT toman los datos nuevos y la serie no cambia; una OT de otro equipo o con datos a mano no cambia; guardar la OT mantiene los vínculos y los reenlaza si cambia el texto; eliminar un registro deja la copia sin vínculo; OT sin equipo, contacto ni dirección no da error.
- **Port a PostgreSQL (23-oct-2026):** `routes/ordenesVinculos.js` (con `$N` y `result.rows`), `ordenes.js`, `equipos.js`, `contactos.js` y `direcciones.js` de `deploy/cloud`; el `git merge main` dio conflicto en esos cuatro archivos y se resolvió tomando la versión PostgreSQL y reaplicando los cambios. Probado con `embedded-postgres` usando el SQL de Neon de abajo: 104/104 (suite completa + vinculación de OT existentes con ese SQL, OT nueva enlazada sola, editar equipo/contacto/dirección actualiza las tres OT conservando su serie, guardar la OT mantiene los vínculos, eliminar deja la copia sin vínculo). Si hubiera repetidos en un mantenedor, el enlace elige siempre el de menor id.
- **SQL para Neon (empezar con una línea en blanco al pegar):**

```sql
ALTER TABLE ordenes_trabajo ADD COLUMN IF NOT EXISTS equipo_id INTEGER;
ALTER TABLE ordenes_trabajo ADD COLUMN IF NOT EXISTS contacto_id INTEGER;
ALTER TABLE ordenes_trabajo ADD COLUMN IF NOT EXISTS direccion_id INTEGER;
CREATE INDEX IF NOT EXISTS idx_ot_equipo ON ordenes_trabajo (equipo_id);
CREATE INDEX IF NOT EXISTS idx_ot_contacto ON ordenes_trabajo (contacto_id);
CREATE INDEX IF NOT EXISTS idx_ot_direccion ON ordenes_trabajo (direccion_id);

UPDATE ordenes_trabajo o SET equipo_id = e.id FROM equipos e
 WHERE o.equipo_id IS NULL AND TRIM(COALESCE(o.equipo,'')) <> ''
   AND LOWER(TRIM(o.equipo)) = LOWER(TRIM(e.equipo))
   AND LOWER(TRIM(COALESCE(o.marca,''))) = LOWER(TRIM(COALESCE(e.marca,'')))
   AND LOWER(TRIM(COALESCE(o.modelo,''))) = LOWER(TRIM(COALESCE(e.modelo,'')));
UPDATE ordenes_trabajo o SET contacto_id = c.id FROM contactos c
 WHERE o.contacto_id IS NULL AND TRIM(COALESCE(o.contacto,'')) <> ''
   AND LOWER(TRIM(o.contacto)) = LOWER(TRIM(c.nombre));
UPDATE ordenes_trabajo o SET direccion_id = d.id FROM direcciones d
 WHERE o.direccion_id IS NULL AND TRIM(COALESCE(o.direccion,'')) <> ''
   AND LOWER(TRIM(o.direccion)) = LOWER(TRIM(d.direccion));
```


### v2.190: Ficha de cliente persona con las columnas del mismo ancho que la de empresa

**Alcance:** solo frontend (`ClienteFormulario.jsx`). La ficha de persona (datos a la izquierda, dirección al lado) tenía 820 px en total, de modo que cada columna medía unos 380 px: **Tipo** y **RUT** (200 px cada uno) no cabían, el RUT se deformaba y la tabla de direcciones salía más chica que en empresa. Ahora son 1000 px (dos columnas de unos 475 px, el mismo ancho que cada columna de la ficha de empresa).

### v2.189: Listado de Equipos paginado en el servidor; la OT ya no carga todos los equipos

**Alcance:** Equipos y Orden de Trabajo, backend y frontend; sin cambios de base de datos. **Portado a `deploy/cloud` y probado en PostgreSQL (merge local, sin push).** Cuarto paso de la prioridad de volumen (`AGENTS.md` 7a).

- **Backend:** `GET /api/equipos?pagina=&limite=&modelo=` devuelve `{ equipos, pagination }` (el modelo contiene el texto); `?q=` (sugerencias de la OT) ahora devuelve como máximo 20 (`limite`, máximo 50) y ordena primero los equipos cuyo modelo empieza con el texto, luego los que lo contienen y al final el resto; nuevo `GET /api/equipos/verificar?equipo=&marca=&modelo=` -> `{ equipo | null }`. Sin parámetros devuelve todos. Filtros en `utils/filtrosEquipos.js` (idéntico en MySQL y PostgreSQL). Las consultas pasaron a `routes/equiposConsulta.js` (61 líneas) y `routes/equipos.js` quedó en 109.
- **Frontend:** `hooks/useEquiposListado.js` (mismo patrón que Clientes y OT); `pages/Equipos.jsx` 186 → 152 líneas. **La OT ya no carga la lista completa de equipos:** `hooks/useEquipoExistente.js` + `utils/equiposApi.js` preguntan al servidor si el Equipo + Marca + Modelo escrito existe (con 300 ms de espera al escribir) para decidir entre **Editar / Cambiar equipo** y **Registrar en Equipos**. Al abrir una OT se comprueba antes de mostrarla (los campos salen ya bloqueados) y al elegir, editar o registrar un equipo se usa el resultado ya conocido, sin esperar. Se quitaron `equipoSeleccionado`, `buscarEquipoDeOrden` y la prop `equipos` (que `EquipoFormulario` ni usaba).
- **Arreglos:** las sugerencias del buscador de modelo ya no esconden equipos con el mismo modelo y distinta marca (se distinguen por Equipo + Marca + Modelo; antes solo por modelo, resto de cuando la serie estaba en el equipo); **Cambiar equipo** también vacía la caja de búsqueda; en una OT guardada cuyo equipo no está en el mantenedor aparece el aviso "Este equipo no está en el mantenedor. Si fue renombrado, búsquelo arriba por modelo; si es nuevo, use Registrar en Equipos".
- **Datos locales corregidos** (marca correcta HP): `EQ-0003` pasó de `HPDSA` a `HP`, se eliminaron `EQ-0002` (`HPA`, duplicado mal escrito) y `EQ-0004` (prueba) y la OT-2026-02803 pasó de `HPDSA` a `HP`. Pendiente de decidir: `EQ-0001` (`HPPA`).
- **Pruebas:** MySQL 33/33 con 6.044 equipos en una base temporal (filtro de modelo contra la lógica antigua del navegador, páginas intermedias, última y fuera de rango, `%`, `_` y `ñ`, límite, inyección, orden por relevancia, `verificar`). En pantalla con 150 equipos temporales. Revisión automática de nombres sin definir: limpia.

### v2.188: Listado de Clientes paginado y filtrado en el servidor; `clientes.js` dividido

**Alcance:** Clientes, backend y frontend; sin cambios de base de datos. **Portado a `deploy/cloud` y probado en PostgreSQL (merge local, sin push).** Tercer paso de la prioridad de volumen (`AGENTS.md` 7a).

- **Backend:** `GET /api/clientes?pagina=&limite=&nombre=&rut=` devuelve `{ clientes, pagination }` con una sola página (máximo 100). `nombre`: la razón social empieza con el texto o alguna palabra empieza con él; `rut`: solo los dígitos desde el comienzo (se ignoran puntos, guion y DV). Sin parámetros devuelve todos (Cotizaciones) y `?q=` sigue siendo el buscador de la OT. `enriquecerClientes` solo se arma para los clientes de la página. Filtros en `utils/busquedaClientes.js` (`filtrosListadoClientes`, idéntico en MySQL y PostgreSQL).
- **Código escalable:** `routes/clientes.js` 408 → **311** líneas. Las consultas (listado, buscador, `GET /verificar`, `buscarDuplicadoRut` y `enriquecerClientes`) están ahora en `routes/clientesConsulta.js` (125 líneas), que `clientes.js` monta con `router.use("/", consultaRouter)` antes de sus rutas `/:id`. En PostgreSQL ambos archivos difieren de MySQL (sintaxis), igual que el resto de `routes/*.js`.
- **Frontend:** `hooks/useClientesListado.js` (63 líneas; mismo patrón que el de la OT: textos con 300 ms de espera, página persistente, una respuesta vieja nunca pisa a una nueva). `pages/Clientes.jsx` 184 → **149** líneas. `ClienteFormulario` ya no recibe la lista completa de clientes: el RUT repetido lo rechaza el servidor al guardar (`El cliente ya existe (CL-XXXX)` al crear y `El RUT ya existe (CL-XXXX)` al editar).
- **Pruebas:** MySQL 45/45 con 13.539 clientes en una base temporal (14 combinaciones de filtros contra la lógica antigua del navegador, páginas intermedias, última y fuera de rango, `%` y `_`, `ñ`, límite, inyección; cada consulta de 12 a 42 ms). En pantalla con 150 clientes temporales (38 páginas), ya borrados: paginación, filtros de nombre y RUT, limpiar, volver a la página 1 al cambiar un filtro, crear, editar, ver, eliminar y RUT repetido. Revisión automática de nombres sin definir: limpia.
- **Port a PostgreSQL (23-oct-2026):** `clientes.js` y `equipos.js` de `deploy/cloud` se dividieron igual (extracción de las consultas a `clientesConsulta.js` y `equiposConsulta.js` con `$N` / `numerarMarcadores` y `result.rows`); `git merge main` dio conflicto en ambos archivos y se resolvió tomando la versión PostgreSQL y reaplicando la división. Probado con `embedded-postgres`: 89/89 (suite completa + 400 clientes y 300 equipos sembrados, filtros contra la lógica antigua, relevancia de las sugerencias y `verificar`).
- **Pendiente:** `buscarDuplicadoRut` sigue leyendo todos los clientes en cada alta o edición (funciona bien con miles; se puede pasar a una columna de RUT normalizado con índice si crece). Equipos y Cotizaciones siguen cargando todo.

## Fecha: 2026-10-23 (solo local)

### v2.187: Fechas de creación, pantalla de Inicio más compacta, menú más chico y encabezado fijo

**Alcance:** solo frontend, sin cambios de backend ni de base de datos.

- **Fecha de creación:** en la **OT**, un campo bloqueado **Creada** (fecha y hora, p. ej. `23-10-2026 14:35`) en la misma fila que N° Orden y Fecha (`OrdenFormDatos.jsx`; la grilla de `.of-head-row` pasó de 2 a 3 columnas y la fila puede bajar de línea si no cabe). En el **cliente**, `Creado el 22-10-2026` en letra chica a la derecha del título de la sección "Empresa o Persona" (`ClienteFormulario.jsx`). Ambas salen de `fecha_creacion`, que la base ya guardaba; se muestran en hora de Chile con `utils/fechas.js` (`fechaCL`, `fechaHoraCL`). En registros nuevos aparecen al guardar.
- **Pantalla de Inicio** (`Home.jsx`): tarjetas compactas (círculo de 46 px, título de 1 rem, sin la flecha, línea de color del módulo arriba), 4 por fila en pantalla normal y 2 en celular. Los colores de cada módulo son un dato de la lista. Se eliminaron 15 reglas antiguas de `index.css` que forzaban tamaños grandes en cada ancho.
- **Menú superior más chico:** botones de `.logout-btn` con menos relleno, letra de 0,70 rem e iconos de 14 px, en todas las pantallas.
- **Encabezado fijo:** el nombre de la pantalla arriba y el menú en una fila debajo en todos los mantenedores (`.header > .header-left { flex-basis: 100% }`); antes los botones solo bajaban si no cabían y la OT se veía distinta de las demás. Inicio conserva su encabezado en una línea.

### v2.186: Adjuntos de la OT: hasta 10 imágenes y 10 PDF, guardados aparte y con miniaturas

**Alcance:** Orden de Trabajo. Backend (tabla y rutas nuevas) y frontend. **Solo local, sin publicar.** Antes de publicar hay que crear la tabla en Neon y portar el backend a PostgreSQL (ver al final).

- **Por qué:** antes eran 2 archivos de 5 MB guardados como texto base64 dentro de la propia OT (columna `ordenes_trabajo.adjunto`), y cada vez que se guardaba la OT se reenviaban. Con 10 + 10 archivos habría superado el límite de 20 MB de la petición, hecho lentísimo cada guardado y llenado rápido el espacio de Neon. El cliente pidió hasta 10 + 10 aunque lo habitual serán pocos: el diseño es liviano con pocos archivos y aguanta el máximo.
- **Tabla nueva `orden_adjuntos`** (una fila por archivo: `nombre`, `tipo`, `tamano`, `miniatura` data URL chica, `archivo` LONGBLOB/BYTEA, `ON DELETE CASCADE` desde la OT). Rutas `/api/adjuntos` (`backend/routes/adjuntos.js`): listar `?orden_id=` (sin el archivo), subir de a uno, bajar `/:id/archivo`, borrar y `POST /migrado`. Límites en `backend/utils/limitesAdjuntos.js` y los mismos en `frontend/src/utils/adjuntos.js`: 10 imágenes, 10 PDF, imagen hasta 5 MB, PDF hasta 10 MB, 60 MB en total por OT. El servidor valida que los primeros bytes correspondan al tipo declarado y no acepta SVG.
- **La OT ya no guarda ni envía adjuntos:** se quitó `adjunto` de `utils/camposOrden.js` (guardar la OT no toca la columna antigua) y `armarPayloadOrden` ya no manda `adjuntosAntiguos`. Se eliminó el control de peso de adjuntos de `validarOrden`.
- **Frontend:** `hooks/useAdjuntosOrden.js` (OT guardada: cada archivo se sube al elegirlo; OT nueva: quedan en memoria y se suben al guardar, con aviso si alguno falla; migra los antiguos), `components/ordenes/OrdenAdjuntos.jsx` (113 líneas: apartado plegado con resumen "2 imágenes · 1 PDF", filtros Todos / Imágenes n/10 / PDF n/10, cuadrícula de miniaturas de altura fija con scroll, agregar varios o arrastrar, X roja para eliminar), `components/ordenes/AdjuntoVisor.jsx` (visor con flechas y teclado, Imprimir en imágenes y Descargar) y `utils/adjuntos.js` (validación previa, reducción de imágenes de más de 1,5 MB o 1600 px a JPEG, miniaturas, GIF sin tocar).
- **Migración de los adjuntos antiguos:** al abrir la OT en **Editar** se pasan a la tabla nueva (sin duplicar por nombre y tipo) y se vacía la columna `adjunto` con `POST /api/adjuntos/migrado`; en **Ver** se muestran desde la propia OT. Probado con la `OT-2026-02800` (un PDF de 929 KB y un PNG).
- **Pruebas:** MySQL 29/29 con base temporal (subir y bajar con los mismos bytes, rechazos por tipo falso, SVG, tamaño, cantidad y total, 20 adjuntos en una orden, miniatura demasiado grande, cascada al borrar la OT, guardar la OT no borra el adjunto antiguo). En pantalla: migración, visor, varios archivos a la vez, OT nueva con archivos, límites y eliminar, con una imagen de 12 MB (se reduce sola), un PDF de 8 MB (se acepta), uno de 12 MB y un `.txt` (se rechazan).
- **Port a PostgreSQL (23-oct-2026):** `routes/adjuntos.js` traducido a mano (`$N`, `result.rows`, `RETURNING id`, `BYTEA` entra y sale como `Buffer`); probado con `embedded-postgres` usando el SQL de Neon de abajo: 62/62 (suite completa + subir/bajar con los mismos bytes, rechazos, 10 imágenes, adjunto antiguo intacto al guardar la OT, `migrado` y cascada al borrar la OT).
- **Para publicar (pendiente):** (1) el dueño corre en Neon el SQL de abajo; (2) portar `routes/adjuntos.js` a PostgreSQL (`$N`, `result.rows`, `RETURNING id`, `BYTEA` llega como `Buffer`) y registrarla en `server.js`; `ordenes.js` ya no escribe `adjunto`; (3) probar con `embedded-postgres` incluyendo la FK con `ON DELETE CASCADE`; (4) orden: Neon → `deploy/cloud` → `main`. El límite de 20 MB de `express.json` alcanza (un PDF de 10 MB en base64 pesa unos 13,4 MB). Ojo con el espacio de Neon (plan gratis, 0,5 GB): cada OT con adjuntos puede ocupar varios MB; si se acerca al límite, mover los archivos a un almacenamiento de archivos externo (Fase 4 del plan).

SQL para Neon (empezar con una línea en blanco al pegar):

```sql
CREATE TABLE IF NOT EXISTS orden_adjuntos (
  id SERIAL PRIMARY KEY,
  orden_id INTEGER NOT NULL REFERENCES ordenes_trabajo(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  tipo VARCHAR(100) NOT NULL,
  tamano INTEGER NOT NULL,
  miniatura TEXT,
  archivo BYTEA NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_oa_orden ON orden_adjuntos (orden_id);
```


### v2.185: Botones "Guardar" y "Guardar y salir" en todo el sistema; ficha de cliente persona con la dirección al lado

**Alcance:** solo frontend, sin cambios de backend ni de base de datos. **Solo local, sin publicar.**

- **Nombres de los botones al pie de los formularios**, iguales en todas las pantallas (antes cambiaban según el caso: Guardar / Guardar Orden / Guardar Cambios / Cerrar / Guardar Cliente / Guardar Contacto / Guardar Dirección / Guardar Equipo):
  - **Guardar**: guarda y se queda en el formulario (al crear en Clientes y la OT, y al editar en todas).
  - **Guardar y salir**: guarda y vuelve al listado.
  - **Cancelar** sale sin guardar; en modo Ver el botón se llama **Cerrar**.
  - Archivos: `OrdenFormBotones.jsx` (OT), `ClienteFormulario.jsx`, `ContactoFormulario.jsx`, `DireccionFormulario.jsx`, `EquipoFormulario.jsx`. En Contactos, Direcciones y Equipos al crear uno nuevo solo hay "Guardar y salir"; al registrar un cliente desde la OT también. Cotizaciones no se tocó.
- **Ficha de cliente persona:** la dirección ahora va **al lado** de los datos (dos columnas, ancho de 820 px) en vez de debajo. La de empresa sigue con tres columnas (cliente, contactos, direcciones) y el celular las apila. Cambio en `ClienteFormulario.jsx` reutilizando `cf-wrap-ancho` y `cf-grid-3` (sin clases nuevas).
- **Pruebas en pantalla:** botones en las cinco pantallas (guardar y quedarse, guardar y salir, cancelar), ficha de persona y de empresa, registrar un cliente desde la OT. Revisión automática de nombres sin definir: limpia.

## Fecha: 2026-10-22 (continuación, solo local)

### v2.184: `OrdenTrabajo.jsx` 434 → 377 líneas (paso D): hook del guardado de la OT. Meta de ~400 líneas cumplida

**Alcance:** Orden de Trabajo, solo frontend. Traslado de código sin cambiar comportamiento. **Solo local.**

- **`hooks/useGuardarOrden.js`** (nuevo, 79 líneas): guardar la orden (crear o actualizar, con la verificación del cliente y las validaciones), generar su PDF e ir a crear una cotización desde ella. La página le indica qué hacer al terminar (`alTerminar`: cerrar el formulario, volver al listado y saltar a la página 1 si la OT es nueva).
- **Tamaños de la OT:** `OrdenTrabajo.jsx` 1.243 (inicio de la reducción) → 633 → **377**; el siguiente archivo más grande es `OrdenFormEquipo.jsx` con 326, luego `ordenServicioDoc.js` (el PDF) con 292 y `OrdenFormCliente.jsx` con 275. Ninguno pasa de 400.
- **Pruebas en pantalla:** guardar una OT nueva, Guardar Cambios, guardar y salir (misma página del listado), validaciones, PDF, cotización y doble clic.

### v2.183: `OrdenTrabajo.jsx` 489 → 434 líneas (paso C): hook del arranque desde otras pantallas y menú en su encabezado

**Alcance:** Orden de Trabajo, solo frontend. Traslado de código sin cambiar comportamiento. **Solo local.**

- **`hooks/useOrdenDesdeNavegacion.js`** (nuevo, 38 líneas): lo que la OT abre al llegar desde otra pantalla: una orden a editar, volver a una OT (Ver o Editar) desde una cotización asociada, o una OT nueva con los datos de un cliente (botón "OT" de Clientes). Se llama después de definir `editarOrden`, `verOrden` y `abrirNuevaOrden`.
- **`HeaderOrdenTrabajo.jsx`:** arma su propio menú de 9 botones con `useNavigate` (como `HeaderCliente`); la página ya no le pasa `navItems`.
- **Pruebas en pantalla:** menú, botón OT de Clientes y Cancelar, volver a la OT desde una cotización asociada (Ver y Editar), botón de cotización del listado, F5 en el listado. Revisión automática de nombres sin definir: limpia.

### v2.182: `OrdenTrabajo.jsx` 560 → 489 líneas (paso B): hooks de equipos y de clic fuera

**Alcance:** Orden de Trabajo, solo frontend. Traslado de código sin cambiar comportamiento, salvo lo indicado. **Solo local.**

- **`hooks/useEquiposOT.js`** (nuevo, 82 líneas): lista de equipos del mantenedor, buscador por modelo con sus sugerencias, elegir un equipo (copia equipo/marca/modelo y borra la serie) y registrar el equipo de la OT en el mantenedor. **`hooks/useClicFuera.js`** (nuevo): cierra un desplegable al hacer clic fuera; lo usan el de modelo y el de clientes.
- **Mejora:** el botón **Cambiar equipo** ahora también vacía la caja "Buscar por Modelo" y cierra su lista (antes el modelo anterior quedaba escrito ahí).
- **Pruebas en pantalla:** buscar por modelo, clic fuera de los dos desplegables, botones Editar / Cambiar equipo / Registrar según el equipo, editar un equipo desde la OT, nueva OT con buscadores limpios. Revisión automática de nombres sin definir: limpia.

### v2.181: `OrdenTrabajo.jsx` 633 → 560 líneas (paso A) y arreglo del cierre del formulario

**Alcance:** Orden de Trabajo, solo frontend. Traslado de código sin cambiar comportamiento, salvo lo indicado. **Solo local.**

- **Arreglo (error desde v2.173, ya publicado en la web):** `cerrarFormulario` llamaba a `setMostrarCotizacionesAsociadas`, que ya no existe en la página (se movió a `OrdenCotizaciones.jsx`). Al cerrar la OT con la X o Cancelar fallaba en esa línea y no se ejecutaba lo que seguía: no refrescaba el listado, no volvía a Clientes cuando la OT se abrió desde ahí y no restablecía el modo de solo lectura. Se quitó la línea (el contador se reinicia solo porque `OrdenCotizaciones` lleva `key={ordenIdActual}`).
- **`utils/ordenFormato.js`:** ahora tiene `tecnicoDeSesion`, `datosDelTipo` y `datosAlElegirCliente(cliente, { editando, mismoCliente })` (qué campos cambian al elegir un cliente: en una OT guardada el equipo no se toca; en una nueva se limpian equipo y avería). `seleccionarCliente` quedó en 12 líneas.
- **`hooks/useCotizacionesDeOrden.js`** (nuevo): cotizaciones asociadas a la orden abierta. **`components/ordenes/OrdenFormObservaciones.jsx`** (nuevo).
- **Texto de ayuda de "Cambiar equipo":** ahora aclara que al elegir otro equipo del buscador la serie se borra (es el comportamiento de siempre) y que si se escribe el equipo a mano se conserva.
- **Revisión automática:** se pasó una revisión de nombres sin definir (`no-undef` y `react/jsx-no-undef`) por todo `frontend/src`: limpia. Detecta errores como el `toUpper is not defined` que apareció y se corrigió durante este paso, que el build de Vite no ve. Se usa después de cada paso.
- **Pruebas en pantalla:** cambiar cliente en una OT guardada (el equipo no se toca), cambiar equipo por modelo, Observaciones guardada, cotización creada desde la OT.

### v2.180: Crear o editar una cotización ya no falla si el cliente de la OT fue borrado y vuelto a registrar

**Alcance:** backend de Cotizaciones (`routes/cotizaciones.js`), solo el vínculo al cliente. El módulo Cotizaciones sigue **sin adaptarse** a los cambios de Clientes, Contactos, Direcciones y Equipos. **Solo local: falta portarlo a `deploy/cloud`** (mismo cambio con `$N`).

- **Causa:** una OT cuyo cliente se borró y se registró de nuevo conserva el id viejo (`cliente_id`). Al crear una cotización desde esa OT, el id viejo se copiaba y MySQL/PostgreSQL rechazaban el guardado por la clave foránea (`cotizaciones_ibfk_1`): "Error del servidor".
- **Arreglo:** `clienteIdExistente(db, clienteId)`: si el cliente no existe, la cotización se guarda sin vínculo (`cliente_id` NULL) tanto en `POST` como en `PUT`; los datos del cliente (razón social, RUT, etc.) quedan igual en la cotización.
- **Pruebas:** MySQL 8/8 (cliente existente, inexistente, sin cliente; crear y editar).
- **Port a `deploy/cloud` (22-oct-2026):** el merge automático metió en la versión PostgreSQL la sintaxis MySQL del arreglo (`const [rows]`, `?`) y una variable `connection` inexistente (en PostgreSQL es `client`); se tradujo a mano (`clienteIdExistente` con `$1` y `result.rows`). Probado en PostgreSQL 46/46, ahora incluyendo cotizaciones con cliente existente, inexistente y edición, con la clave foránea del esquema real.
- **Dato local corregido:** la `OT-2026-02802` apuntaba al cliente id 8 (ya inexistente); se apuntó al id 10 (`GABYY`, `CL-0002`).

### v2.179: `ordenes.js` arma el INSERT y el UPDATE desde una sola lista de campos

**Alcance:** backend de Órdenes de Trabajo; traslado de código sin cambiar comportamiento ni base de datos. **Solo local, sin publicar** (la web sigue en v2.178).

- **Nuevo `backend/utils/camposOrden.js` (83 líneas):** lista `CAMPOS` con `[columna, dato del formulario, conversión]` y las funciones `armarInsertOrden` / `armarUpdateOrden`. Agregar o quitar una columna es editar una línea de esa lista; ya no hay que contar 50 marcadores ni renumerar `$N` a mano. Idéntico en `main` (MySQL) y `deploy/cloud` (PostgreSQL): el SQL usa `?` y `numerarMarcadores` lo vuelve `$1, $2…` solo en PostgreSQL. `toDateMySQL` se movió ahí.
- **`routes/ordenes.js`:** 215 → 132 líneas. Desaparecieron la desestructuración de 50 variables y las dos líneas largas de SQL y parámetros del `POST` y el `PUT`.
- **Pruebas:** el SQL y los parámetros generados son **idénticos** a los del código anterior (comparados con la versión de git, con un cuerpo completo, uno mínimo y uno con valores raros: vacíos, `0`, `null`, tipo inválido, fecha inválida). Ruta real en MySQL 9/9 (crear, leer, editar, listar, borrar, número siguiente, vacíos en NULL, adjuntos y contactos extra como JSON). PostgreSQL: 40/40 con el backend ya portado en `deploy/cloud` (merge local `Merge main -> deploy/cloud: v2.179`, **sin push**; en `deploy/cloud` el `INSERT` usa `numerarMarcadores(sql + " RETURNING id")`).

### v2.178: Buscador de cliente de la OT en el servidor (la OT ya no carga todos los clientes)

**Alcance:** Orden de Trabajo, backend y frontend; sin cambios de base de datos. **Solo local, sin publicar: `main` v2.178 y `deploy/cloud` (merge ya hecho y probado) esperan la orden de push; orden: `deploy/cloud` (Render) primero y `main` (Vercel) después.** Segundo paso de la prioridad de volumen (`AGENTS.md` 7a).

- **Backend:** `GET /api/clientes?q=texto` (2+ caracteres) busca por razón social, código o dígitos del RUT (si el texto parte con un número) y devuelve hasta `limite` (10 por defecto, máximo 50) ya con su contacto y dirección de la OT; sin `q` devuelve todos (el listado de Clientes no cambia). Nuevo `GET /api/clientes/verificar?rut=&razon_social=` -> `{ porRut, porNombre }`. Archivos nuevos: `backend/utils/busquedaClientes.js` (idéntico en MySQL y PostgreSQL, usa `?` y `numerarMarcadores`) y `backend/utils/validaciones.js` (RUT y email, sacados de `clientes.js`).
- **Frontend:** la OT ya no pide `/api/clientes` completo. Buscador con `useBusquedaApi` (muestra "Buscando…" mientras responde y la etiqueta EMPRESA/PERSONA en cada resultado). Duplicados al registrar un cliente, validación al guardar la OT, ubicar el cliente de una OT guardada (por id o por nombre) y refrescar el cliente tras editar un contacto/dirección usan consultas puntuales (`utils/clientesApi.js`: `verificarCliente`, `clientePorId`, `clienteDeOrden`). `validarOrden` recibe `verificacion` en vez de la lista de clientes.
- **Pruebas:** MySQL 23/23 con 13.539 clientes en una base temporal (cada búsqueda 4-96 ms, igual resultado que la lógica antigua; `%`, `_`, `ñ`, límite, inyección y `/verificar`). En pantalla con 150 clientes temporales (ya borrados). PostgreSQL: 40/40 (búsqueda, verificar y las pruebas anteriores) con el backend ya portado en `deploy/cloud` (merge local `Merge main -> deploy/cloud: v2.178`, **sin push**).
- **Pendiente:** `GET /api/clientes` sin `q` y `buscarDuplicadoRut` siguen leyendo todos los clientes (Clientes y Cotizaciones); se resuelven en el paso de Clientes.


### v2.177: Registrar un cliente desde la OT ahora lleva también la dirección

**Alcance:** Orden de Trabajo, solo frontend (`components/ordenes/useClienteOT.jsx`, `guardarNuevoClienteDesdeOT`). Probado en pantalla.

- Al "Registrar en Clientes" desde la OT, la OT tomaba el contacto marcado "En la OT" pero no la dirección. Ahora también toma dirección, ciudad y comuna de la dirección marcada (si no hay ninguna, no toca lo que ya está en la OT), igual que "Editar completo".
- Los checks "En la OT" ahora se desmarcan tras registrar (son de un solo uso); antes quedaban puestos.

### v2.176: Listado de OT paginado y filtrado en el servidor

**Alcance:** Orden de Trabajo (listado). Backend y frontend; sin cambios de base de datos. **Solo local: falta portar `routes/ordenes.js` a `deploy/cloud`.** Primer paso de la prioridad de volumen (`AGENTS.md` 7a).

- **Backend:** `GET /api/ordenes` recibe `pagina`, `limite` (máximo 100) y los filtros `numero`, `cliente`, `serie`, `estado` (cerrada/pendiente), `garantia` (si/no), `desde` y `hasta`, y devuelve solo esa página con `pagination.totalItems`/`totalPages`. Siguen funcionando `page`/`limit`. La lógica está en `backend/utils/filtrosOrdenes.js` (50 líneas), **idéntico en MySQL y PostgreSQL**: usa `?` y `numerarMarcadores` los vuelve `$1, $2…` solo en `deploy/cloud`. Garantía con `IS TRUE`/`IS NOT TRUE` (portable). Los `%` y `_` se buscan literales.
- **Frontend:** `hooks/useOrdenesListado.js` pide al servidor la página de 4 OT en vez de 10.000; los textos se envían 300 ms después de dejar de escribir (`hooks/useValorRetrasado.js`, reutilizable); una respuesta vieja nunca pisa a una nueva; el listado no parpadea al cambiar de página. `OrdenTrabajo.jsx` ya no pide las órdenes al montar (lo hace el hook).
- **Pruebas:** MySQL 21/21 y PostgreSQL 15/15 con 15.000 OT en bases temporales, comparando contra la lógica antigua del frontend (una página sin filtros ~5 ms). En pantalla se probó con 120 OT temporales (paginación, 7 filtros, combinados, limpiar, sin resultados, ver, editar, PDF, guardar y crear), que ya se borraron.
- **Índices:** no se agregaron; las búsquedas "contiene" no los usan y con 15.000 filas responden en milisegundos.
- **Para portar a `deploy/cloud`:** copiar `backend/utils/filtrosOrdenes.js` tal cual y en `ordenes.js` envolver los dos SQL del listado con `numerarMarcadores(...)`, usar `result.rows` y `RETURNING` ya existente; probar con `embedded-postgres`.

## Fecha: 2026-10-22 (publicación)

### Publicación de v2.168 a v2.175 y limpieza de Neon

**Alcance:** solo la web (`deploy/cloud`, PostgreSQL) y Neon; `main` (MySQL local) no cambió.

- **Publicado el 22-oct-2026:** Neon con `clientes.tipo` y `ordenes_trabajo.cliente_tipo`; eliminadas de `ordenes_trabajo` las 7 columnas heredadas (estaban vacías); `deploy/cloud` con el backend portado a PostgreSQL; `main` en Vercel (Production). Probado antes con 23 casos sobre PostgreSQL real.
- **Fix en la web:** `GET /api/auth/perfil` seguía con sintaxis MySQL (`?` y `[rows]`) y fallaba en PostgreSQL; ya usa `$1` y `result.rows`.
- **`equipos` en Neon:** `equipos.js` de `deploy/cloud` quedó igual que el de `main` (solo equipo, marca, modelo, serie; sin la ruta `reasignar`). Se eliminaron de la tabla `cliente_id`, `contador_pag`, `nivel_tintas`, `insumo1` a `insumo12`, `averia` y `tipo` (4 filas, todas vacías). Se conservan `actividad` y `observaciones`, que también existen en la base local.
- **Cotizaciones NO está adaptada** a lo nuevo de Clientes, Contactos, Direcciones y Equipos; todavía no se empieza.
- **`cotizaciones` conserva** `contacto_id`, `direccion_id` y similares porque aún se usan hasta adaptar el módulo.
- **Windows:** el `git push` falla desde el shell Bash de Claude Code; usar PowerShell.

## Fecha: 2026-10-16

### v2.175: Mantenedor de Equipos: sin duplicados al editar, eliminar solo admin y formulario que se limpia al ser rechazado

**Alcance:** Equipos (y el formulario de edición de equipo dentro de la OT). Backend y frontend, sin cambios de base de datos. Probado en pantalla.

- **Editar ya no deja crear duplicados** (`backend/routes/equipos.js`, `PUT /:id`): igual que al crear, rechaza con 400 si existe otro equipo con el mismo Equipo + Marca + Modelo (sin distinguir mayúsculas ni espacios, y sin compararse consigo mismo). Mensaje: "Ya existe otro equipo … con el código EQ-XXXX."
- **Eliminar solo para el admin:** `DELETE /api/equipos/:id` exige `adminOnly` y el botón "Eliminar" del menú `...` (`EquipoAcciones.jsx`) solo aparece con `rol === 'admin'`, igual que en Clientes (v2.05).
- **El formulario se limpia cuando el servidor rechaza los datos:** `guardarEquipo` (`Equipos.jsx`) y el guardado de la edición dentro de la OT (`OrdenFormEquipo.jsx`) devuelven `"rechazado"` ante un 400; `EquipoFormulario.jsx` entonces vuelve a los datos guardados (si edita) o queda en blanco (si crea). Ante otros errores (conexión) conserva lo escrito.
- **Recordatorio:** la serie ya no está en el mantenedor de Equipos (v2.08); vive solo en la OT, por eso no se corrige desde Equipos.
- **No se hizo:** límite en `GET /api/equipos` (devuelve todos los equipos; sin impacto hoy).

### v2.174: `OrdenTrabajo.jsx` a 658 líneas (nueva OT desde Clientes y selección de cliente unificadas)

**Alcance:** Orden de Trabajo, solo frontend. Traslado de código sin cambios de comportamiento. Probado en pantalla (nueva OT desde el listado y desde Clientes con empresa y persona, elegir y cambiar de cliente).

- **`abrirNuevaOrden(clienteInicial = null)`:** una sola función abre la OT nueva, en blanco o con los datos de un cliente que viene desde Clientes (botón "OT"). Se eliminó el bloque duplicado de ~35 líneas del efecto `init`. Los campos que se llevan del cliente están en `ordenParaCliente(cliente)` (`utils/ordenFormato.js`): sus datos propios y solo el contacto y la dirección marcados "En la OT". Ojo: `onNueva` pasa `() => abrirNuevaOrden()` para no recibir el evento del clic como cliente.
- **`seleccionarCliente`:** las 3 ramas casi idénticas son una sola. Al elegir un cliente se llevan sus datos propios (una persona trae además su dirección, ver `datosDelTipo`). En una OT guardada se conserva el equipo; si es el mismo cliente se conservan sus contactos y direcciones adicionales y si es otro se limpian. En una OT nueva además se limpian equipo y avería.
- **Tamaños de la OT:** `OrdenTrabajo.jsx` 1.243 → **658**, `OrdenFormCliente.jsx` 1.193 → **280**.
- **Pendiente:** para bajar `OrdenTrabajo.jsx` hacia ~450 habría que mover el estado del formulario (más de 40 `useState`) a un hook propio; es lo más delicado. También quedan por revisar `OrdenFormEquipo.jsx` (320) y `ordenServicioDoc.js` (292).

### v2.173: `OrdenTrabajo.jsx` más chico (cabecera, cotizaciones asociadas y botones) y fix del aviso al volver desde una cotización

**Alcance:** Orden de Trabajo, solo frontend. Traslado de código sin cambios de comportamiento, salvo lo indicado. Probado en pantalla.

- **`OrdenTrabajo.jsx` 802 → 730 líneas.** Componentes nuevos en `components/ordenes/`: `OrdenFormCabecera.jsx` (título según el modo, técnico, contador de cotizaciones y cerrar), `OrdenCotizaciones.jsx` (contador y chips de cotizaciones asociadas; se monta con `key={ordenIdActual}`, así vuelve a empezar colapsado al cambiar de orden) y `OrdenFormBotones.jsx` (Cancelar, Guardar Cambios, Guardar Orden, PDF y Cotización).
- **Fix: "Cliente desactivado" al volver a la OT desde una cotización** (`cargarOrden`): al volver, la lista local de clientes aún está vacía y el respaldo (lista fresca) buscaba solo por id; si el cliente se había borrado y registrado de nuevo con otro id, la OT salía como desactivada. Ahora el respaldo busca igual que la lista local: por id o por nombre.
- **Pendiente:** `OrdenTrabajo.jsx` sigue en 730 líneas. Siguientes candidatos: el `init` que recibe cliente/orden desde Clientes o Cotizaciones (hook `useOrdenDesdeNavegacion`, ~75 líneas) y unificar las 3 ramas de `seleccionarCliente` (~110). Ver `AGENTS.md` sección 7b.

### v2.171: Persona con una sola dirección y `OrdenFormCliente` dividido en componentes

**Alcance:** Clientes y Orden de Trabajo, solo frontend. Probado en pantalla.

- **Una persona solo puede tener 1 dirección** (`VinculosCliente.jsx` nuevo prop `maximo`, `ClienteFormulario.jsx` lo pasa como 1 cuando es persona). Con una dirección vinculada se ocultan el buscador y "Nuevo" y se muestra "Solo se permite 1 dirección. Quita la actual para elegir otra." Una empresa no tiene límite. Si un cliente cambia de Empresa a Persona con varias direcciones, se conservan todas hasta que se quiten.
- **`OrdenFormCliente.jsx` 739 → 473 líneas** (traslado de código, sin cambios de comportamiento). Componentes nuevos en `components/ordenes/`: `OrdenDatosCliente.jsx` (cliente, RUT con su validación, fono, email y Tipo), `OrdenDatosContacto.jsx`, `OrdenDatosDireccion.jsx` (los campos se generan desde una lista en vez de repetir cada input) y `OrdenInfoInterna.jsx`.
- **`OrdenFormCliente.jsx` 473 → 280 líneas:** el buscador de cliente (caja de búsqueda, lista de resultados, tarjeta del cliente asignado y botones Ver / Editar / Registrar) pasó a `OrdenBuscadorCliente.jsx` (219 líneas). Con esto `OrdenFormCliente` queda bajo la meta (de 739 a 280 en total).
- **Fix: el aviso "Cliente desactivado" no se quitaba al registrar de nuevo al cliente** (`OrdenTrabajo.jsx`): la marca `clienteInactivo` solo se apagaba al elegir un cliente con el buscador. Ahora un efecto la apaga siempre que hay un cliente seleccionado (cubre "+ Registrar en Clientes"). Probado.
- **Pendiente:** `OrdenTrabajo.jsx` (802 líneas). Ver `AGENTS.md` sección 7b.

## Fecha: 2026-10-15

### v2.170: Foco tenue en botones al navegar con Tab

**Archivo:** `frontend/src/styles/index.css` (solo estilos; sin cambios de backend ni de base de datos).

- Regla global para `button`, `select`, `a`, `summary` y `[role="button"]` en `:focus-visible`: sin el contorno grueso del navegador, con un halo azul de 2px (`rgba(12,74,140,.15)`), el mismo de los campos de texto. Los botones que ya tenían su propio foco tenue no cambian.
- **Confirmado por el dueño en pantalla.**

### v2.169: OT en archivos más chicos (listado y formulario vacío fuera de la página)

**Alcance:** Orden de Trabajo, solo frontend. Traslado de código sin cambios de comportamiento; sin cambios de backend ni de base de datos. Probado en pantalla (listado, filtros, paginación, nueva OT, desde Clientes y guardado).

- **`hooks/useOrdenesListado.js` (nuevo, 59 líneas):** carga de las órdenes, los 7 filtros (N° de orden, cliente, serie, estado, garantía, desde, hasta), el filtrado y la paginación de 4 por página con la página persistente entre recargas.
- **`utils/ordenFormato.js`:** se agregan `ordenVacia(tecnico)` e `insumosVacios()`. El formulario vacío estaba escrito 3 veces dentro de la página y los 12 insumos en blanco 4 veces.
- **`pages/OrdenTrabajo.jsx`:** 958 → **802** líneas (en esta sesión: 1.243 → 802). Ningún archivo de la OT pasa ya de 802 líneas; el segundo es `OrdenFormCliente.jsx` con 739.
- **Regla de tamaño** (en `AGENTS.md`): un archivo de pantalla no debería pasar de unas 400 líneas; si crece se extrae a un componente, un hook o una utilidad.
- **Pendiente:** `OrdenTrabajo.jsx` (802) y `OrdenFormCliente.jsx` (739) siguen sobre la meta de 400. Candidatos: la sección de cotizaciones asociadas del encabezado de la OT, y dividir "Datos del cliente / contacto / dirección" de `OrdenFormCliente` en componentes propios.

### v2.168: Empresa / Persona, limpieza de código, columnas sin uso y OT en archivos más chicos

**Alcance:** Clientes, Contactos, Direcciones y Orden de Trabajo. Cambia el esquema de la base (ver "Migración"). Todo **solo en local**: no se ha publicado ni se ha migrado Neon.

- **Cliente Empresa o Persona**
  - `clientes.tipo` (`EMPRESA` | `PERSONA`, por defecto `EMPRESA`) y `ordenes_trabajo.cliente_tipo` (copia del tipo al guardar la OT).
  - Ficha del cliente: selector Tipo. **Persona:** etiqueta "Nombre", una sola columna, sin tabla de Contactos y con su **dirección en la tabla de Direcciones** (mantenedor, vinculada y marcada "En la OT"; si no hay marca se usa la primera). **Empresa:** sin cambios; su dirección propia queda en la ficha y no viaja a la OT.
  - Una persona **no tiene contacto**: en la OT los campos de contacto quedan vacíos y deshabilitados, y no aparece el buscador de contacto. Su dirección sí viaja a la OT.
  - OT: selector Tipo junto al título "Datos del cliente" (bloqueado si hay cliente seleccionado; sin cliente se elige ahí).
  - PDF de la OT: **Empresa** → Dirección y Ciudad - Comuna dentro de la sección Contacto; **Persona** → dirección en Datos de Cliente y sin sección Contacto (el check "Contacto" del modal se oculta).
  - `backend/routes/clientes.js`: POST/PUT aceptan `tipo` (el PUT lo conserva si no se envía) y el cascade a las OT actualiza `cliente_tipo`. `enriquecerClientes` entrega, para una persona, la dirección vinculada como `ot_*` y deja el contacto vacío.
  - Listado y filtro de clientes: "Razón social / Nombre".
- **Campos bloqueados cuando vienen del buscador (OT)**
  - Cliente, RUT, fono y email: bloqueados mientras coincidan con la ficha del cliente seleccionado. Se cambian con "Editar" / "Editar completo".
  - Contacto y dirección: bloqueados si están en el catálogo o vinculados al cliente. Libres si el texto no existe en ninguna parte (para poder corregirlo).
  - Equipo, Marca y Modelo: bloqueados si coinciden con un equipo del mantenedor. Serie, nivel de tinta, contador e insumos siguen libres. Botón **"Cambiar equipo"** (azul) para vaciarlos; **"+ Registrar en Equipos"** ya no aparece si el equipo existe.
  - Tras editar una dirección o contacto desde el buscador se recarga el cliente seleccionado (antes salía un aviso falso "no está vinculada").
  - Texto de los buscadores de la ficha del cliente en verde (la regla `.cf-vinc input` lo pisaba).
- **Limpieza**
  - Eliminado `POST /api/auth/setup-admin` (nada lo llamaba y, sin `SETUP_ADMIN_KEY` definida, permitía resetear al admin sin clave). El primer admin se crea con `node backend/crear-admin.js`.
  - Columnas de `ordenes_trabajo` que la OT nunca escribía: `contacto_id`, `contacto_direccion`, `contacto_ciudad`, `contacto_comuna`, `direccion_id`, `cliente_direccion_id`, `equipo_id`. Quitadas de `ordenes.js`, de `crear_tablas.sql` y de la base local. **Cotizaciones no se tocó** (sigue leyendo esos campos de la OT y recibe vacío, igual que antes).
  - Sin variables ni imports sin uso, y todos los endpoints del backend tienen quien los llame. Tablas: las 9 existentes se usan, no hay ninguna que sobre.
- **Reestructuración de la OT en archivos más chicos** (traslado de código, sin cambios de comportamiento)
  - `OrdenFormCliente.jsx` 1.193 → 739 líneas: `OrdenAdjuntos.jsx` (adjuntos y visor) y `useClienteOT.jsx` (ver / editar / registrar cliente y sus modales).
  - `OrdenTrabajo.jsx` 1.243 → 958 líneas: `editarOrden` y `verOrden` unificadas en `cargarOrden(orden, modo)`; `utils/ordenFormato.js` (orden → formulario, equipo e insumos) y `utils/validarOrden.js` (validaciones y payload).
- **Migración (cuando se publique)**
  - MySQL local: ya aplicada.
  - Neon: `ALTER TABLE clientes ADD COLUMN IF NOT EXISTS tipo VARCHAR(10) NOT NULL DEFAULT 'EMPRESA'; ALTER TABLE ordenes_trabajo ADD COLUMN IF NOT EXISTS cliente_tipo VARCHAR(10) DEFAULT 'EMPRESA';` y quitar las 7 columnas de `ordenes_trabajo` indicadas arriba. Además hay que portar `clientes.js`, `ordenes.js` y `auth.js` a PostgreSQL (renumerar `$N`) y publicar en el orden: Neon → `deploy/cloud` → `main`.

### v2.167: Títulos de la OT en un solo azul y limpieza de clases CSS nuevas que duplicaban existentes

**Alcance:** Clientes, Contactos, Direcciones y Orden de Trabajo. Solo frontend, sin cambios de backend ni de base de datos.

- **Colores de los títulos de sección de la OT:** estaban en tres colores (celeste `success`, azul `primary` y negro `muted`). Ahora todos usan `of-st primary`, el azul `--primary` que usa la etiqueta "Buscar Contacto". Afectados: Datos del Cliente (era celeste), Datos del Equipo, Insumos, Avería/Falla/Incidencia, Actividad y Observaciones (eran negros). Archivos: `OrdenFormCliente.jsx`, `OrdenFormEquipo.jsx`, `OrdenFormInsumos.jsx`, `OrdenFormAveria.jsx`, `pages/OrdenTrabajo.jsx`.
- **Clases CSS que se habían creado de más en v2.164 y ya existían:** se eliminaron `cf-vinc-nuevo`, `cf-vinc-ancho` (en `Clientes.css`) y `dif-f-ancho` (en `Direcciones.css`). Ahora el bloque "Nuevo" de la ficha del cliente usa la grilla existente `cf-r2` y el ancho completo de la dirección usa `of-col-full`, en `VinculosCliente.jsx` y `DireccionFormulario.jsx`. El resultado visual es el mismo.
- **Regla (en `AGENTS.md`, convenciones):** reutilizar clases existentes y no crear nuevas con otro nombre; antes de agregar una, buscarla con `git grep` en `frontend/src/styles/`. Títulos de sección de la OT siempre `of-st primary`.
- **No se tocó Cotizaciones**, que usa las mismas clases `of-st success` / `of-st muted` (por eso esas reglas CSS se conservan en `OrdenTrabajo.css`).

### v2.166: PDF de la Orden de Trabajo con un solo contacto y check "Contacto" al generarlo

**Archivos (solo frontend, sin cambios de backend ni de base de datos):** `components/ordenes/ModalOpcionesPDF.jsx`, `utils/ordenServicioDoc.js`.

- **Problema:** el modal "Generar Orden de Servicio" mostraba el contacto de la OT bajo el título **"Contactos adicionales"** ("principal de este documento, siempre incluido"), un resto de cuando la OT tenía varios contactos. Las OT actuales no tienen contactos adicionales (`contactos_extra` vacío), así que el título confundía.
- **Solución:**
  - El modal ahora tiene un check **"Contacto — NOMBRE (cargo)"** como primer ítem de "Secciones", junto a Falla / Incidencia, Informe Técnico, Observaciones y Firma y condiciones. Viene marcado si la OT tiene contacto; si no, aparece "(sin datos)". Desmarcarlo omite la sección Contacto del PDF (`opciones.contacto === false`).
  - Se eliminaron del modal el selector de "Contacto principal del documento" y la lista de "Contactos adicionales".
  - En el generador del PDF se quitaron los contactos adicionales, la dirección del contacto (solo existía al cambiar el contacto principal desde el modal), las direcciones adicionales ocultas, `contactoExtraHtml`, `direccionExtraHtml` y las reglas CSS `.extra-item`. `derivarListas` ya no devuelve `contactosExtra`.
- **Consecuencia:** las OT antiguas que tuvieran `contactos_extra` ya no los imprimen (los datos siguen en la base, pero ninguna pantalla los muestra).
- **No se tocó:** el PDF de **Cotizaciones** (`cotizacionDoc.js`, `ModalOpcionesPDFCotizacion.jsx`) conserva su sección "Contactos adicionales", porque ese módulo aún guarda `contactos_extra`.

## Fecha: 2026-10-14

### v2.165: Scroll interno en las tablas de Contactos y Direcciones de la ficha del cliente

**Archivo:** `frontend/src/styles/Clientes.css` (solo estilos; sin cambios de backend ni de base de datos).

- **Problema:** las tablas de contactos y direcciones de la ficha del cliente crecían hacia abajo sin límite; con muchos contactos la ficha se alargaba y los botones Guardar / Cerrar quedaban lejos.
- **Solución:** `.cf-vinc .table-wrapper` tiene `max-height: 200px` con `overflow-y: auto` (unas 5 filas) y el encabezado queda fijo (`position: sticky`). Con 5 filas o menos no cambia nada. El buscador, el botón **Nuevo** y el bloque **Agregar** quedan fuera del scroll.
- **Sin tope de cantidad:** no hay ningún límite de contactos ni de direcciones por cliente (ni en la ficha, ni en el servidor, ni en la base). En el sistema antiguo el máximo observado fue 36 por entidad. Se decidió **no** poner un tope por ahora.
- La altura de 200 px es una estimación de 5 filas; si en pantalla se ven más o menos, se ajusta en esa regla.

### v2.164: Tamaño de campos estandarizado en los mantenedores de Contactos y Direcciones, y bloque "Nuevo" de la ficha del cliente

**Archivos (solo frontend, sin cambios de backend ni de base de datos):** `components/direcciones/DireccionFormulario.jsx`, `components/clientes/VinculosCliente.jsx`, `styles/Contactos.css`, `styles/Direcciones.css`, `styles/Clientes.css`.

- **Problema:** los inputs de Contactos (2 por fila, ~340 px) y de Direcciones (dirección sola a todo el ancho, ~700 px) eran mucho más largos que los de Equipos (3 por fila, ~220 px). Los tres formularios miden 740 px; la diferencia estaba solo en la grilla.
- **Solución:** el campo estándar mide lo mismo que en Equipos (un tercio de la fila).
  - **Contactos:** Nombre, Cargo / Email, Fono (2 arriba y 2 abajo), cada campo con el ancho estándar. Clase `cof-r2` = `repeat(2, calc((100% - 16px) / 3))`.
  - **Direcciones:** Dirección (ocupa las dos columnas, el doble del estándar, clase `dif-f-ancho`) / Ciudad, Comuna (ancho estándar). Clase `dif-r2`.
  - Se eliminaron las reglas de CSS que quedaron sin uso (`cof-r3`, `dif-r3` y las versiones previas de `cof-r2` / `dif-r2`).
  - En móvil (≤768 px) los campos se apilan en una columna, como antes.
- **Ficha del cliente, botón "Nuevo" en Contactos y Direcciones** (`VinculosCliente.jsx`): el bloque con los campos y el botón **Agregar** quedaba pegado a la tabla. Ahora tiene 12 px de margen inferior y usa la clase `cf-vinc-nuevo`: 2 columnas fijas para los dos (antes la grilla automática decidía sola), y en Direcciones el input de dirección ocupa las dos columnas (`cf-vinc-ancho`). El botón Agregar queda en una tercera fila, igual en ambos.

### v2.163: Menú superior de la Orden de Trabajo igual al de las demás pantallas

**Archivo:** `frontend/src/pages/OrdenTrabajo.jsx` (solo frontend, sin cambios de backend ni de base de datos).

- Al menú de la OT le faltaban los botones **Contactos** (`/contactos`, violeta `#7C3AED`, icono `Contact`) y **Direcciones** (`/direcciones`, turquesa `#0891B2`, icono `MapPin`), que sí tienen las demás pantallas desde que existen esos mantenedores. Se agregaron en el mismo orden que el resto (después de Clientes, antes de Equipos).
- Se revisaron los menús de todas las pantallas: cada una enlaza ahora a los otros 9 destinos (Inicio, Clientes, Contactos, Direcciones, Equipos, Orden de Trabajo, Informes, Cotizaciones, Orden de Compra, Usuarios), sin su propio botón.
- **Regla para el futuro:** al agregar un módulo nuevo hay que sumar su botón en **todos** los menús; están repartidos en `HeaderCliente`, `HeaderEquipo`, `HeaderContacto`, `HeaderDireccion`, `HeaderUsuario`, `HeaderOrdenTrabajo` (lista `navItems` en `OrdenTrabajo.jsx`) y en las páginas `Home`, `Informes`, `OrdenCompra` y `Cotizaciones`.

### v2.162: Botón "Vincular al cliente" separado del aviso y con el estilo de los otros botones

**Archivo:** `frontend/src/components/ordenes/OrdenFormCliente.jsx` (solo frontend, sin cambios de backend ni de base de datos).

- El botón **"Vincular al cliente"** (aparece en la OT cuando el contacto o la dirección ya no están vinculados al cliente y ya fueron registrados en el catálogo) dejó de ir *dentro* del aviso ámbar: ahora está **al lado**, en la misma línea.
- Usa la clase compartida `btn-mini btn-mini--success` (misma altura de 24 px, letra y esquinas que Editar / Registrar) con el icono `Link2`. Es verde porque en los botones del sistema **naranja = editar y verde = crear / registrar / vincular** (`styles/botones.css`).
- El aviso ámbar quedó con el mismo alto (24 px) para que ambos se alineen. Se eliminó el estilo en línea `botonVincular`.
- Orden de publicación: solo cambia el frontend, así que basta el push de `main` (Vercel); `deploy/cloud` recibe el mismo commit por merge.

---

## Fecha: 2026-10-13 (solo local — la nube no se tocó)

### v2.157–v2.160: Contactos y direcciones de la OT cuando se quitan del cliente, avisos de vínculos y migración para Neon

**Rama:** se desarrolló en `vinculos-sobre-origin-main`, que ya no existe: todo quedó en `main` y `deploy/cloud` (ver "Git" abajo). Continúa v2.156.

#### Reglas de diseño acordadas

- **La OT guarda una copia (snapshot)** del contacto y la dirección elegidos. Si después se quitan del cliente, la OT los sigue mostrando (es un documento histórico). Motivo, visto en la base antigua (`BASE_DATOS_ANTIGUA.md`): allí la OT guardaba solo el `id` y **3.507 de 14.581 órdenes (24%) quedaron apuntando a un contacto que ya no existía**.
- **Un contacto o dirección puede estar en varios clientes.** El buscador de la ficha avisa "(ya es de CL-XXXX)" y pregunta si se agrega igual. (En v2.158 se había bloqueado en el servidor; se retiró en v2.159 a pedido: "que avise pero que me deje agregarlo".)
- **Borrar un contacto/dirección del catálogo** lo quita de **todos** los clientes (`ON DELETE CASCADE`). Ahora el servidor responde 409 con la lista de clientes afectados y el mantenedor pide confirmar (`?forzar=1`).
- **Sin check "En la OT" no viaja nada** (sin cambios respecto de v2.156): la OT se abre con Contacto y Dirección vacíos y se eligen con "Buscar Contacto" / "Buscar Dirección".

#### Cómo funciona ahora (OT)

1. Si el contacto o la dirección de la OT ya **no está entre los vinculados al cliente** aparece un aviso ámbar: "ya no está vinculado al cliente".
2. Si además **no existe en el catálogo**, el buscador muestra **Registrar** y el aviso dice "(primero Regístralo)".
3. Tras registrar aparece el botón **Vincular al cliente** (azul). Reutiliza el registro del catálogo si existe (por nombre / dirección) y lo vincula a la ficha. El aviso desaparece.
4. La ficha del cliente se vuelve a leer al abrir la OT y al volver a la ventana (evita datos viejos si el contacto se borró en otro lado).

#### Errores corregidos

- **Aviso "no vinculado" falso al cambiar el contacto marcado:** `OrdenFormCliente.jsx` descartaba como "repetido" a cualquier contacto con el **mismo correo** que el principal. Si dos contactos compartían email (p. ej. un correo genérico de la empresa), uno desaparecía de la lista. Ahora solo se compara por nombre.
- **El check "En la OT" quedaba marcado en la ficha tras "Guardar Cambios":** `ClienteFormulario.jsx` cargaba los vínculos solo cuando cambiaba el `id` del cliente; ahora depende del objeto y los recarga (el servidor ya había desmarcado el check).
- **Caché de clientes viejo al borrar un contacto/dirección:** `services/api.js` invalidaba solo `/api/contactos`; ahora una escritura en contactos o direcciones invalida también `/api/clientes` (TTL de 60 s).

#### Archivos

- **Frontend:** `components/ordenes/OrdenFormCliente.jsx` (aviso, Vincular, refresco de ficha, filtro de email), `components/comunes/CampoCatalogo.jsx` (callback `onEnCatalogo`, nota "(ya es de …)" y confirmación), `components/clientes/VinculosCliente.jsx` y `ClienteFormulario.jsx` (dueños, recarga de vínculos), `pages/Contactos.jsx` y `pages/Direcciones.jsx` (confirmación al borrar con clientes), `services/api.js` (invalidación).
- **Backend:** `routes/contactos.js` y `routes/direcciones.js` (el listado incluye `duenos` = `id:codigo` de los clientes vinculados; `DELETE` devuelve 409 si hay clientes, `?forzar=1` confirma), `routes/clientes.js` (manejo de errores 400 con `err.http`).
- **Nuevos:** `BASE_DATOS_ANTIGUA.md` (esquema del sistema antiguo SQL Server, hallazgos y equivalencias), `backend/migracion_neon_2026-10-13.sql` (migración PostgreSQL, ver abajo).

#### Base de datos de la nube (Neon / PostgreSQL)

`backend/migracion_neon_2026-10-13.sql` equivale a las dos migraciones MySQL (`2026-09-25` y `2026-10-01`) **más la copia de los datos** actuales de Neon. Es aditiva (no borra ni cambia nada), segura de repetir y se probó en un PostgreSQL real (pglite) con datos de ejemplo.

1. Crea `contactos`, `direcciones`, `cliente_contactos` y `cliente_direcciones` (con `ON DELETE CASCADE`).
2. Agrega 6 columnas a `ordenes_trabajo` y 6 a `cotizaciones`: `contacto_id`, `contacto_direccion`, `contacto_ciudad`, `contacto_comuna`, `direccion_id`, `cliente_direccion_id`.
3. **Copia** los contactos de `clientes_contactos` y `clientes.contacto_*` al catálogo `contactos` (un nombre = un contacto, sin distinguir mayúsculas, mínimo 3 letras) y los vincula; igual con `clientes_direcciones` → `direcciones` (mínimo 5 caracteres). Todos los vínculos nacen con `a_ot = 0`.
4. No borra `clientes_contactos`, `clientes_direcciones` ni `clientes.contacto_*` (respaldo). Se pierden el tipo (Matriz/Sucursal) y el fono de cada dirección, que el catálogo nuevo no guarda.
5. **Importante:** la migración sola no activa nada en la web. Falta portar a PostgreSQL `routes/contactos.js`, `direcciones.js`, `clientes.js` y `ordenes.js`, y registrar las rutas en `server.js` de la rama `deploy/cloud`. Como la migración es aditiva, el código actual de la nube sigue funcionando mientras tanto.

#### Pendiente

- Portar el backend a PostgreSQL en `deploy/cloud` y publicar (en Vercel, "Promote to Production").
- Cotizaciones: adaptarla a los checks "En la OT" y a los botones Editar / Registrar.
- Informes y Orden de Compra siguen vacíos (el sistema antiguo tenía orden de compra con detalle y factura con pagos; ver `BASE_DATOS_ANTIGUA.md`).
- Importar datos históricos del sistema antiguo (14.581 OT, 5.698 contactos), si se desea.
- No se probó la interfaz de estos cambios en un navegador automatizado; se probó a mano por el usuario.

#### Git

- **Solo existen dos ramas: `main` y `deploy/cloud`.** Se borraron `vinculos-sobre-origin-main`, `cloud-port`, `respaldo/main-2026-10-13` y `worktree-pdf-orden-servicio` (locales y del remoto); todas estaban contenidas en `main` o `deploy/cloud`, sin perder commits. El `main` anterior a este trabajo es el commit `a06a8f9` (sigue en el historial de `main`).
- **En Vercel la rama de producción es `main`** (comprobado con `gh api repos/rlunasanchez/hls-soluciones/deployments`): un push a `main` publica el frontend. Render despliega `deploy/cloud` (backend). **Orden para publicar:** 1) migraciones en Neon, 2) push de `deploy/cloud`, 3) push de `main`. Si el frontend nuevo llega antes que el backend, la web da 404 en las rutas nuevas (pasó el 13 oct 2026).
- `deploy/cloud` = `main` + backend PostgreSQL. Al llevar cambios de `main`, el backend de la nube se porta a mano (`$1` en vez de `?`, `.rows`, `RETURNING id`); el merge limpio de los archivos de alrededor no garantiza que las rutas queden bien.
- **Neon:** la migración de contactos y direcciones ya se corrió (el archivo `backend/migracion_neon_2026-10-13.sql` se borró del repo y queda en el historial, commit `eb35731`). El esquema antiguo (`clientes_contactos`, `clientes_direcciones` y las columnas `clientes.contacto_*`) ya se borró de Neon; quedan 9 tablas.
- **Limpieza (v2.161):** eliminados los bloques ocultos `{false && …}` de "Otras Direcciones" y "Otros Contactos" en `OrdenFormCliente.jsx` (1.842 → 1.138 líneas, junto con sus estados e imports sin uso) y la carpeta `backup/`. También se eliminaron: `scripts/` (`seed-test-data.js` y `migrar-columnas-faltantes.js`, que apuntaban al esquema antiguo), las migraciones SQL ya aplicadas (`migracion_2026-09-25`, `migracion_2026-10-01` y la de Neon), `DATABASE.md` y `NOTAS_PROYECTO.md` (obsoletos) y la ruta sin uso `GET /api/cotizaciones/siguiente-folio`. Los datos `contactos_extra` / `direcciones_extra` de las OT antiguas se conservan en la base y siguen viajando al guardar.
- La base antigua `ods` (SQL Server local) se conserva a propósito como referencia del sistema original.

---

## Fecha: 2026-10-02 (solo local — no subido a GitHub ni a la nube)

### v2.156: Cliente con varios contactos y direcciones, check "En la OT", OT según boceto y componentes compartidos

**Base:** rama `vinculos-sobre-origin-main` (ya eliminada, su contenido está en `main`), que partía de `origin/main` (v2.138, el diseño de la nube) y le suma los mantenedores independientes de Contactos y Direcciones que estaban en el `main` local (v2.147–v2.155). Sin commit; el `main` local y `deploy/cloud` no se tocaron. Para seguir desde otro PC ver `CONTINUAR_EN_OTRO_PC.md`.

#### Cómo funciona (decisiones de diseño)

- **Cliente = empresa o persona.** Guarda sus datos propios: razón social, RUT, fono, email, dirección, ciudad y comuna. La dirección/ciudad/comuna propias **no se usan en la OT**. El cliente **no tiene** contacto ni dirección "principal".
- **Contactos y Direcciones son catálogos** (mantenedores propios). Un cliente puede tener muchos de cada uno, y uno solo puede estar en varios clientes (relación muchos a muchos). Crear uno que ya existe **no da error**: se reutiliza el existente.
- **Check "En la OT"** (en la ficha del cliente, uno por tabla): indica qué contacto y qué dirección se llevan a la OT. Es de **un solo uso**: al presionar "OT" en el cliente (o guardar "Editar completo" desde la OT) los datos viajan y los checks se desmarcan. **Sin marca no viaja nada**; ni siquiera el contacto único.
- **OT desde cero:** al buscar un cliente solo se llevan sus datos (razón social, RUT, fono, email). El contacto y la dirección se eligen con "Buscar Contacto" y "Buscar Dirección" (primero lo del cliente, luego el catálogo). Cambiarlos vale **solo para esa OT**, nunca modifica al cliente.
- **Volver a elegir el cliente** en una OT limpia contacto y dirección (se eligen de nuevo).
- **Desde la OT:** `Editar completo` (ficha de 3 columnas con checks) y `Editar` (solo datos del cliente). Si en `Editar completo` cambia el marcado, la OT toma el nuevo contacto/dirección; si no cambia, la OT no se toca. Al contacto y a la dirección de la OT se les puede hacer `Editar` (si existen en su mantenedor) o `Registrar` (si se escribieron a mano).
- Se ocultan en la OT "Otros Contactos" y "Otras Direcciones" (el código queda con `{false && ...}`; las OT antiguas conservan esos datos).
- **Códigos** (`CL-`, `CO-`, `DI-`, `EQ-`): se siguen generando y guardando, pero **no se muestran** en Clientes, Contactos, Direcciones ni Equipos.

#### Base de datos (MySQL)

Tablas **nuevas**, ya incluidas en `backend/crear_tablas.sql` y en `backend/migracion_2026-10-01_cliente_vinculos.sql`:

| Tabla | Columnas | Notas |
|---|---|---|
| `cliente_contactos` | `cliente_id`, `contacto_id`, `orden`, `a_ot`, `fecha_creacion` | PK (`cliente_id`,`contacto_id`); FK con `ON DELETE CASCADE` a `clientes` y `contactos` |
| `cliente_direcciones` | `cliente_id`, `direccion_id`, `orden`, `a_ot`, `fecha_creacion` | PK (`cliente_id`,`direccion_id`); FK con `ON DELETE CASCADE` a `clientes` y `direcciones` |

- `a_ot` (TINYINT): 1 = marcado "En la OT". `orden`: posición en la lista del cliente.
- Quitar un contacto/dirección de un cliente solo borra la fila de vínculo; no los elimina del mantenedor.
- Sin migración de datos: las tablas nacen vacías y los vínculos se hacen desde la ficha del cliente.
- Una base creada desde cero usa solo `crear_tablas.sql`. Una base con el esquema antiguo (`clientes_contactos`, `clientes_direcciones`, columnas `contacto_*` en `clientes`) necesita antes `migracion_2026-09-25_contactos_direcciones.sql`.

#### Backend

- `routes/clientes.js`:
  - `GET /api/clientes` y `GET /api/clientes/:id` agregan los campos que lee la OT del diseño de la nube, armados desde los vínculos: `contacto_nombre/email/fono/cargo` (el marcado), `contactos` y `direcciones` (texto con `;;` y `|`) y `ot_direccion/ot_ciudad/ot_comuna` (la dirección marcada). `direccion/ciudad/comuna` son los datos propios del cliente y no se pisan.
  - `GET|POST /api/clientes/:id/(contactos|direcciones)` y `DELETE .../:refId`: listar, vincular y desvincular.
  - `POST /api/clientes/:id/limpiar-a-ot`: desmarca los checks (un solo uso).
  - `POST` y `PUT` aceptan `contacto_ids`, `direccion_ids`, `contacto_a_ot_id`, `direccion_a_ot_id`; también las listas del formato de la nube (`contacto_nombre` + `contactos[]` + `direcciones[]`), que se convierten en altas/reutilizaciones en los mantenedores. Un `PUT` sin esos campos no toca los vínculos.
  - Guardar un cliente ya **no reescribe la dirección** de sus OT (solo razón social, RUT, fono y email).
- `routes/contactos.js` y `routes/direcciones.js`: `POST` acepta `reutilizar: true` y devuelve el registro existente en vez de error 400 por duplicado (el mantenedor propio sigue estricto); el alta devuelve también el `id`.

#### Frontend

- **Ficha de cliente** (`ClienteFormulario.jsx`): 3 columnas — Empresa o Persona | Contactos | Direcciones. Orden de la primera columna: RUT, razón social, fono, email, dirección, ciudad y comuna. Tablas numeradas (N°) con check "En la OT", `Editar` y una X que pide confirmar ("¿Realmente desea quitarlo?"). Modo `soloCliente` (sin tablas).
- **Lista de clientes:** solo razón social, RUT, teléfono y email; encabezados con la primera letra en mayúscula.
- **OT** (`OrdenFormCliente.jsx`, `OrdenTrabajo.jsx`): vuelve al diseño de la nube (dos columnas, sin pestañas) con el área del cliente reordenada según boceto: búsqueda de cliente + `Editar completo`/`Editar`; recuadro "Datos del cliente"; "Buscar Contacto" y "Buscar Dirección" lado a lado; recuadros "Datos del contacto" y "Datos de la dirección". Los tres buscadores se vacían tras elegir.
- **Piezas compartidas nuevas (reutilización):**
  - `components/comunes/CampoCatalogo.jsx`: buscador de contacto/dirección con `Editar`/`Registrar` (OT) o para vincular (ficha del cliente).
  - `components/comunes/ModalEditarCatalogo.jsx`, `BotonQuitar.jsx`, `AccionesFicha.jsx`.
  - `hooks/useBusquedaApi.js`, `hooks/useGuardar.js`.
  - `styles/botones.css` (una sola definición de los botones `cf-`, `cof-`, `dif-`, `of-` y de los botones mini: mismo tamaño, naranja = editar, verde = crear) y `styles/campo-catalogo.css`.
- `OrdenFormCliente.jsx` pasó de 2.226 a ~1.760 líneas.

#### Archivos

- **Nuevos:** `backend/migracion_2026-10-01_cliente_vinculos.sql`, `CONTINUAR_EN_OTRO_PC.md`, `frontend/src/components/clientes/VinculosCliente.jsx`, `frontend/src/components/comunes/*`, `frontend/src/hooks/useBusquedaApi.js`, `useGuardar.js`, `frontend/src/styles/botones.css`, `campo-catalogo.css`.
- **Modificados:** `backend/routes/clientes.js`, `contactos.js`, `direcciones.js`, `backend/crear_tablas.sql`; `ClienteFormulario.jsx`, `ClienteLista.jsx`, `OrdenFormCliente.jsx`, `OrdenTrabajo.jsx`, `ContactoFormulario/Tabla/Card.jsx`, `DireccionFormulario/Tabla/Card.jsx`, `EquipoFormulario/Tabla/Card.jsx`, `Cotizaciones.jsx` (solo búsqueda y reutilización), y los CSS `Clientes.css`, `Contactos.css`, `Direcciones.css`, `OrdenTrabajo.css`.
- **Eliminado:** `ModalContactos.jsx` (los contactos ya no viven dentro de la ficha del cliente).

#### Verificación

- Backend: 8 grupos de pruebas contra MySQL con datos temporales (se borraron al terminar): vínculos, reutilización de duplicados, checks de un solo uso, direcciones propias vs. de la OT.
- Frontend: `vite build` sin errores; revisión de variables sin definir; simulación en un navegador de prueba (jsdom) de la OT y de la ficha del cliente.
- **No verificado:** el aspecto visual en pantalla (espacios, tamaños, colores).

#### Pendiente

- **Cotizaciones** conserva la versión del `main` local (con la búsqueda nueva); falta adaptarla a los checks, a los botones `Editar`/`Registrar` y al diseño de la nube.
- **Informes** y **Orden de Compra** siguen siendo páginas vacías.
- La rama `deploy/cloud` (PostgreSQL) no tiene nada de esto: las tablas nuevas habría que crearlas también en Neon antes de desplegar.

---

## Fecha: 2026-09-25 (solo local, no pusheado — ver nota al final)

### v2.147: Mantenedores independientes de Contactos y Direcciones

**Cambio de fondo:** hasta ahora el contacto y la dirección de un cliente vivían embebidos dentro de la ficha de Cliente (`clientes_contactos`/`clientes_direcciones`, sin ID estable — se borraban y reinsertaban enteras al guardar, causa raíz de bugs de "se desvincula al renombrar"). Ahora son catálogos globales propios, con el mismo criterio que ya existía para Equipos: sin FK a Cliente, se buscan y se "llaman" (copian) desde la OT, no se referencian en vivo.

**Nuevo — Backend:**
- `backend/routes/contactos.js` y `backend/routes/direcciones.js`: CRUD completo (`GET /?q=`, `GET /:id`, `POST`, `PUT`, `DELETE`), con código autogenerado `CO-0001`/`DI-0001` y detección de duplicados (si ya existe, se devuelve el existente en vez de crear otro).
- Tablas nuevas `contactos` (nombre, email, fono, cargo) y `direcciones` (direccion, ciudad, comuna — **sin** fono: el teléfono es del contacto, no de la dirección) en `backend/crear_tablas.sql` y creadas en el MySQL local.
- Columnas nuevas para enlazar por ID (en vez de por texto) en `ordenes_trabajo` y `cotizaciones`: `contacto_id`, `contacto_direccion`, `contacto_ciudad`, `contacto_comuna`, `direccion_id`, `cliente_direccion_id`.
- `server.js`: registradas las rutas `/api/contactos` y `/api/direcciones`.

**Nuevo — Frontend:**
- Mantenedores completos `pages/Contactos.jsx` y `pages/Direcciones.jsx` (calco de Equipos): `components/contactos/*`, `components/direcciones/*`, `styles/Contactos.css`, `styles/Direcciones.css`.
- Botones de navegación agregados en todos los headers (`HeaderCliente`, `HeaderEquipo`, `HeaderUsuario`, `HeaderContacto`, `OrdenTrabajo`, `Cotizaciones`, `OrdenCompra`, `Informes`) y en `Home.jsx`, justo después de "Clientes".

**Integración en la OT (`OrdenFormCliente.jsx`) y en Cotización (`Cotizaciones.jsx`, implementación duplicada propia):**
- El contacto y la dirección del cliente ("la primera dirección"), el contacto principal, y cada dirección/contacto dentro de "Otros Contactos" ahora tienen su propio buscador ("Buscar Contacto"/"Buscar Dirección") contra el catálogo global, con botón **Registrar** (si es nuevo) o **Editar** (si ya está enlazado, abre un modal con el mantenedor real).
- Si se registra un nombre/dirección que ya existe, en vez de mostrar error se busca y enlaza automáticamente (evita el "ya existe" sin poder asociarlo).
- "Otros Contactos" ahora permite además buscar/asociar una dirección propia por cada contacto adicional (antes no existía esa posibilidad).

**Riesgo de datos evitado:** las columnas y tablas viejas (`clientes_contactos`, `clientes_direcciones`, `clientes.contacto_*`, `clientes.direccion/ciudad/comuna`) **no se tocaron ni se borraron** — quedan intactas para no perder historial, aunque el flujo nuevo ya no las alimenta desde la OT/Cliente (ver sección de limpieza pendiente).

### v2.148: Cliente simplificado — ya no se ingresan Contacto ni Dirección ahí

**Cambio:** `ClienteFormulario.jsx` deja de mostrar "Datos del Contacto" y "Dirección/Ciudad/Comuna" — esos datos ahora se buscan/registran desde la OT contra los catálogos globales (v2.147). El campo RUT ahora aparece **antes** de Razón Social, y Fono+Email quedaron en una sola línea (antes cada uno en su fila).

**Cómo se hizo sin perder datos:** los campos de Dirección/Ciudad/Comuna se dejaron en el estado del formulario pero **ocultos** (`style={{display:'none'}}`, mismo truco que ya existía para "Giro") — así un cliente viejo que edita otro campo no pierde su dirección guardada, solo que ya no se ve ni se edita ahí.

**Archivos:** `frontend/src/components/clientes/ClienteFormulario.jsx`, `frontend/src/styles/Clientes.css` (`.cf-grid` a una columna, `.cf-wrap` angostado a 480px).

### v2.149: Orden de Trabajo — rediseño en pestañas

**Motivo:** el formulario de la OT mostraba todo junto en dos columnas; con la llegada de Contactos/Direcciones como catálogos propios, la sección de cliente se volvió demasiado larga. Se pidió dividir en "ventanas" — mismo formulario y mismo estado, solo que se muestra de una sección a la vez.

**Estructura nueva (`pages/OrdenTrabajo.jsx` + `components/ordenes/OrdenFormCliente.jsx`):**
- Arriba se mantiene igual: título "Nueva Orden"/técnico y `OrdenFormDatos` (fecha, checks de ingreso/término/entrega/compra, garantía).
- Debajo, una barra de 6 pestañas (`seccionOT`, estado en `OrdenTrabajo.jsx`): **Datos de Cliente** · **Contacto y Dirección** · **Otros Contactos** · **Adjuntos e Info. Interna** · **Datos del Equipo** · **Avería / Informe Técnico**.
- Solo se muestra la sección activa (`display:none` en las demás — no se desmonta, así no se pierde nada al cambiar de pestaña).
- El contenedor se centra en un ancho fijo de 720px (antes eran 2 columnas de ~700px cada una mostrándose siempre juntas).

**⚠️ Importante — asimetría con Cotización:** este rediseño en pestañas **solo se hizo en la OT**. `Cotizaciones.jsx` tiene su propia implementación duplicada de toda la sección de Cliente/Contacto/Dirección/Otros Contactos y **sigue en el formato viejo de 2 columnas sin pestañas**. Si se decide llevar el mismo rediseño a Cotización, hay que repetir el trabajo ahí (no comparten componente).

**Colores unificados:** las 6 secciones (antes algunas usaban `of-sec muted` gris y otras `of-sec primary` celeste) ahora todas usan el mismo esquema celeste/verde (`of-sec primary` + `of-st success`), incluyendo Avería/Informe Técnico/Observaciones que antes eran grises.

### v2.150: Ajustes de consistencia visual en la OT

- Los 7 buscadores de la OT (Cliente, Contacto, Dirección ×3, Modelo, y el buscador dentro de "Otros Contactos") ahora comparten exactamente el mismo estilo: mismo tamaño de letra/ícono en la etiqueta, mismo alto de input (`padding`/`border`/`fontSize`/`line-height` explícitos, ya no dependen de qué clase CSS gane la pulseada), y el mismo fondo celeste (`#E0F2FE`) cuando ya hay algo enlazado al catálogo (antes solo "Buscar Cliente" y "Buscar Modelo" lo tenían).
- Se agregaron pequeños espaciadores en "Contacto"/"Fono Contacto" (13px) para alinear su input con el de "Buscar Contacto" (que quedó con etiqueta más grande y por eso más alto que sus vecinos de fila).
- Se sacaron los títulos redundantes "Datos del Cliente"/"Datos del Equipo"/"Contacto y Dirección" de dentro de cada tarjeta (esa info ya está en el botón de la pestaña).
- Fix de un bug introducido por el propio rediseño: la tarjeta celeste de "Datos de Cliente" envolvía también a "Contacto y Dirección" y "Otros Contactos", pero solo su contenido interno se ocultaba al cambiar de pestaña — quedaba una franja celeste vacía flotando en Adjuntos/Equipo/Avería.

**Archivos:** `frontend/src/components/ordenes/OrdenFormCliente.jsx`, `OrdenFormEquipo.jsx`, `OrdenFormAveria.jsx`, `frontend/src/pages/OrdenTrabajo.jsx`, `frontend/src/styles/OrdenTrabajo.css` (clases nuevas `.of-tabs`/`.of-tab`).

---

### v2.151: Limpieza de basura post-Contactos/Direcciones (confirmado: todo descartado)

**Borrado en base de datos (MySQL local, sin datos históricos en riesgo — se verificó 0 filas antes de borrar):**
- Tablas `clientes_contactos` y `clientes_direcciones` (el modelo viejo de contacto/sucursal embebido en Cliente).
- Columnas `clientes.contacto_nombre/email/fono/cargo/direccion/ciudad/comuna` (las 7 del contacto embebido — **no** se tocaron `clientes.direccion/ciudad/comuna`, que son la dirección propia del cliente y siguen vivas).
- `crear_tablas.sql` actualizado para que un setup nuevo ya no las cree.

**🐛 Bug real encontrado y corregido en el camino:** `backend/routes/clientes.js` propagaba `contacto_nombre/email/fono/cargo` a **todas las OT de ese cliente** (`UPDATE ordenes_trabajo ... WHERE cliente_id = ?`) cada vez que se guardaba una edición de Cliente. Como `ClienteFormulario.jsx` ya no envía esos campos (v2.148), cada edición de cliente estaba **borrando el contacto de sus OT en silencio**. Se sacó esa propagación — el Contacto de una OT ya no depende de Cliente, así que no corresponde pisarlo desde ahí.

**Backend reescrito (`clientes.js`):** ya no arma `contactos`/`direcciones` con subqueries `GROUP_CONCAT` sobre las tablas borradas; `GET/POST/PUT` quedan con solo los campos propios del cliente.

**Frontend — código muerto borrado:**
- Bloque `{false && (...)}` completo de "Otras Direcciones / Sucursales" en `OrdenFormCliente.jsx` (~340 líneas) + sus estados (`mostrarDireccionesExtra`, `direccionesResumenAbierto`, `direccionesManualVisibles`, `direccionEnFocoRef`).
- La sección "Sucursales/Direcciones" completa en `ClienteFormulario.jsx` (estado `sucursales` y todo su CRUD local, la carga desde `clienteEditando.direcciones`, y el envío de `direcciones` en el submit) — la razón por la que estaba oculta ("ya está en Contactos adicionales") ya no aplicaba, así que se retiró del todo en vez de dejarla oculta.
- La lógica de reconciliación por nombre en `guardarEdicionCliente` (`OrdenFormCliente.jsx`, ~130 líneas) que sincronizaba el Contacto/Otros Contactos de la OT contra `cliente.contactos`/`contacto_nombre` — ya no tiene sentido con Contacto viviendo en su propio catálogo con ID estable.
- Los `cliente.contacto_nombre/fono/email/cargo` que se seguían leyendo para auto-completar el Contacto de la OT al elegir un cliente, en **`OrdenTrabajo.jsx`** (3 puntos en `seleccionarCliente` + 1 en la carga por navegación) y **`Cotizaciones.jsx`** (2 puntos). *(Los usos de `contacto_nombre` sobre `cotizacion`/`orden` — el contacto propio guardado en esa OT/Cotización — no se tocaron, son un campo distinto y siguen vivos.)*
- Clase CSS `.of-contacto-grid` (`ordenes-componentes.css`) y ~10 clases CSS sin uso en `Clientes.css` (`.cf-sec-suc`, `.cf-sh*`, `.cf-btn-toggle-suc`, `.cf-sc*`, `.cf-m0`, `.cf-mb`, `.contactos-adicionales`, `.contacto-chip*`, `.modal-contacto-detalle*`, `.detalle-*`, `.modal-contacto-card/header/num/campos` — todo del viejo `ModalContactos.jsx`, ya eliminado).

**Verificación:** `npm run build` OK después de cada paso; se revisó con grep que no quedara ninguna referencia colgante antes de borrar cada pieza.

### v2.152: Ronda de ajustes finos post-limpieza (consistencia + reglas de negocio)

**🐛 Bug: al guardar cambios en la OT volvía siempre a "Datos de Cliente".** `guardarOrden()` con "Guardar"/"Guardar Cambios" (`mantener=true`) recarga la orden llamando a `editarOrden()`, y esa función siempre resetea la pestaña activa a `'cliente'`. Ahora se guarda la pestaña en la que estaba el usuario antes de recargar y se restaura después — si guardó estando en "Avería", se queda en "Avería".

**🐛 Bug: la tarjeta celeste de "Datos de Cliente" dejaba una franja vacía en otras pestañas.** Ya estaba parcialmente arreglado en v2.150, pero la primera corrección fue demasiado estricta y hacía desaparecer "Contacto y Dirección" y "Otros Contactos" también. Quedó bien: ese div externo se oculta solo cuando la pestaña activa es alguna *fuera* del grupo Cliente/Contacto/Otros Contactos.

**Consistencia visual de los 7 buscadores de la OT** (Cliente, Contacto, Dirección ×3, Modelo, buscador de "Otros Contactos"): se comparó cada uno contra "Buscar y Seleccionar Cliente" como referencia y se corrigieron las diferencias reales que quedaban:
- Las etiquetas de "Buscar Contacto"/"Buscar Dirección" heredaban `font-size:9px` + mayúsculas de la clase `.of-f label` (por estar dentro de un contenedor `.of-f`) — se les puso estilo explícito idéntico al de "Buscar Cliente" (tamaño, color, ícono).
- Los inputs de esos mismos buscadores no tenían `padding`/`border`/`fontSize`/`line-height`/`box-sizing` explícitos, dependiendo de qué clase CSS ganara la pulseada — se explicitaron los 7 para que el alto sea idéntico al de un input normal, sin ambigüedad.
- El fondo celeste (`#E0F2FE`) que indica "ya enlazado al catálogo" solo lo tenían "Buscar Cliente" y "Buscar Modelo" — se extendió a los 7.
- Se agregó un espaciador de 13px en "Contacto"/"Fono Contacto" para que su input calce con el de "Buscar Contacto" (que quedó con etiqueta más grande que sus vecinos de fila).

**🐛 Bug: la fila de "Otros Contactos" (Nombre/Email/Fono/Cargo) quedó forzada a 4 columnas en una sola línea**, muy angosta — arrastre de un ajuste de ancho de sesiones anteriores. Se volvió a 2×2 (Contacto+Email / Fono+Cargo), dejando más espacio a los botones Editar/Registrar/Quitar que van junto a Cargo. (Cotizaciones.jsx no se vio afectado, nunca tuvo ese grid forzado.)

**Reglas mínimas antes de "Registrar" en un catálogo** (se creaban registros con una sola letra):
- Dirección: mínimo 5 caracteres.
- Contacto: mínimo 3 caracteres en el nombre.
- Equipo: ahora solo el campo "Equipo" es obligatorio (mínimo 2 caracteres) — Marca y Modelo quedaron opcionales, tanto en el mantenedor como al registrar desde la OT.
- Aplicado en los 3 niveles de cada uno: el buscador (OT/Cotización), el mantenedor propio, y el backend como respaldo.

**Duplicados de Dirección: detección más laxa.** Antes exigía que Dirección **+ Ciudad + Comuna** coincidieran exactamente para enlazar en vez de crear otra; ahora alcanza con que el texto de la Dirección sea igual (ciudad/comuna pueden venir vacías o distintas en esa carga puntual).

**Aviso de "parecidos" antes de crear.** Al tocar "Registrar" en Contacto, Dirección o Equipo, si hay coincidencias *parecidas* (no exactas — esas ya se enlazan solas) se muestra un `confirm()` con la lista y se puede cancelar para ir a elegir uno del buscador en vez de crear un duplicado con otro nombre/dirección.

**Verificación:** `npm run build` OK después de cada cambio.

**⚠️ Nada de esto se subió a git ni se pusheó** (branches `main`/`deploy/cloud` intactos) — todo el trabajo de contactos/direcciones/pestañas/limpieza/ajustes de esta sesión vive solo en el checkout local y solo en MySQL local. Antes de deployar hace falta: portar `contactos.js`/`direcciones.js` a sintaxis Postgres, correr el `CREATE TABLE`/`ALTER TABLE`/`DROP` equivalente en Neon, y decidir si el rediseño en pestañas de la OT también se lleva a Cotización (sigue pendiente, ver v2.149).

### v2.153: Datos del Equipo y Otros Contactos — tamaños/alineación, y regla global "el buscador es solo buscador"

**🐛 Bug: botones de Equipo con tamaño y alineación distinta al resto.** En `OrdenFormEquipo.jsx`, "Registrar"/"Editar" vivían en una columna de un grid de 3 (`.of-r3`), y al no tener `justify-self` se estiraban para llenar toda la columna (mucho más anchos que los mismos botones en Cliente/Contacto/Dirección, que viven en filas `flex`). Además el label estaba adentro del mismo bloque que el input, así que alinear por `alignSelf:'end'` no calzaba con la fila real del input. Se restructuró para que "Buscar por Modelo" siga el mismo patrón que el resto: label en su propia línea, y el input + el botón como hermanos directos en un `flex` con `alignItems:'center'` — misma jerarquía que ya usan Dirección/Contacto, mismo resultado visual.

**🐛 Bug: en Datos del Equipo aparecían "Registrar" y "Editar" a la vez.** Estaban condicionados por `&&` independientes en vez de un `if/else` — cuando el equipo ya existía en el mantenedor, se mostraban los dos botones juntos. Ahora es mutuamente excluyente: Editar si ya existe, Registrar si no.

**Otros Contactos — la dirección de cada contacto ahora se puede quitar por separado.** Antes solo tenía Registrar/Editar; se agregó un botón "Quitar" propio para la dirección de esa fila (limpia `direccion/ciudad/comuna/direccionId` sin tocar el resto del contacto). Y al revés: si se quita el *contacto* de una fila que ya tiene una dirección enlazada, la dirección **ya no se borra** — solo se limpian nombre/email/fono/cargo/contactoId, la fila y su dirección quedan. Si la fila no tenía dirección, "Quitar" sigue eliminando la fila entera como antes.

**🐛 Bug: el buscador de dirección de "Otros Contactos" mostraba la dirección de otra fila.** `busquedaDireccionExtra` es un solo estado compartido por todas las filas (no uno por fila). Al agregar un contacto nuevo, agregar una fila manual, o cambiar de fila desde el resumen, no se limpiaba — quedaba mostrando texto de la fila anterior aunque la fila actual no tuviera ninguna dirección elegida. Ahora se limpia en los tres casos.

**Botones de "Otros Contactos" normalizados y reubicados.** Editar/Registrar/Quitar del contacto (antes con fondo tenue y borde, tamaño distinto al resto) pasaron al mismo estilo sólido compacto que ya usa toda la OT, y se movieron junto al buscador de arriba ("Buscar un contacto existente para agregarlo"), aplicándose a la fila actualmente activa — en vez de vivir pegados al campo Cargo de cada fila, donde achicaban ese input.

**Anchos de input parejos con el resto de la OT.** Los inputs de Contacto/Email/Fono/Cargo en cada fila de "Otros Contactos" quedaron al 66% de su columna (≈33% del ancho total, igual que el resto de los campos de la OT) — antes ocupaban el 100% de su columna en la grilla de 2, más grandes que en cualquier otra sección.

**Cambio de criterio (aplicado a todos los buscadores de la OT, sin excepción): "el buscador es solo buscador".** Hasta ahora, al elegir algo del dropdown, el input de búsqueda se quedaba mostrando el texto elegido (con fondo celeste). Se decidió que el buscador debe quedar siempre vacío después de elegir — listo para una nueva búsqueda — y que el fondo celeste (`#E0F2FE`) siga siendo el único indicador de "hay algo enlazado" (ese fondo ya dependía del ID, no del texto, así que no hubo que tocarlo, solo dejar de rellenar el texto). Aplicado en Buscar Cliente, Buscar Contacto, Buscar Dirección (×2), Buscar por Modelo, y los dos buscadores de "Otros Contactos". Se encontraron y limpiaron además ~9 puntos en `editarOrden`/`verOrden` (`OrdenTrabajo.jsx`) que repoblaban "Buscar Cliente" con la razón social cada vez que se abría una OT guardada para editar/ver — por eso el nombre seguía viéndose en el buscador aunque la selección desde el dropdown ya estuviera arreglada.

**Se sacaron los badges "✓ Seleccionado"** que quedaban junto al buscador de Cliente (en las dos variantes: cliente fijo/badge y cliente buscado) — redundantes con el criterio anterior; se mantiene la advertencia "⚠️ Cliente desactivado" porque es información que sí hace falta.

**Se quitó el botón "Ver" (ícono de ojo) en Datos de Cliente y Datos del Equipo**, junto con sus modales de detalle de solo lectura y el código que ya no se usaba (`mostrarDetalleCliente`/`mostrarDetalleEquipo`, el snapshot de equipo que solo alimentaba ese modal, el import de `Eye` en `OrdenFormEquipo.jsx`).

**Decisión de negocio (sin cambio de código): qué debe estar registrado en el mantenedor para guardar una OT.** Se revisó y quedó así a propósito: **Cliente** sigue siendo obligatorio (debe existir en el mantenedor de Clientes, `guardarOrden()` lo valida) porque es la entidad sobre la que se organiza el negocio (reportes, historial, facturación). **Contacto, Dirección, Otros Contactos y Equipo** siguen sin esa exigencia — se pueden escribir a mano y guardar la OT sin registrarlos, porque son datos de apoyo de esa OT puntual, no algo que el negocio necesite agrupar como unidad.

**Archivos:** `frontend/src/components/ordenes/OrdenFormEquipo.jsx`, `OrdenFormCliente.jsx`, `frontend/src/pages/OrdenTrabajo.jsx`.

**Verificación:** `npm run build` OK después de cada cambio.

**⚠️ Igual que v2.152: nada de esto está subido a git ni pusheado.**

### v2.154: Otros Contactos — reusar la fila vacía en vez de crear una nueva

**🐛 Bug: al quitar el contacto de una fila (queda solo con dirección), buscar uno nuevo creaba otra fila en vez de completar esa misma.** `agregarContactoDesdeBusqueda` siempre agregaba al final del array. Ahora, si la fila activa (la que está expandida) no tiene nombre, se completa esa misma fila en vez de crear una nueva — no vuelve a asignar la dirección que ya tenía.

**Se dejó de mostrar la grilla vacía de Nombre/Email/Fono/Cargo cuando la fila no tiene contacto.** En su lugar, esa fila muestra su propio "Buscar Contacto" (mismo patrón que "Buscar Dirección" ya tenía: label + input + dropdown), para elegir el contacto ahí mismo sin tener que ir al buscador de arriba. El buscador de arriba ("Buscar un contacto existente para agregarlo...") queda reservado para agregar una fila completamente nueva — se oculta mientras la fila activa está en este estado "solo dirección", para no tener dos buscadores iguales visibles a la vez.

**Verificado (sin cambio de código):** en el PDF de la OT (`ordenServicioDoc.js`) ya estaba implementado que "Datos de Cliente" siempre muestra Dirección/Ciudad-Comuna del cliente, y la sección "Contacto" solo muestra la Dirección/Ciudad-Comuna del contacto si es distinta a la del cliente (comparación normalizada, sin mayúsculas/espacios) — evita repetir la misma dirección dos veces. "Otros Contactos" no se tocó, sigue mostrando su dirección inline siempre.

**Archivo:** `frontend/src/components/ordenes/OrdenFormCliente.jsx`.

**Verificación:** `npm run build` OK.

**⚠️ Igual que v2.152/v2.153: nada de esto está subido a git ni pusheado.**

### v2.155: Otros Contactos — "Buscar Contacto" pasa a ser permanente en la fila (ajusta v2.154)

**Cambio sobre lo hecho en v2.154:** ahí "Buscar Contacto" dentro de la fila solo aparecía mientras la fila no tenía contacto (se ocultaba al elegir uno, mostrando solo la grilla Nombre/Email/Fono/Cargo). Ahora queda visible siempre que la fila esté expandida, tenga o no contacto ya asignado — mismo patrón que "Buscar Dirección" en esa misma fila, que ya funcionaba así. Se le movieron los botones Editar/Registrar/Quitar (antes vivían en el buscador de arriba).

**El buscador de arriba ("Buscar un contacto existente para agregarlo...") ahora se oculta cada vez que hay una fila expandida**, no solo cuando esa fila está vacía — evita mostrar dos buscadores de contacto idénticos (mismo estado compartido) al mismo tiempo. Sus botones Editar/Registrar/Quitar, que ya no se iban a mostrar nunca en ese estado, se sacaron.

**Color de fondo:** después de varias vueltas probando distintos criterios (celeste solo si hay contacto enlazado, gris fijo, etc.), quedó simple: fondo celeste fijo siempre en este buscador, sin condición.

**Archivo:** `frontend/src/components/ordenes/OrdenFormCliente.jsx`.

**Verificación:** `npm run build` OK.

**⚠️ Igual que v2.152/v2.153/v2.154: nada de esto está subido a git ni pusheado.**

**Nota post-push (2026-09-25):** todo lo de v2.147 a v2.155 se subió a `main` (no a `deploy/cloud`). Para replicar el esquema de MySQL en cualquier otra base (por ejemplo la de casa), correr `backend/migracion_2026-09-25_contactos_direcciones.sql` — crea las tablas `contactos`/`direcciones`, agrega las columnas `contacto_id`/`direccion_id`/etc. en `ordenes_trabajo` y `cotizaciones`, y borra `clientes_contactos`/`clientes_direcciones`/las 7 columnas `contacto_*` de `clientes`. Antes de deployar a `deploy/cloud` sigue faltando portar `contactos.js`/`direcciones.js` a sintaxis Postgres y correr el equivalente en Neon.

---

## Fecha: 2026-09-23

### v2.144: Cotización PDF — recuadro de folio y datos bancarios

**Cambios:** en el PDF de Cotización, el recuadro superior derecho ahora muestra solo "N° {folio}" (se sacó la palabra "Folio") con letra más grande (`7.5pt` → `12pt`); "HLS Soluciones E.I.R.L." se agrandó (`6.5pt` → `8pt`) y el RUT de la empresa quedó en negrita. El texto de "Datos Bancarios" al pie también se agrandó (`7.5pt` → `9pt`, igual al resto del documento).

**Archivo:** `cotizacionDoc.js`.

**Verificación:** `npm run build` OK.

### v2.146: Cotización PDF — "Condición/Emisión/Válido hasta" movidos junto a "Total"

**Cambio:** "Condición", "Emisión" y "Válido hasta" se sacaron de la sección "Ejecutivo y Condiciones" (que ahora se llama solo "Ejecutivo") y se movieron al pie de la tabla de ítems, al costado izquierdo, a la altura de "Total" — mismo estilo de etiqueta/valor que tenían antes, ahora en 3 columnas debajo del texto de condiciones legales.

**Archivo:** `cotizacionDoc.js`.

**Verificación:** `npm run build` OK.

### v2.145: Cotización PDF — "Email" en su propia línea dentro de "Datos Bancarios"

**Cambio:** se agregó un salto de línea antes de "Email:" en el texto de "Datos Bancarios", para que quede en su propia línea en vez de seguir corrido después del titular de la cuenta.

**Archivo:** `cotizacionDoc.js`.

**Verificación:** `npm run build` OK.

### v2.143: Ciudad y Comuna del contacto principal se perdían al usar "Hacer principal"

**Problema:** al promover un contacto adicional a principal (botón "Hacer principal" en "Editar Cliente"), su Ciudad y Comuna desaparecían tanto en la ficha del cliente como al reflejarse en la OT.

**Causa:** la tabla `clientes` nunca tuvo columnas `contacto_ciudad`/`contacto_comuna` — el backend las descartaba en cada `POST`/`PUT` aunque el frontend (`ClienteFormulario.jsx`) sí las enviaba. No era un problema de la OT sino de guardado real en la base.

**Solución:** se agregaron las columnas `contacto_ciudad` y `contacto_comuna` a `clientes` (local vía `ALTER TABLE`, y `crear_tablas.sql` para instalaciones nuevas) y se actualizó `backend/routes/clientes.js` (`POST`/`PUT`) para persistirlas. De paso, `armarContactos()` en `OrdenFormCliente.jsx` (que compara el cliente antes/después del guardado) ahora también arma esos dos campos para el principal, así que cuando el ex-principal baja a "Otros Contactos" de la OT ya no le hardcodea `ciudad`/`comuna` en vacío. También se agregaron Ciudad y Comuna al popup de detalle de "Otros Contactos" en `ClienteFormulario.jsx`, que no las mostraba.

**Pendiente:** aplicar el mismo `ALTER TABLE` en Neon y el equivalente Postgres en la rama `deploy/cloud` antes de que este cambio llegue a producción (instrucciones abajo).

**Archivos:** `backend/crear_tablas.sql`, `backend/routes/clientes.js`, `OrdenFormCliente.jsx`, `ClienteFormulario.jsx`.

**Verificación:** `npm run build` OK. `ALTER TABLE` corrido en MySQL local.

### v2.142: Editar Cliente — "Editar" sobre un contacto puntual permitía saltar a editar otros

**Problema:** al pinchar "Editar" sobre "Contacto 2" en el popup de detalle, el modal de "Contactos Adicionales" abría la lista completa colapsada — había que volver a buscar el chip correcto, y de paso quedaba disponible editar "Contacto 3" u otros desde ahí, cuando la intención era editar solo el elegido.

**Solución:** `ModalContactos.jsx` ahora acepta un prop `abrirIdx`; cuando viene seteado (se pasa desde `ClienteFormulario.jsx` al presionar "Editar"), el modal entra en un modo acotado a ese contacto: título "Editar Contacto N", sin el toggle/chips de los demás y sin "+ Agregar Contacto".

**Archivos:** `ClienteFormulario.jsx`, `ModalContactos.jsx`.

**Verificación:** `npm run build` OK.

### v2.141: OT — "Otros Contactos" se desvinculaba al corregir una letra del nombre

**Problema:** al editar un contacto adicional desde "Editar Cliente" (ej. corregir una letra del nombre) y guardar, ese contacto quedaba con el nombre viejo en la OT, desvinculado de la ficha del cliente (aparecía el botón "Registrar" como si no existiera en el cliente).

**Causa:** la reconciliación de "Otros Contactos" de la OT (`guardarEdicionCliente`) buscaba el contacto editado por nombre exacto contra la lista fresca del cliente; si el nombre cambiaba aunque fuera una letra, no encontraba match y dejaba el contacto tal cual estaba antes (con el nombre viejo).

**Solución:** se agregó un respaldo por posición (`contactosExtraAntes`/`contactosExtraDespues`), igual al que ya usan las direcciones extra, para que un cambio de nombre actualice el contacto en vez de dejarlo huérfano.

**Archivo:** `OrdenFormCliente.jsx`.

**Verificación:** `npm run build` OK.

### v2.140: OT — "Buscar Contacto" con el mismo color que "Contacto" de al lado

**Problema:** la etiqueta y el texto tipeado en "Buscar Contacto" se veían igual (mismo gris/negro) que el campo "Contacto" justo al lado, prestándose a confusión por el nombre similar.

**Solución:** la etiqueta "Buscar Contacto" ahora se ve en `var(--primary)` (azul) y el texto que se escribe en el input en verde-teal `#0D9488` y negrita, bien diferenciados del resto de los campos.

**Archivo:** `OrdenFormCliente.jsx`.

**Verificación:** `npm run build` OK.

### v2.139: OT — punto de color en "Adjunto" e "Información Interna" cuando tienen contenido

**Cambio:** en el formulario de la OT, los encabezados colapsables "Adjunto" e "Información Interna" ahora muestran un punto de color junto al título cuando hay un archivo adjunto o texto cargado, para saber que tienen contenido sin necesidad de desplegarlos. El punto usa el mismo color de cada sección (azul para Adjunto, ámbar para Información Interna).

**Archivo:** `OrdenFormCliente.jsx`.

**Verificación:** `npm run build` OK.

### v2.138: OT — el nombre del técnico se mostraba todo en mayúsculas

**Problema:** el técnico asignado se guarda en mayúsculas (mismo criterio que otros campos), pero eso hacía que en la lista de OT, el formulario y el PDF apareciera como "JUAN PEREZ" en vez de "Juan Perez".

**Solución:** se agregó `capitalizarNombre` (`helpers.js`) que capitaliza cada palabra sin tocar cómo se guarda el dato, y se aplicó solo en los puntos donde se muestra: tabla y vista tarjeta de `OrdenLista.jsx`, el rótulo "Técnico:" del formulario en `OrdenTrabajo.jsx`, y la firma del técnico en el PDF (`ordenServicioDoc.js`).

**Archivos:** `helpers.js`, `OrdenLista.jsx`, `OrdenTrabajo.jsx`, `ordenServicioDoc.js`.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-22

### v2.137: OT y Cotización PDF — "Contactos adicionales" en negrita y con letra distinta al contacto principal

**Problema:** en ambos PDF, los "Contactos adicionales" se imprimían en negrita y con un tamaño de letra distinto al de los datos del contacto principal.

**Solución:** se igualaron `.extra-item .nom` y `.extra-item .det` al estilo de `.f .v` (datos del contacto principal): `font-size: 9pt`, `font-weight: 600` (sin negrita), en vez del `700`/tamaños dispares que tenían antes.

**Archivos:** `ordenServicioDoc.js`, `cotizacionDoc.js`.

**Verificación:** `npm run build` OK.

### v2.136: OT PDF — "Serie" y "Marca / Modelo" en orden invertido

**Cambio:** en la sección "Datos de Equipo" del PDF de la OT, "Marca / Modelo" ahora se muestra antes que "Serie" (antes era al revés).

**Archivo:** `ordenServicioDoc.js`.

**Verificación:** `npm run build` OK.

### v2.135: OT PDF — "Informe Técnico" se veía con letra más grande que "Observaciones"

**Problema:** en el PDF de la OT, el texto de la sección "Informe Técnico" se imprimía notoriamente más grande que "Observaciones", debiendo ser del mismo tamaño.

**Causa:** la sección "Informe Técnico" usa la clase `.txt-grande` (exclusiva de esa sección), que tenía `font-size: 11pt` fijo, mientras "Observaciones" usa `.txt` con `8.5pt`.

**Solución:** se bajó `.txt-grande` a `8.5pt`, igualando el tamaño de fuente entre ambas secciones. Se mantuvieron sin cambios `line-height` y `min-height` (solo afectan espaciado).

**Archivo:** `ordenServicioDoc.js`.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-21

### v2.134: Cotización — "Nueva Cotización" no era responsive en pantallas angostas

**Problema:** a diferencia de la OT, el formulario de "Nueva Cotización" no colapsaba a una columna en tablet/celular.

**Causa:** el contenedor de dos columnas (`.of-cols`, compartido con la OT) tenía un `style={{ gridTemplateColumns: '0.9fr 1.1fr' }}` puesto directo en el JSX de `Cotizaciones.jsx`, que pisaba la media query (`@media max-width:1100px`) que ya colapsa esa grilla a una columna en la OT — un inline style siempre gana por sobre una regla de CSS externa sin `!important`.

**Solución:** se sacó el inline style y se agregó la clase `.of-cols-cot` (mismo ratio 0.9fr/1.1fr a escritorio) en `OrdenTrabajo.css`, incluida en la misma media query que ya resuelve `.of-cols` para que vuelva a colapsar a una columna en pantallas angostas.

**Archivos:** `Cotizaciones.jsx`, `OrdenTrabajo.css`.

**Verificación:** `npm run build` OK.

### v2.132: OT y Cotización — "Buscar Contacto" perdía el contacto anterior y podía duplicar el nuevo

**Problema:** al elegir otro contacto como principal desde el buscador "Buscar Contacto" (OT y Cotización), solo se pisaban los 4 campos del principal — el contacto anterior se perdía en vez de bajar a "Otros Contactos", y si el elegido ya estaba en esa lista, quedaba duplicado (como principal y como adicional a la vez).

**Solución:** `seleccionarContactoBusqueda` ahora, al elegir un contacto: saca al elegido de "Otros Contactos" si ya estaba ahí (evita el duplicado), y agrega ahí al contacto anterior si tenía nombre (evita perderlo).

**Archivos:** `OrdenFormCliente.jsx`, `Cotizaciones.jsx`.

**Verificación:** `npm run build` OK.

### v2.133: OT — "Editar Cliente" no reconciliaba "Otros Contactos" al cambiar el principal

**Problema:** al usar "Hacer principal" (v2.130) desde "Editar Cliente" dentro de la OT, el campo "Contacto" de la OT sí cambiaba (fix v2.131), pero "Otros Contactos" no se enteraba: el contacto recién promovido quedaba duplicado ahí, y el que bajó de principal no aparecía.

**Causa:** el bloque que refresca "Otros Contactos" de la OT solo actualizaba en el lugar las filas que ya tenía (`prev.contactosExtra.map(...)`), sin quitar ni agregar filas. Además tenía un fallback "por posición" (igual que el de v2.131) que podía traer los datos de otra persona cuando el orden de la lista cambiaba justo por el intercambio de principal.

**Solución:** "Otros Contactos" de la OT ahora se reconcilia explícitamente: si alguno de sus contactos es el nuevo principal, se saca de la lista (ya quedó reflejado en "Contacto"); y si la OT seguía al principal del cliente y este cambió de persona, el que bajó se agrega a "Otros Contactos" (si no estaba ya ahí). Se sacó también el fallback por posición, tanto acá como en el bloque de "Contacto" (v2.131), por la misma razón. Verificado con una prueba aislada de la lógica (antes/después) reproduciendo el caso exacto reportado.

**Archivo:** `OrdenFormCliente.jsx`.

**Verificación:** `npm run build` OK.

### v2.130: Mantenedor de Cliente — botón "Hacer principal" en los contactos adicionales

**Problema:** el contacto principal de un cliente solo se podía editar en el lugar (cambiar nombre/email/fono/etc.), pero no había forma de que otro contacto ya cargado (uno de los "adicionales") pasara a ser el principal.

**Solución:** en el popup de detalle de cada contacto adicional (el que se abre al hacer clic en un chip "Contacto N"), se agregó el botón "Hacer principal" junto a "Editar"/"Eliminar". Al usarlo, intercambia los datos (nombre, email, fono, cargo, dirección, ciudad, comuna) entre ese contacto y el contacto principal del formulario — el principal anterior baja a la lista de adicionales. Es un cambio local del formulario, como editar cualquier campo: queda guardado recién al hacer clic en "Guardar Cambios", reusando el mismo mecanismo de guardado existente (sin backend nuevo, sin migración).

**Archivo:** `ClienteFormulario.jsx`.

**Verificación:** `npm run build` OK.

### v2.131: OT — al reasignar el contacto principal del cliente desde la OT, la OT no se enteraba

**Problema:** al editar el cliente desde dentro de la OT (botón "Editar Cliente") y usar "Hacer principal" (v2.130) para cambiar quién es el contacto principal, la OT no reflejaba el cambio — seguía mostrando el contacto anterior.

**Causa:** `guardarEdicionCliente` (`OrdenFormCliente.jsx`) sincroniza el contacto de la OT buscándolo **por nombre** en la lista actualizada del cliente. Como al usar "Hacer principal" el contacto desplazado no desaparece —pasa a ser un adicional—, la búsqueda lo seguía encontrando con sus mismos datos, y la OT nunca detectaba que el *rol* de principal había cambiado de persona.

**Solución:** si el contacto cargado en la OT era el principal del cliente antes del guardado, ahora sigue automáticamente al nuevo principal (aunque sea otra persona), en vez de seguir a esa persona en particular. Si la OT tenía cargado deliberadamente un contacto que no era el principal, el comportamiento no cambia.

**Archivo:** `OrdenFormCliente.jsx`.

**Verificación:** `npm run build` OK.

### v2.127: PDF de OT y Cotización — elegir el contacto principal del documento (efímero) + dirección condicional + grillas de 3 columnas

**Problema:** el bloque "Contacto" del PDF siempre mostraba el contacto guardado en la OT/Cotización; no había forma de que otro contacto (uno de los "adicionales") apareciera como principal en un documento puntual.

**Solución:** en `ModalOpcionesPDF.jsx` y `ModalOpcionesPDFCotizacion.jsx` se agregó un grupo "Contacto principal del documento" con un radio por cada contacto (el guardado en la BD viene preseleccionado). Es **efímero**: la elección vive en el estado del modal, se arma una copia de `orden`/`cot` recién al generar (nunca se muta el prop ni se persiste nada), y al reabrir el modal vuelve siempre al contacto guardado. El contacto que no queda elegido como principal pasa a "Contactos adicionales" con su checkbox, en vez de desaparecer — incluido el contacto principal original si fue desplazado, que ahora se lista con la dirección del cliente (antes no mostraba ninguna).

Si el contacto promovido tiene dirección/ciudad/comuna distinta a la del cliente, se agrega "Dirección Contacto" y "Ciudad - Comuna Contacto" al bloque "Contacto" del PDF (si es igual a la del cliente, no se repite). Para que estos campos extra no hicieran crecer el documento a una segunda hoja, "Datos de Cliente" y "Datos de Equipo" pasaron a grillas de 3 columnas (`.grid-3`, mismo patrón que ya usaba Cotización desde v2.120), y "Contacto" alterna entre 2 y 3 columnas según si se está mostrando la dirección extra o no (con 2 columnas se evita una fila casi vacía cuando no hay dirección que mostrar).

**Archivos:** `ModalOpcionesPDF.jsx`, `ModalOpcionesPDFCotizacion.jsx`, `ordenServicioDoc.js` (`resolverCiudad` ahora exportado), `cotizacionDoc.js`.

**Verificación:** `npm run build` OK. Probado renderizando HTML real con datos de prueba en Edge headless: contacto promovido con dirección distinta (se muestra, todo en 1 página), misma dirección que el cliente (se oculta), y sin dirección (vuelve a 2 columnas).

### v2.128: Mantenedor de Cliente — el contacto principal ya tiene su propia Dirección/Ciudad/Comuna

**Problema:** el contacto principal (el primero, fuera de "adicionales") no tenía campos propios de dirección — el código forzaba explícitamente que usara siempre la dirección del cliente, y nunca guardaba ciudad/comuna para él.

**Solución:** se agregaron los campos Dirección/Ciudad/Comuna a la sección "Datos del Contacto" de `ClienteFormulario.jsx`, igual que ya tienen los "Otros Contactos". No hizo falta ninguna migración: la tabla `clientes_contactos` ya tenía esas columnas desde v2.110 (usadas hasta ahora solo para los contactos adicionales); el contacto principal se sigue guardando como la primera fila de esa tabla, solo que ahora con su propia dirección en vez de copiar siempre la del cliente.

**Archivo:** `ClienteFormulario.jsx`.

**Verificación:** `npm run build` OK.

### v2.129: PDF de Cotización — ítems con SKU o Neto pero sin Detalle no se imprimían

**Problema:** al guardar una cotización se conserva cualquier ítem con SKU, Detalle o Neto cargado (fix de sesión anterior), pero el generador del PDF seguía filtrando solo por "Detalle" no vacío — un ítem guardado con SKU/Neto pero sin Detalle escrito quedaba invisible en el PDF aunque existiera en los datos.

**Solución:** el filtro de ítems en `generarHtmlCotizacion` pasó a usar el mismo criterio que el guardado (`Cotizaciones.jsx`): SKU, Detalle o Neto > 0.

**Archivo:** `cotizacionDoc.js`.

**Verificación:** `npm run build` OK.

### v2.126: PDF de OT — "Contactos adicionales" con tamaño de letra uniforme y más grande

El nombre del contacto (`.extra-item .nom`, 8pt) y el detalle —cargo, fono, email, dirección— (`.extra-item .det`, 7pt) se mostraban en tamaños distintos. Ambos pasaron a 9.5pt.

**Archivo:** `ordenServicioDoc.js`.

**Verificación:** `npm run build` OK.

### v2.125: OT — grilla de Contacto reordenada + espaciado vertical de campos más compacto en toda la app

**Problema 1:** en el formulario de la OT, "Buscar Contacto" vivía en su propia fila (grilla separada) por encima de los campos Contacto/Fono/Email/Cargo, cada uno en su propia fila también — 5 líneas apiladas con mucho espacio muerto entre la línea divisoria y el primer campo, y el label de "Buscar Contacto" (estilo inline distinto) no alineaba con los demás.

**Solución 1:** se fusionó "Buscar Contacto" dentro de la misma grilla que los otros 4 campos (nueva clase `.of-contacto-grid`, 3 columnas fijas incluso en mobile): fila 1 = Buscar Contacto / Contacto / Fono Contacto, fila 2 = Email Contacto / Cargo Contacto. El label de "Buscar Contacto" pasó a usar la clase `.of-f` (igual que los demás) para que su altura de fila coincida y los inputs queden alineados. También se redujo el espacio antes del bloque (línea divisoria + margen superior).

**Problema 2:** la grilla de "Datos de Equipo" (Equipo/Marca/Modelo/Serie/Nivel de Tinta/Contador, 2 filas de 3 campos) traía un `gap: '20px'` puesto directo en el `style` inline de `OrdenFormEquipo.jsx`, que pisaba el `gap` de la clase `.of-r3` — por eso no se veía el mismo espaciado compacto que el resto de las secciones.

**Solución 2:** se separó el `gap` en `columnGap`/`rowGap` ahí, y en la clase compartida `.of-form-grid` (usada en el resto de los campos de la OT y también en Cotizaciones, que reusa la misma hoja de estilos) el `gap: 20px` uniforme pasó a `column-gap: 20px` / `row-gap: 6px` — mantiene la separación horizontal entre campos de una misma fila, pero acerca las filas entre sí. Mismo ajuste en el breakpoint mobile (`gap: 10px` → `6px`).

**Archivos:** `OrdenFormCliente.jsx`, `OrdenFormEquipo.jsx`, `ordenes-componentes.css`.

**Verificación:** `npm run build` OK.

### v2.124: PDF de OT — secciones "Falla — Incidencia" e "Informe Técnico" más grandes

Se agrandaron específicamente estas dos secciones para que resalten más en el documento: letra de 8.5pt a 11pt, más interlineado, más padding en la tarjeta y `min-height` de 18mm en el bloque de texto (clases nuevas `.sec-grande`/`.txt-grande`, aplicadas solo en `seccionTexto()`). El resto de las secciones —incluida Observaciones, que sigue usando la clase base `.txt`— no se tocó, así que ahora se ve proporcionalmente más chica en comparación, aunque su tamaño absoluto no cambió.

**Archivo:** `ordenServicioDoc.js`.

**Verificación:** `npm run build` OK. Comparado visualmente contra el resto de secciones renderizando el HTML real con datos de prueba en Edge headless.

### v2.123: PDF de OT — el pie de página (firmas + texto legal) ahora queda al final de la hoja

**Problema:** el bloque de firmas ("Recibido conforme — Cliente" / "Técnico") y el texto legal de abajo quedaban pegados justo debajo de la última sección con contenido. Si la orden tenía poco texto (sin avería/actividad/observaciones largas), sobraba un espacio en blanco grande entre ese bloque y el borde inferior de la hoja.

**Solución:** `.page` pasó a `display: flex; flex-direction: column` y `.pie` a `margin-top: auto`, de modo que el bloque se empuja hasta el fondo de la hoja cuando hay espacio libre en una sola página, y sigue el flujo normal (sin superponerse) cuando el contenido ya llena o supera una página.

**Archivo:** `ordenServicioDoc.js`.

**Verificación:** `npm run build` OK. Probado renderizando el HTML real con datos de prueba en Edge headless.

### v2.122: PDF de Cotización — logo y encabezado del mismo alto que la OT

**Problema:** el logo de Cotización quedaba visiblemente más chico que el de la OT, y el cuadro "COTIZACIÓN + Folio + RUT + Razón Social" (equivalente al `brother-box` de la OT, pero con más líneas de texto) empujaba la fila del encabezado a ser más alta que la de la OT.

**Solución:** `.logo-hls` de Cotización pasó a 28mm×13.1mm (igual que la OT) y la columna del logo en `.enc` de 24mm a 28mm, para que no quedara recortado. El cuadro de folio se compactó (menos padding, tipografías más chicas) y se alineó abajo con `align-self: flex-end`, igual que el logo y el `brother-box` de la OT, para no forzar el alto de la fila.

**Archivo:** `cotizacionDoc.js`.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-15 (3)

### v2.121: PDF de la OT y Cotización — logo HLS nuevo, alineado con el de Brother

Se reemplazó el logo placeholder (SVG genérico) por el logo real de HLS que mandó el usuario. El archivo original traía mucho margen blanco invisible alrededor del isotipo (35% arriba, 28% abajo, asimétrico) — eso hacía que, aunque la caja del logo estuviera alineada abajo (`align-self: flex-end`, igual que `.brother-box` en la OT), el logo visualmente quedara más arriba que el de Brother. Se recortó el margen blanco de la imagen (queda el isotipo + texto "Soluciones Informáticas" ajustado al borde) y se achicó la caja del logo (OT: 38mm→28mm de ancho; Cotización: 32mm→24mm) para que el tamaño visual quede similar al anterior.

**Archivos:** `empresa.js` (`LOGO_HLS` nuevo, base64 embebido), `ordenServicioDoc.js` y `cotizacionDoc.js` (tamaño de caja + `align-self: flex-end` en `.logo-hls`).

**Verificación:** `npm run build` OK. Verificado visualmente con captura headless (Edge) antes de subir — logo nítido, mismo alto que el de Brother en la OT.

## Fecha: 2026-09-15 (2)

### v2.120: PDF de Cotización — más ítems por hoja + fix SKU largo que se cortaba

Dos problemas reportados juntos:

**SKU largo ocupaba 2 líneas y desperdiciaba espacio:** la columna SKU tenía 18mm con `overflow-wrap: anywhere` (corta letra por letra en cualquier punto, no siempre en el punto más compacto). Se ensanchó a 22mm y se le bajó el tamaño de fuente a 7.5pt con `word-break: break-all`, para que entre más texto por línea antes de tener que saltar.

**Muy pocos ítems entraban en una sola hoja:** medido imprimiendo a PDF real (no a ojo) con distintas cantidades de ítems, antes del ajuste entraban solo 6 ítems (si el Detalle es largo y ocupa 2 líneas) u 8 ítems (Detalle corto, 1 línea) antes de pasar a la página 2. La causa: v2.118 separó Cliente/Contacto/Ejecutivo en 3 tarjetas independientes (cada una con su propio margen/padding/borde), lo que dejaba muy poco alto disponible para la tabla de ítems.

Se apretó el espaciado sin cambiar el estilo visual: tarjetas de "Datos de Cliente" y "Ejecutivo y Condiciones" pasaron de 2 a 3 columnas (nueva clase `.grid-3`, 6 campos en 2 filas en vez de 3), logo del encabezado de 24mm a 19mm, menos padding/margen entre tarjetas (`.sec`, `.header-card`) y menos `row-gap` en la grilla de campos.

**Resultado medido después del ajuste:** 9 ítems (Detalle largo) / 13 ítems (Detalle corto) antes de pasar a la página 2 — un 50% más de capacidad, mismo diseño.

**Verificación:** `npm run build` OK. Medición de páginas hecha imprimiendo HTML real a PDF en modo headless (Edge) y contando páginas del PDF resultante, con datos de prueba variando la cantidad de ítems.

## Fecha: 2026-09-15 (1)

### v2.119: PDF de Cotización — modal de opciones para elegir qué contactos incluir, igual que la OT

El botón "PDF" de Cotizaciones (listado y formulario) generaba el documento directo, siempre con todos los contactos adicionales cargados. La OT en cambio abre un modal (`ModalOpcionesPDF.jsx`) que deja elegir qué incluir antes de imprimir. Se replicó el mismo patrón para Cotizaciones: nuevo `ModalOpcionesPDFCotizacion.jsx` (solo grupo "Contactos" — es lo único opcional que tiene el documento de Cotización; el contacto principal siempre se incluye, los extra son opt-in). `cotizacionDoc.js` exporta `contactosExtraDe(cot)` y `generarHtmlCotizacion(cot, opciones)` ahora filtra los contactos extra según lo marcado en el modal.

**Verificación:** `npm run build` OK. Probado en el navegador por el usuario (modal aparece desde listado y desde formulario, el PDF respeta la selección) — funcionando.

## Fecha: 2026-09-14 (17)

### v2.118: PDF de Cotización — Datos de Cliente / Contacto / Ejecutivo separados en tarjetas, igual que la OT

El fix anterior (v2.117) solo reordenó Email/Fono Contacto, pero Cliente, Contacto y Ejecutivo/Condiciones seguían todos en una sola tarjeta sin título — a diferencia de la OT, que los muestra en tarjetas `.sec` separadas con título (`h2`). Se agregó el helper `h2()` y el CSS `.sec h2` a `cotizacionDoc.js` (mismo estilo que `ordenServicioDoc.js`: barra izquierda azul, mayúsculas) y se dividió el bloque único en tres tarjetas: "Datos de Cliente", "Contacto" (con los Contactos adicionales debajo) y "Ejecutivo y Condiciones" (incluye la Glosa).

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (16)

### v2.117: PDF de Cotización — orden de Email/Fono Contacto igual que la OT

En el bloque de Contacto del PDF, Cotización mostraba Fono antes que Email; la OT muestra Email antes que Fono. Se reordenó en `cotizacionDoc.js` para que quede igual: Contacto, Cargo Contacto, Email Contacto, Fono Contacto.

**Nota aparte (no es cambio de código, es de proceso):** al mergear `main` a `deploy/cloud` para la v2.116 hubo conflicto real en `backend/routes/cotizaciones.js` — esa rama usa Postgres/Neon (placeholders `$1, $2...`) mientras que `main` usa MySQL (`mysql2`, placeholders `?`). Git dejó auto-mergeadas las listas de columnas pero no pudo resolver solo el `VALUES(...)`/`SET ...` con los placeholders numerados; se corrigió a mano recontando la posición de cada `$N` contra la lista de columnas/parámetros. Repositorio: `main` y `deploy/cloud` mantienen versiones paralelas de `backend/routes/*.js` (MySQL vs Postgres) — cualquier cambio futuro a una query en `main` necesita revisión manual de placeholders al mergear a `deploy/cloud`, no alcanza con el merge automático.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (15)

### v2.116: Otros Contactos en Cotizaciones (igual que en la OT) + fix crash al cerrar el formulario

Cotizaciones solo tenía el buscador de un único contacto (igual que el "Contacto" principal de la OT); no existía el equivalente a "Otros Contactos" de la OT (lista de contactos adicionales con selector de los ya registrados en el cliente, alta manual, chips resumen y botón "Registrar en el cliente"). Se replicó ese bloque completo en `Cotizaciones.jsx`, con el mismo patrón que `OrdenFormCliente.jsx`.

**Backend:** columna nueva `cotizaciones.contactos_extra` (TEXT, JSON — mismo formato que `ordenes_trabajo.contactos_extra`), agregada a `crear_tablas.sql` y a `scripts/migrar-columnas-faltantes.js`. `backend/routes/cotizaciones.js` la lee/guarda en GET (lista y detalle), POST y PUT.

**Frontend:** `cotizacionVacia()` suma `contactosExtra: []`; `cargarCotizacion` la parsea (`parseExtra`); el formulario tiene el mismo bloque colapsable "Otros Contactos" (verde, con chips "Contacto N") que la OT.

**PDF:** `cotizacionDoc.js` ahora también imprime "› Contactos adicionales" bajo los datos del cliente, igual que `ordenServicioDoc.js` (mismas clases `.sub`/`.extra-item`).

**Fix de paso:** `cerrarFormulario` en `Cotizaciones.jsx` llamaba a `setItemsResumenAbierto`/`setItemsManualVisibles`, dos setters que no existen en este archivo (quedaron de una versión anterior del patrón de ítems) — tiraban `ReferenceError` cada vez que se cerraba/cancelaba el formulario de una cotización. Se reemplazó por los setters reales (`setItemsColapsado` + los nuevos de contactos).

**Migración SQL:** ejecutada en MySQL/local vía `scripts/migrar-columnas-faltantes.js` y en Neon a mano por el usuario:
```sql
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS contactos_extra TEXT;
```

**Verificación:** `npm run build` OK. Probado en el navegador por el usuario (agregar contacto, guardar, PDF) — funcionando.

## Fecha: 2026-09-14 (14)

### v2.115: Mantenedor de Clientes — cliente nuevo no se veía tras crearlo

El listado de Clientes va ordenado por `id DESC` (el más nuevo siempre cae en la página 1), pero la página actual se guarda en `sessionStorage` (`usePaginaPersistente`) y solo se resetea a 1 cuando cambia un filtro — no al crear un cliente. Si el usuario estaba viendo otra página del listado al crear el cliente, el guardado funcionaba bien (el registro quedaba en la BD) pero el listado se refrescaba sin volver a la página 1, así que el cliente nuevo quedaba fuera de vista.

En `Clientes.jsx`, `guardarCliente` ahora llama `setPaginaActual(1)` cuando el guardado corresponde a un cliente nuevo (no al editar uno existente).

**Verificación:** `npm run build` OK. Confirmado con el usuario: el cliente sí existía en la BD (columna `fecha_creacion`) y no tenía filtros de búsqueda/RUT activos, por lo que la causa era la página persistida.

## Fecha: 2026-09-14 (13)

### v2.114: PDF de la OT — N° de orden como recuadro azul

El N° de orden, en el título "Orden de Servicio N° ...", era un texto simple en azul de 14pt. Ahora va dentro de un recuadro con fondo azul sólido (#0C4A8C, el mismo acento de toda la app) y letras blancas: la etiqueta "N°" chica y el número en 20pt (antes 14pt), para que resalte más al mirar el documento.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (12)

### v2.113: Técnico Asignado — badge en OT y título en el PDF

El badge "Técnico: ..." del formulario de OT mostraba siempre el nombre de la sesión actual (`tecnicoDeSesion()`), incluso al ver/editar una orden ya creada por otro técnico — el dato real (`tecnico_asignado`, cargado desde la BD en `nuevaOrden.tecnicoAsignado`) quedaba tapado. Ahora, en `OrdenTrabajo.jsx`, el badge usa `nuevaOrden.tecnicoAsignado` cuando hay una orden abierta (`ordenIdActual` seteado, modo Ver o Editar) y `tecnicoDeSesion()` solo al crear una OT nueva.

Además, en el PDF (`ordenServicioDoc.js`) la sección de equipo seguía tituládose "Datos de Equipo — Técnico Asignado" pese a que ese campo ya no se muestra ahí (se sacó antes, ver comentario en el código) — ahora dice solo "Datos de Equipo", ya que el técnico se ve abajo en el bloque "Técnico: [nombre]".

**Verificación:** revisión de código (badge usa `ordenIdActual`/`nuevaOrden.tecnicoAsignado`, que ya se cargan correctamente desde la BD al ver/editar; título del PDF sin el campo que ya no se muestra).

## Fecha: 2026-09-14 (11)

### v2.112: Sucursales / Direcciones adicionales — ocultas de momento

Con Ciudad/Comuna ya disponibles en Contactos adicionales (v2.110), "Sucursales/Direcciones" queda redundante: un contacto ya puede llevar su propia dirección completa. Se comentó (sin borrar) en los 4 lugares donde aparecía: sección "Sucursales/Direcciones" en `ClienteFormulario.jsx`, sección "Otras Direcciones / Sucursales" en `OrdenFormCliente.jsx`, el bloque "Direcciones adicionales" del PDF de la OT (`ordenServicioDoc.js`), y su checklist correspondiente en `ModalOpcionesPDF.jsx`. Toda la lógica de estado (`sucursales`, `direccionesExtra`, etc.) queda intacta, solo se ocultó el JSX visible — fácil de reactivar sacando el `{false && (...)}` que envuelve cada bloque.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (10)

### v2.110: Campos Ciudad y Comuna en Contactos adicionales

Los contactos adicionales (de un Cliente y los "Otros Contactos" de una OT) no tenían Ciudad/Comuna propios — a diferencia de las Direcciones adicionales, que sí. Se agregaron ambos campos en toda la cadena: `clientes_contactos` (columnas nuevas), `ModalContactos.jsx` y `OrdenFormCliente.jsx` (inputs + todas las funciones que arman/parsean/sincronizan el contacto: `agregarContacto`, alta manual, `registrarContactoEnCliente`, el refresco automático cuando cambia la ficha del cliente), `ClienteFormulario.jsx` (parseo al editar) y el PDF de la OT (`contactoExtraHtml` en `ordenServicioDoc.js`, junto con Dirección).

El contacto **principal** (el primero, fuera de "adicionales") sigue sin campo propio — usa la dirección/ciudad/comuna del cliente, como ya era.

**Migración SQL:** MySQL/local ejecutada vía `scripts/migrar-columnas-faltantes.js`; Neon ejecutada a mano por el usuario:
```sql
ALTER TABLE clientes_contactos ADD COLUMN IF NOT EXISTS ciudad VARCHAR(100);
ALTER TABLE clientes_contactos ADD COLUMN IF NOT EXISTS comuna VARCHAR(100);
```

**Verificación:** `npm run build` OK. Probado por API (POST y PUT) contra el backend local antes de pushear: el campo `contactos` persiste ciudad/comuna en ambos casos. Nota: al momento de este commit los campos quedaron ocultos en pantalla por v2.112 — ver esa entrada.

## Fecha: 2026-09-14 (9)

### v2.109: PDF de la OT — negrita de Direcciones/Contactos adicionales no se notaba (color muy claro)

El fix anterior (v2.108) puso `font-weight: 700` en `.det`, pero el color seguía siendo el gris claro original (`#6B7280`) — a 7pt y en gris, la negrita casi no se distingue al lado del negro del resto de la línea. Se cambió el color a `#111827` (el mismo tono oscuro que usan `.f .v` y `.folio .v` para datos "fuertes"), así el teléfono y el resto de los campos de Contactos adicionales se ven claramente en negrita.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (8)

### v2.108: PDF de la OT — fix comuna faltante y negrita en Direcciones/Contactos adicionales

En `direccionExtraHtml` la línea se armaba con `d.ciudad || d.comuna` — mostraba una u otra, nunca las dos. Ahora se muestran ambas cuando están cargadas. Además, el teléfono (Direcciones adicionales) y todos los campos (Contactos adicionales) usaban la clase `.det`, sin negrita, a diferencia del resto de la línea (`.nom`, negrita). Se agregó `font-weight: 700` a `.det` para que quede consistente.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (7)

### v2.105: Cotizaciones — columna Ítems más ancha + Detalle un poco más alto

Proporción entre "Datos del Cliente/Ejecutivo" e "Ítems" pasa de `0.65fr/1.35fr` a `0.9fr/1.1fr` (Ítems apenas por encima de la mitad). Se agregó `minWidth: 0` a ambas columnas para que la proporción `fr` se respete de verdad — sin eso el navegador no achicaba la columna izquierda más allá del ancho mínimo de sus campos internos. El textarea de "Detalle" del ítem sube de 26px a 40px de alto.

**Verificación:** `npm run build` OK.

### v2.106: Cotizaciones — 3 condiciones de pago nuevas

Se agregaron "Contra entrega", "Transferencia previa" y "Orden de compra 30 días" al select de Condición, junto a las 4 que ya había.

**Verificación:** `npm run build` OK.

### v2.107: Cotizaciones — ítems: sacado "Ver todos" y las burbujas, ahora se ven todos por defecto

El manejo de ítems múltiples usaba chips por ítem + botón "Ver todos" para elegir cuál mostrar; al agregar un ítem nuevo el criterio era mostrar solo ese (tapando los demás), lo que resultaba confuso. Se simplificó: ahora todos los ítems se muestran siempre, "Agregar ítem" agrega uno más a la lista visible, y queda un solo botón toggle "Ver menos"/"Ver más" que colapsa a mostrar solo el Ítem 1 cuando se quiere ahorrar espacio.

**Fix en el mismo cambio:** el refactor dejó dos llamadas viejas a los setters eliminados (`setItemsResumenAbierto`/`setItemsManualVisibles`) en `abrirNueva` y `cargarCotizacion`, lo que rompía "Nueva Cotización" y "Editar" (no abrían el formulario). Corregido reemplazándolas por el nuevo `setItemsColapsado(false)`.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (6)

### v2.104: PDF de la OT — orden Teléfono/Email Cliente invertido

En "Datos de Cliente" quedaban Email Cliente y Teléfono en ese orden; se invirtió a Teléfono primero, Email Cliente después.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (5)

### v2.103: fix — el cursor se iba al final al editar en medio de un texto (todos los campos en mayúsculas)

En `upperInput` (helpers.js), usado por todos los campos que se pasan a mayúsculas en vivo (nombre, dirección, cargo, etc. en Clientes, OT y Cotizaciones), la posición del cursor se leía **después** de reasignar `el.value` — pero asignar `.value` en un input ya mueve el cursor al final por sí solo, así que la "restauración" del caret nunca restauraba nada: siempre terminaba en el final. Se movió la lectura de `selectionStart` a **antes** de la reasignación. Se revisó el resto del proyecto (`selectionStart`, `setSelectionRange`, `caret`) y no hay otro lugar con este patrón; `formatearRutInput` (RUT) no toca el cursor directamente, es solo transformación de string.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (4)

### v2.102: Cotizaciones - Detalle del ítem al lado de los demás campos + columna Ítems más ancha

**Detalle:** pasa de estar en una fila propia (textarea de 2 líneas) a compartir la fila con SKU/Cant./Neto/Descuento/Total, después de Total, ocupando el espacio que sobra. La fila se alinea por abajo (`alignItems: flex-end`) y el textarea baja su alto a una sola línea para no desentonar con los demás inputs.

**Columnas:** "Ítems" (derecha) pasa a ser más ancho que "Datos del Cliente/Ejecutivo" (izquierda) — antes 50/50, ahora `1.35fr/0.65fr`, solo en Cotizaciones (no toca la clase compartida con la OT).

**Verificación:** `npm run build` OK.

### v2.101: fix — numeración de "Contactos Adicionales" no consideraba al contacto principal

En la ficha de Cliente y en "Otros Contactos" de la OT, el primer contacto de la lista de adicionales se etiquetaba "Contacto 1", igual que el contacto principal (que ya ocupa ese número en la vista). Se corrigió a "Contacto 2" en adelante, en los 4 lugares donde se muestra: chip colapsado, header de la tarjeta expandida, label del campo y el mensaje de confirmación al eliminar — tanto en `ModalContactos.jsx` (Cliente) como en `OrdenFormCliente.jsx` (OT).

**Verificación:** `npm run build` OK.

### v2.100: botón "Guardar" (sin salir) también para Cliente nuevo

El botón que guarda y se queda en el formulario ("Guardar Cambios") ya existía en `ClienteFormulario.jsx`, pero solo se mostraba editando un cliente existente. Ahora también aparece al crear uno nuevo (etiqueta "Guardar"), reutilizando la misma lógica de `guardarCliente` que ya soportaba mantenerse abierto — mismo criterio que la OT.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (3)

### v2.99: PDF de la OT — Cliente y Contacto en cuadros separados

El bloque "Datos de Cliente — Contacto" mezclaba ambos en la misma tarjeta. Se separó en dos `<section class="sec">` (mismo estilo de cuadro con borde/sombra que ya usan las demás secciones del PDF): "Datos de Cliente" (Cliente, RUT, Dirección, Ciudad-Comuna, Email Cliente, Teléfono, + Direcciones adicionales) y "Contacto" (Contacto, Cargo Contacto, Email Contacto, Fono Contacto, + Contactos adicionales).

**Verificación:** `npm run build` OK.

### v2.98: PDF de la OT — número de orden más grande

El "N° X" del título quedaba más chico (11pt) que el resto del encabezado "Orden de Servicio" (15pt). Se subió a 14pt.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14 (2)

### v2.97: fix — Insumos en la OT con fondo blanco en vez del celeste de Datos del Equipo

`OrdenFormInsumos.jsx` tenía `background:'white'` fijo en vez de la clase `of-sec primary` que usa el resto de la columna (Datos del Equipo), quedando visualmente distinto sin motivo.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-14

### v2.96: punto indicador de OT asociada en el mantenedor de Cotizaciones

Mismo criterio que v2.90 pero al revés: la OT ya mostraba un punto magenta (color del módulo Cotizaciones) cuando tenía cotizaciones asociadas; ahora Cotizaciones muestra un punto naranja (`#FF9800`, color del módulo Orden de Trabajo) cuando la cotización tiene una OT asociada (`orden_id`). No hizo falta tocar el backend: `orden_id`/`orden_numero` ya venían en `GET /api/cotizaciones`.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-10 (3)

### v2.95: reorden y estilo de la fila de botones de "Ítems" en Cotizaciones

Varios ajustes seguidos sobre la sección "Ítems" del formulario de Cotización:

- **Orden**: antes se veía primero la tarjeta del Ítem 1 y recién abajo los botones ("N ítems más — Ver", "Ver todos", chips) y "Agregar ítem" quedaba al final de todo. Ahora arriba de todo va una sola fila con **Agregar ítem, Ver más/Ver menos y Ver todos**; debajo, si el resumen está abierto, la fila de chips por ítem; y al final la tarjeta del ítem abierto.
- **"Ver todos"** pasó de chip (`<span>`, píldora) a `<button>` con el mismo estilo cuadrado-redondeado que "Ver más" (antes, al ponerle el mismo `style`, seguía viéndose distinto por ser una etiqueta distinta — cada tag trae su propio default del navegador). Ahora es visible siempre que haya más de un ítem (antes solo aparecía después de tocar "Ver más"); si se activa sin haber abierto el resumen, lo abre también para mostrar la fila de chips.
- Se probó limitar "Ver todos" a abrir como máximo 3 tarjetas a la vez (mismo criterio que "Cotizaciones Asociadas" de la OT, para no empujar los botones de Guardar/Cancelar fuera de pantalla) — **revertido a pedido**: sigue abriendo todas las tarjetas, sin tope.
- La fila de botones quedó dentro de una caja (fondo gris claro `#f8fafc`, borde y esquinas redondeadas) para que se vea más ordenada, con más separación entre botones y respecto del título "Ítems".
- Cada botón tiene su color: **Agregar ítem** verde (`--success`), **Ver más/menos** azul (`--primary`), **Ver todos** verde azulado (`--secondary`) — misma forma, tamaño y tipografía en los tres.
- Fix de paso: borrar un ítem (✕ del chip o tacho de la tarjeta) no pedía confirmación, a diferencia de Sucursales/Direcciones/Contactos/Cotización que sí. Ahora `quitarItem` pregunta "¿Eliminar el Ítem N?" antes de borrar, en los dos puntos de entrada.

**Verificación:** `npm run build` OK.

### v2.94: los chips de Direcciones/Sucursales y de "Otros Contactos" (OT) muestran "Sucursal N" / "Dirección N" / "Contacto N"

Mismo criterio que v2.92 en los ítems de la Cotización: los chips del resumen colapsable mostraban el texto de la dirección o el nombre del contacto, lo que llenaba la pantalla. Ahora muestran solo "Sucursal 1", "Dirección 1", "Contacto 1", etc.; el contenido se ve al abrir la tarjeta. Afecta:

- **Ficha de Cliente** (`ClienteFormulario.jsx`): chips de Sucursales.
- **Formulario de OT** (`OrdenFormCliente.jsx`): chips de "Otras Direcciones / Sucursales" y de "Otros Contactos".

En "Contactos Adicionales" del Cliente (`ModalContactos.jsx` y la lista preview de `ClienteFormulario.jsx`) se probaron más cambios (botón Eliminar, confirm) que terminaron revertidos a pedido; de ahí solo queda la etiqueta, igual que en los demás: el chip dice "Contacto 1", "Contacto 2"… en vez del nombre/cargo. El resto del comportamiento (Eliminar solo con más de un contacto, Guardar/Cancelar) sigue exactamente como estaba antes de esta sesión.

**Verificación:** `npm run build` OK.

### v2.93: fix - borrar el último ítem de la Cotización rompía el formulario

`quitarItem` podía dejar `items` vacío (al borrar el único ítem, o el Ítem 1 cuando era el último visible); el render siempre intenta mostrar `items[0]`, así que quedaba `undefined` y `renderItemCard` tiraba error. Ahora: al borrar el último ítem se repone uno vacío, `renderItemCard` ignora un ítem `undefined`, y la lista de tarjetas visibles descarta índices fuera de rango.

**Verificación:** `npm run build` OK.

### v2.92: los chips de ítems de la Cotización muestran "Ítem N", no el detalle

En el resumen de ítems de la Cotización, cada chip mostraba el texto del Detalle (o el SKU), que con detalles largos llenaba la pantalla. Ahora el chip siempre dice "Ítem 1", "Ítem 2", etc.; el contenido se ve al abrir la tarjeta del ítem.

**Verificación:** `npm run build` OK.

### v2.91: "Cotizaciones Asociadas" de la OT muestra máx. 3 chips + "Ver N más"

El bloque expandido listaba todas las cotizaciones de la OT de una vez (con 50 asociadas, 50 chips). Ahora muestra como máximo 3 y, si hay más, un botón "Ver N más" / "Ver menos" para el resto. Se colapsa solo al cerrar el bloque o al cambiar de orden.

**Verificación:** `npm run build` OK.

### v2.90: punto indicador en el mantenedor de OT cuando la orden tiene cotizaciones

En el listado de Órdenes de Trabajo ahora aparece un punto del color del módulo Cotizaciones (`#DB2777`) en una columna angosta justo antes de "Acciones" (y al lado del N° en las tarjetas de móvil) cuando esa OT tiene al menos una cotización asociada. Así se ve de un vistazo, sin entrar a la orden. El `title` del punto muestra la cantidad.

Backend: `GET /api/ordenes` agrega `cotizaciones_count` por fila (subconsulta `COUNT(*)` sobre `cotizaciones.orden_id`). Frontend: al guardar o eliminar una cotización se invalida el cache de `/api/ordenes` para que el punto se actualice enseguida.

**Verificación:** `npm run build` OK.

### v2.89: el Ejecutivo de una cotización nueva se toma de la BD, no del token

Al crear una cotización, los campos "Ejecutivo" y "Email Ejecutivo" se pre-rellenaban desde el JWT de sesión (`parseToken()`). El JWT solo se regenera al iniciar sesión, así que si se corregía el Nombre o el Email del usuario en Gestión de Usuarios, la cotización seguía mostrando los datos viejos (p. ej. `admin@test.com` y sin nombre) hasta cerrar sesión y volver a entrar.

Ahora el frontend consulta un endpoint nuevo `GET /api/auth/perfil` (protegido con `authMiddleware`, devuelve `usuario/nombre/email/rol` leídos de la tabla `usuarios`) y con eso pre-rellena el ejecutivo en cada cotización nueva — desde "Nueva Cotización" y desde las que se abren pre-cargadas desde una OT o un Cliente. Si la consulta falla, cae al token como antes. Las cotizaciones ya guardadas no cambian: siguen mostrando el ejecutivo con el que se crearon.

Nota: el formulario de OT (`tecnicoAsignado`) mantiene el comportamiento anterior (se toma del token); no se tocó.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-10 (2)

### v2.88: Descuento por ítem pasa a ser porcentaje

El campo Descuento de v2.83 restaba un monto fijo en pesos; se cambió a porcentaje (se escribe "5" y se resta el 5% de Cantidad × Neto de esa fila, con tope de 100%). Se refleja en la tarjeta del ítem, en el resumen final y en la columna "Desc." del PDF. Fix de paso: al mostrar el "%" pegado al número dentro del mismo input, el backspace no dejaba borrar (el primer backspace sacaba el "%" pero el dígito no cambiaba, así que no se notaba nada) — el "%" pasó a ser un texto fijo al lado del input, que ahora solo edita el número.

**Verificación:** `npm run build` OK.

### v2.87: ajustes en los PDF de Cotización y Orden de Servicio

**Cotización:** los campos del encabezado se reordenaron para que primero vayan todos los de Cliente, después Contacto y por último Ejecutivo/Condición — antes Contacto y Ejecutivo quedaban intercalados columna por columna.

**Orden de Servicio:** se sacó "Técnico Asignado" del PDF a pedido del usuario (de momento no se muestra ahí); el campo sigue en el formulario y en la base, no se tocó.

**Verificación:** `npm run build` OK.

### v2.86: línea divisoria entre Datos del Cliente y Contacto

En el formulario de Cotización y en el de OT (`OrdenFormCliente.jsx`), los campos de Contacto (Contacto, Fono/Email/Cargo Contacto) quedaban pegados sin separación visual justo debajo de los datos del cliente, dentro de la misma sección "Datos del Cliente". Se agregó una línea divisoria antes de que empiecen esos campos, marcando que es una sub-sección.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-10

### v2.85: al volver de una cotización asociada, vuelve a la OT puntual y en el mismo modo

Cerrar/Cancelar una cotización abierta desde el chip "Cotizaciones Asociadas" de una OT mandaba siempre al listado de Órdenes de Trabajo, no a la orden puntual que se estaba viendo/editando (`Cotizaciones.jsx` solo sabía "volver a la OT", no a cuál). Ahora el chip manda también el id de la OT de origen y su modo (Ver/Editar); al Cerrar, `OrdenTrabajo.jsx` reabre esa misma orden en el mismo modo. De paso, el chip también abre la cotización en el modo de la OT: si la OT estaba en Editar, la cotización se abre editable; si estaba en Ver, solo lectura (antes siempre abría solo lectura).

**Verificación:** `npm run build` OK.

### v2.84: ver desde la OT las cotizaciones asociadas

La relación OT↔Cotización ya existía en el modelo (`cotizaciones.orden_id`) pero era de una sola vía: solo se veía al abrir la cotización (badge "asociada a OT N°..."). Ahora la OT también muestra las suyas: bloque colapsado "Cotizaciones Asociadas" (mismo estilo que "Información Interna", oculto por defecto) con un chip por cada folio, más un badge "Cotizaciones: N" en el header. Cada chip abre esa cotización. Backend: filtro opcional `?orden_id=` en `GET /api/cotizaciones`.

**Verificación:** `npm run build` OK.

### v2.83: descuento por ítem en Cotizaciones

Los ítems de una cotización no tenían forma de aplicar un descuento — solo Cantidad × Neto. Se agregó un campo Descuento entre Neto y Total (se resta del total de esa fila, tanto en el formulario como en el resumen final y en el PDF, que ahora tiene una columna "Desc." en la tabla de ítems). De paso: los campos SKU/Cant./Neto/Descuento/Total se achicaron para que entren todos en una fila, Neto y Descuento muestran los puntos de miles mientras se escribe (antes eran `input type="number"` sin formato), y el campo Total del ítem dejó de mostrar "CLP" para ahorrar espacio.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-09 (7)

### v2.82: fix — el cascade Cliente→OT no sincronizaba Ciudad, Cargo Contacto, Fono/Email Contacto ni Email

**Contexto:** pedí una auditoría completa del proyecto para descartar que el mismo problema de v2.79/v2.80 (un dato existente en `clientes` que se "disimulaba" en vez de guardarse/sincronizarse bien) se repitiera en otro lado. La encontró: en `PUT /api/clientes/:id`, cuando se edita un cliente, hay un `UPDATE ordenes_trabajo ... WHERE cliente_id = ?` que sincroniza el snapshot de todas las OT ya creadas de ese cliente — pero solo actualizaba `cliente`, `direccion`, `comuna`, `rut`, `contacto` y `fono_principal`. Le faltaban `ciudad`, `email`, `fono_contacto`, `email_contacto` y `cargo_contacto` (los dos últimos recién agregados, pero los otros tres ya existían de antes y tampoco se sincronizaban).

**Efecto:** al editar la Ciudad, el Email del cliente o los datos del contacto principal (Fono/Email/Cargo) desde el mantenedor de Clientes, esos 5 campos quedaban desactualizados ("stale") en cualquier OT ya creada y vinculada a ese cliente — aunque sí se actualizaban correctamente al crear una OT nueva.

**Solución** (`backend/routes/clientes.js`): el `UPDATE ordenes_trabajo` del cascade ahora incluye los 5 campos faltantes.

**Nota de diseño (no es un bug, queda para decidir):** Cotizaciones no tiene ningún cascade de este tipo — editar un cliente nunca actualiza cotizaciones ya emitidas. Podría ser intencional (una cotización es un documento congelado al momento de emitirse, a diferencia de una OT que sigue viva), pero no está confirmado como decisión de diseño.

**Verificación:** `node --check` OK en backend.

### v2.81: campos Ciudad y Cargo Contacto también en Cotizaciones

Mismos dos campos agregados en v2.79/v2.80 a la OT, ahora en Cotizaciones (mismo motivo: `cotizaciones` tenía `cliente_direccion`/`cliente_comuna` pero no `cliente_ciudad`, y `contacto_nombre`/`contacto_fono`/`contacto_email` pero no `contacto_cargo`).

**Nota:** de paso se detectó que la tabla `cotizaciones` no existía en la base MySQL local (el módulo, agregado en v2.46, nunca se había probado contra esta base) — se creó ahora con el esquema completo, incluyendo estos dos campos nuevos.

**Solución:**
- `backend/crear_tablas.sql`: `cliente_ciudad` (después de `cliente_direccion`) y `contacto_cargo` (después de `contacto_email`) en la tabla `cotizaciones`. Tabla creada en la base local (no existía) y columnas confirmadas.
- `backend/routes/cotizaciones.js`: ambos campos agregados al SELECT del listado, INSERT y UPDATE.
- `Cotizaciones.jsx`: nuevo campo Ciudad entre Dirección y Comuna (misma fila, se separó del grid de Cliente/RUT igual que en la OT); nuevo campo Cargo Contacto junto a Email Contacto. Ambos se precargan al elegir cliente/contacto, venir de una OT o desde Clientes, y al cargar una cotización ya guardada.
- `cotizacionDoc.js`: en el PDF, "Ciudad - Comuna" ahora es un solo campo combinado (mismo criterio que en `ordenServicioDoc.js`, para no correr el resto del grid); "Cargo Contacto" se agregó junto a Contacto/Ejecutivo.

**Verificación:** `npm run build` OK, `node --check` OK en backend. Tabla y columnas confirmadas en la base MySQL local.

### v2.80: campo Cargo Contacto en Nueva Orden

**Problema:** en "Datos del Cliente" de la OT, el contacto principal tenía Contacto/Fono Contacto/Email Contacto pero no Cargo — a diferencia de "Otros Contactos" (contactos extra), que ya tenían ese campo, y del propio cliente en el mantenedor (`contacto_cargo`). La Dirección Contacto no aplica acá a propósito (v2.44): el contacto principal usa la dirección del cliente, no una propia — ese es el único campo que falta de verdad es Cargo.

**Solución:**
- `backend/crear_tablas.sql` / `ALTER TABLE ordenes_trabajo ADD COLUMN cargo_contacto VARCHAR(100) AFTER email_contacto` (aplicado en local; falta aplicar en Neon producción).
- `backend/routes/ordenes.js`: `cargo_contacto` agregado al SELECT, INSERT y UPDATE.
- `OrdenFormCliente.jsx`: nuevo campo "Cargo Contacto" junto a Email Contacto. Se agregó también a `seleccionarContactoBusqueda` (al elegir un contacto del buscador), a la sincronización al editar cliente desde la OT (`armarContactos` ahora también arrastra `cargo`) y a los prefills de "Registrar en Clientes".
- `OrdenTrabajo.jsx`: `cargoContacto` agregado al estado de la orden, a `editarOrden`/`verOrden`, a `seleccionarCliente` (las 3 variantes) y a `resetFormulario`.
- `ordenServicioDoc.js`: nuevo campo "Cargo Contacto" en el PDF, junto a Contacto.

**Verificación:** `npm run build` OK, `node --check` OK en backend. Columna agregada y confirmada en la base MySQL local. No se pudo probar en el navegador en esta sesión (sin herramientas de browser disponibles).

### v2.79: campo Ciudad en Nueva Orden

**Problema:** en "Datos del Cliente" de la Orden de Trabajo solo había Dirección y Comuna — no existía columna `ciudad` en `ordenes_trabajo` (a diferencia de `clientes`/`clientes_direcciones`, que sí la tienen). El PDF (`ordenServicioDoc.js`) ya tenía un workaround para esto: derivaba la ciudad desde las "Direcciones extra" tipo Matriz, pero si no se cargaba ninguna dirección extra, la ciudad del cliente se perdía.

**Solución:**
- `backend/crear_tablas.sql` / `ALTER TABLE ordenes_trabajo ADD COLUMN ciudad VARCHAR(100) AFTER direccion` (aplicado en local; falta aplicar en Neon producción al desplegar a `deploy/cloud`).
- `backend/routes/ordenes.js`: `ciudad` agregado al SELECT del listado, al INSERT y al UPDATE.
- `OrdenFormCliente.jsx`: nuevo campo Ciudad, entre Dirección y Comuna (misma fila, mismo criterio que en `ClienteFormulario.jsx`). Se agregó también a los prefills de "Registrar en Clientes" y a la sincronización al editar/crear cliente desde la OT.
- `OrdenTrabajo.jsx`: `ciudad` agregado al estado de la orden, a `editarOrden`/`verOrden`, a `seleccionarCliente` (las 3 variantes) y a `resetFormulario`.
- `ordenServicioDoc.js`: `resolverCiudad` ahora prioriza `orden.ciudad`; si una OT vieja no la tiene, sigue cayendo al criterio anterior (Matriz → primera dirección extra con ciudad).

**Verificación:** `npm run build` OK, `node --check` OK en backend. Columna agregada y confirmada en la base MySQL local. No se pudo probar en el navegador en esta sesión (sin herramientas de browser disponibles) — falta probar extremo a extremo en la app real.

## Fecha: 2026-09-09 (3)

### v2.78: PDF de Cotización - Cliente/RUT como campos de la grilla (igual que la OT)

El encabezado del PDF mostraba la razón social y el RUT en una barra centrada aparte (`cliente-head`), distinto de cómo lo hace `ordenServicioDoc.js` (Cliente y RUT son dos campos más dentro de la misma grilla que Dirección/Comuna/etc.). Se sacó esa barra y ahora Cliente y RUT son los dos primeros campos de la grilla, mismo criterio visual que la OT.

**Verificación:** `npm run build` OK.

### v2.77: Ítems de Cotización - chip "Ver todos" + fix del botón "Ver más"

**Chip "Ver todos":** con más de un ítem, además de poder elegir uno a la vez desde los chips, ahora hay un chip "Ver todos" que muestra todas las tarjetas de ítems al mismo tiempo (pinchándolo de nuevo vuelve a mostrar solo una).

**Fix:** al agregar el segundo ítem no aparecía el botón "N ítems más — Ver" para volver a los chips. La condición que decide mostrar ese botón excluía por error el Ítem 1 de la comprobación (`i >= LIMITE_ITEMS`), a diferencia del mismo patrón en Sucursales/Contactos que sí lo considera — como el ítem recién agregado quedaba como el único "visible", el chequeo no encontraba nada oculto y ocultaba el botón.

**Verificación:** `npm run build` OK.

### v2.76: Cotizaciones - mismo ancho y misma distribución de campos que la OT

El mantenedor de Cotizaciones quedaba más angosto que el de la OT porque todo el contenido estaba envuelto en un `<div className="page-content">` adicional (max-width 1200/1500px) que la OT no usa — se sacó, ambos quedan con el mismo ancho (1400px).

En "Datos del Cliente", Cliente/RUT/Dirección/Comuna estaban repartidos en tres grillas separadas con anchos por defecto (auto-fit, todas parejas); ahora los cuatro van en una sola grilla `2fr 1fr` (2 filas: Cliente|RUT, Dirección|Comuna) igual que en `OrdenFormCliente.jsx`. Teléfono/Email Cliente pasan a una grilla de 3 columnas, mismo criterio que Fono Principal/Email de la OT.

En "Ejecutivo y Condiciones", Condición se movió de la fila de Ejecutivo a la fila de Emisión/Válido hasta, para que quede junto a esos dos campos.

**Verificación:** `npm run build` OK.

### v2.75: Datos completos del cliente en Cotizaciones (dirección, comuna, teléfono, email)

La Cotización solo guardaba razón social y RUT del cliente; el resto (dirección, comuna, teléfono, email) había que buscarlo en la ficha del Cliente aparte. Se agregaron los 4 campos: columnas nuevas en `cotizaciones` (`cliente_direccion`, `cliente_comuna`, `cliente_telefono`, `cliente_email`), se precargan al elegir cliente/vincular desde una OT igual que el resto de los datos, y se muestran en el PDF junto a Contacto/Ejecutivo.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-09 (2)

### v2.74: Ítems de Cotización en un solo espacio (mismo criterio que Sucursales/Contactos)

Antes el Ítem 1 quedaba siempre fijo arriba y, al elegir otro ítem desde los chips, se agregaba una segunda tarjeta más abajo (dos tarjetas visibles a la vez, más scroll). Ahora hay un solo espacio: por defecto muestra el Ítem 1, y al pinchar el chip de otro ítem lo reemplaza ahí mismo — pinchar el mismo chip de nuevo vuelve al Ítem 1. El chip del Ítem 1 también aparece en el resumen (antes solo se listaban los ítems 2 en adelante). "+ Agregar ítem" ahora muestra directo el nuevo (reemplazando al que estaba), igual que en Sucursales/Contactos — se revierte el criterio de v2.68 de dejarlo colapsado, porque ya no aplica el motivo original (evitar que crezca la pantalla): al ser un solo espacio que se reemplaza, no hay problema en mostrarlo altiro.

**Verificación:** `npm run build` OK.

### v2.73: selección exclusiva + chip activo resaltado en Sucursales/Contactos/Direcciones

**Selección exclusiva:** en Sucursales/Direcciones (`ClienteFormulario.jsx`), Contactos Adicionales (`ModalContactos.jsx`) y Otras Direcciones/Otros Contactos de la OT (`OrdenFormCliente.jsx`), pinchar un chip ya no acumula (podían quedar varias tarjetas abiertas a la vez) — ahora muestra solo esa, reemplazando cualquier otra que estuviera abierta. Pinchar el mismo chip la cierra.

**Chip activo resaltado:** el chip de la sucursal/contacto/dirección actualmente abierta cambia a color sólido (antes no había forma de saber, a simple vista, cuál de todas se estaba viendo).

**Fix de paso:** el botón "+ Agregar" en Sucursales, Contactos y en Otras Direcciones/Otros Contactos de la OT acumulaba (`.add(nuevoIdx)`) en vez de reemplazar — al agregar una tercera, cuarta, etc., seguían mostrándose todas las anteriores. Ahora reemplaza, mostrando solo la recién agregada. También se corrigió `agregarDireccion`/`agregarContacto` (cuando se elige una dirección/contacto ya cargado del cliente desde el desplegable de la OT) para que abra directo la fila agregada.

**Verificación:** `npm run build` OK.

### v2.72: overflow-wrap en el PDF de la OT (mismo riesgo que en Cotización)

Mismo problema que v2.71 pero en `ordenServicioDoc.js`: un texto largo sin espacios en Contactos/Direcciones adicionales, chips de insumos o el nombre del técnico en la firma también podía salirse de la tarjeta. Se agregó `overflow-wrap: anywhere` en esos mismos puntos.

**Verificación:** `npm run build` OK.

### v2.71: PDF de Cotización se rompía con texto largo sin espacios en Detalle

Un texto largo sin espacios en el campo Detalle de un ítem (ej. una tira de caracteres pegada) no tenía dónde cortar dentro de la celda y se salía de la tabla, rompiendo el PDF. La tabla de ítems pasa a `table-layout: fixed` con anchos definidos por columna, y las celdas ahora cortan cualquier texto largo aunque no tenga espacios (`overflow-wrap: anywhere`).

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-09

### v2.70: header del PDF de Cotización igual al de la OT

El encabezado del PDF de Cotización no tenía el mismo estilo que el de la Orden de Servicio (tarjeta blanca envuelta, línea azul y línea gris debajo). Se le aplicó el mismo `.header-card`/`.filete-1`/`.filete-2` que ya usa `ordenServicioDoc.js`. De paso se unificó el texto de contacto en una sola línea: "Fono: +56 226816368 · contacto@hls.cl · www.hls.cl" (antes solo mostraba el fono, en línea aparte).

**Verificación:** `npm run build` OK.

### v2.69: sacar campo Uni. (Unidad) de Ítems en Cotización

Se quita el campo Uni. de los ítems de la cotización (formulario, `itemVacio()`, filtro de guardado, tabla del PDF). A diferencia de País, no requirió ningún cambio en la base de datos ni en Neon: los ítems se guardan como JSON dentro de la columna `items` (TEXT) de la tabla `cotizaciones`, no como columnas individuales.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-08 (4)

### v2.68: resumen "Ver"/"Ver menos" con flechita + ajustes en Ítems

**Fix de ancho/color** (`ModalContactos.jsx`): el botón "N contactos — Ver" se estiraba a todo el ancho del popup (el contenedor es un flex-column con `align-items: stretch` por defecto) y quedaba con los colores de Sucursales (celeste) en vez del verde propio de Contactos.

**"Ver"/"Ver menos" bidireccional con flechita** (`ClienteFormulario.jsx`, `ModalContactos.jsx`, `Cotizaciones.jsx`): en v2.67 el resumen colapsable era de una sola vía (abrir nada más) porque en la OT ese rol lo cumple el checkbox de la sección — pero Sucursales, Contactos Adicionales e Ítems no tienen ese checkbox envolvente, así que no había forma de volver a colapsar. Ahora el mismo botón alterna "Ver"/"Ver menos" (con ChevronDown/ChevronUp, mismo lenguaje visual que la OT), y al cerrar también colapsa cualquier fila que se hubiera abierto individualmente.

**Ítems de Cotización:** el primer ítem se ve siempre completo (antes eran los primeros 2); una cotización nueva arranca con 1 ítem en vez de 2. Al agregar un ítem nuevo (2°, 3°, etc.) ya no se despliega solo — queda colapsado detrás del resumen "Ver", a diferencia de Sucursales/Contactos donde sí se abre la fila recién agregada.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-08 (3)

### v2.67: chips + resumen colapsable en Sucursales, Contactos Adicionales e Ítems

Mismo patrón que "Otras Direcciones/Sucursales" de la OT (v2.57/58), aplicado a tres lugares más:

**Sucursales/Direcciones** (`ClienteFormulario.jsx`, mantenedor de Clientes): pasa de un esquema de 5 slots fijos a un array dinámico. Un cliente nuevo arranca con una sucursal ya lista para completar; al editar uno existente, las sucursales quedan colapsadas como chips por defecto (resumen "N sucursales agregadas — Ver"). Click en un chip abre/cierra esa sucursal (varias pueden estar abiertas a la vez), ✕ la elimina directo. "+ Agregar" solo despliega la fila nueva, colapsando las demás.

**Contactos Adicionales** (`ModalContactos.jsx`): mismo patrón adentro del popup — arranca con un contacto listo si es nuevo, colapsa a chips verdes los ya cargados, "+ Agregar Contacto" solo despliega el nuevo.

**Ítems de Cotización** (`Cotizaciones.jsx`): los primeros 2 ítems siguen viéndose siempre completos (como antes); del 3° en adelante funcionan con chips + resumen colapsable ("N ítems más — Ver"), reemplazando el viejo "Ver todos/Ver menos" que desplegaba todo junto.

**Fix de paso:** se corrigieron 3 referencias a `setItemsExpandidos` (estado eliminado en este cambio) que habían quedado sueltas en `abrirNueva`/`cargarCotizacion`/`cerrarFormulario` de Cotizaciones — hubieran roto la pantalla al abrir cualquier cotización.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-08 (2)

### v2.66: Email Ejecutivo se precarga con el email del usuario

Se agrega `email` al payload del JWT (`routes/auth.js`) y a `parseToken()`. "Email Ejecutivo" en Cotizaciones se precarga con el email del usuario logueado (sigue siendo editable), mismo criterio que Ejecutivo con el Nombre.

**Verificación:** `npm run build` OK. Confirmado el JWT incluye `email` tras reiniciar el backend.

## Fecha: 2026-09-08

### v2.65: sacar campo País + Condición como select + Ejecutivo toma el Nombre de la sesión

**Sacar País** (`Cotizaciones.jsx`, `cotizacionDoc.js`, `routes/cotizaciones.js`, `crear_tablas.sql`): se quita por completo — formulario, PDF, backend (SELECT/INSERT/UPDATE) y columna de la tabla `cotizaciones` (`ALTER TABLE cotizaciones DROP COLUMN pais`, aplicado en local y en Neon producción).

**Condición como select**: pasa de texto libre a un desplegable con el método de pago (Contado - CLP, Crédito 30 días, Crédito 60 días, Transferencia Bancaria). Se reubica junto a "Email Ejecutivo", en la misma fila que Ejecutivo/Fono Ejecutivo. La fila de Emisión/Válido hasta queda debajo, sola.

**Ejecutivo toma el Nombre de la sesión** (`routes/cotizaciones.js`, `Cotizaciones.jsx`): al crear una cotización, `ejecutivo` se sigue fijando server-side desde el usuario autenticado, pero ahora prioriza el campo `Nombre` (agregado en v2.59) sobre el `usuario` de login — con `usuario` como respaldo si el `Nombre` todavía no está cargado. Se corrigió también el valor de vista previa en el formulario (antes de guardar), que seguía mostrando el `usuario` de login en vez del `Nombre`. Cotizaciones ya creadas antes de este cambio mantienen el valor viejo (no se actualizan solas).

**Verificación:** `npm run build` OK, `node --check` OK en backend. Probado extremo a extremo contra el backend real (crear/editar/listar sin `pais`, `ejecutivo` con Nombre de sesión).

## Fecha: 2026-09-07 (14)

### v2.64: orden Fono Principal / Email en la OT

Se invierte el orden de la fila agregada en v2.63: ahora es Fono Principal primero, Email al lado (antes era al revés).

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-07 (13)

### v2.63: reorganización de "Otros Contactos"/"Otras Direcciones" en la OT + orden de campos

**Email y Fono Principal** (`OrdenFormCliente.jsx`): se movieron de más abajo en el formulario a justo debajo de RUT/Dirección/Comuna, arriba de "Otras Direcciones / Sucursales". Se corrigió además un desalineamiento entre ambos campos (Fono Principal tenía un `gap`/tamaño de label distinto al de Email).

**Otros Contactos** ahora funciona igual que "Otras Direcciones / Sucursales" (v2.57/58): selector "Agregar contacto del cliente" que solo agrega sin desplegar nada; resumen colapsado por defecto con botón "N contactos agregados — Ver"; cada contacto agregado se ve como chip (click en el nombre despliega sus campos para editar, ✕ lo elimina al instante); "+ Agregar contacto" (fila en blanco) muestra solo esa fila nueva. Se quita el botón "Ver todos/Ver menos" que usaba antes. Dentro de cada fila, el orden de campos queda Contacto → Email → Fono → Dirección Contacto → Cargo (antes Email iba primero).

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-07 (12)

### v2.62: encabezado del PDF — texto más grande + leyenda Brother simplificada

Se agranda el texto de dirección/teléfono/email de la empresa en el encabezado (de 7pt a 8.5pt) en ambos PDF (OT y Cotización). La leyenda debajo del logo Brother pasa de "Servicio Técnico Autorizado" a solo "Autorizado".

**Verificación:** `npm run build` OK. Renderizado real vía Chrome headless.

## Fecha: 2026-09-07 (11)

### v2.61: "Guardar Orden" siempre deja en el mantenedor de OT

**Problema:** si se creaba una OT desde el mantenedor de Clientes (menú "..." → Nueva OT) y se guardaba con "Guardar Orden", volvía a la pantalla de Clientes en vez de quedarse en Órdenes de Trabajo viendo la orden recién creada.

**Solución** (`OrdenTrabajo.jsx`): al guardar (crear o editar) siempre se refresca el listado de OT y se queda ahí, sin importar desde dónde se haya abierto el formulario. "Cancelar"/X sigue volviendo a Clientes si se vino de ahí, ya que en ese caso no se guardó nada.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-07 (10)

### v2.60: fix — fila de dirección no se colapsaba tras "Registrar"

**Problema:** en "Otras Direcciones / Sucursales" de la OT, al crear una dirección a mano con "+ Agregar dirección" y usar el botón "Registrar" (para darla de alta en la ficha del cliente), la operación funcionaba bien pero la fila con los campos editables se quedaba desplegada — no volvía a colapsarse como chip.

**Solución** (`OrdenFormCliente.jsx`): al confirmar el registro exitoso, esa fila se saca del set de "visibles a mano" (`direccionesManualVisibles`), igual que si se hubiera cerrado manualmente.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-07 (9)

### v2.59: campo Nombre en Usuarios + Técnico Asignado toma el nombre de la sesión

**Nombre en Usuarios** (`backend/routes/auth.js`, `crear_tablas.sql`, `UsuarioFormulario.jsx`, `GestionUsuarios.jsx`): se agrega columna `nombre` a la tabla `usuarios`, separada de `usuario` (que sigue siendo el login). Se puede cargar/editar desde el formulario de Usuarios, aparece en el listado (tabla y tarjetas) y se puede buscar por él. El login sigue siendo usuario + contraseña, sin cambios — `nombre` es solo un dato adicional. Se agrega también al payload del JWT (`nombre`), disponible vía `parseToken()` sin pedirlo aparte.

**Técnico Asignado en la OT** (`OrdenTrabajo.jsx`, `OrdenFormCliente.jsx`): deja de ser un campo editable en el formulario — se saca de ahí. En el encabezado de la OT (junto al botón de cerrar) aparece un badge "Técnico: {nombre}" que siempre muestra el nombre de la sesión actual (quien está viendo/editando en ese momento), tanto en una OT nueva como en una ya creada. Si el usuario todavía no tiene `nombre` cargado, se usa su `usuario` de login como respaldo (nunca queda vacío). Se ajustó el grid de Email/Fono Principal para que no se estiren al haber sacado el tercer campo de esa fila.

**Verificación:** `npm run build` OK, `node --check` OK en backend. Probado extremo a extremo contra el backend real (crear/editar/listar usuario con nombre).

## Fecha: 2026-09-07 (8)

### v2.58: resumen colapsable de direcciones agregadas + ajuste de espaciado

**Resumen colapsable** (`OrdenFormCliente.jsx`): al abrir "Otras Direcciones / Sucursales", ya no se muestran directo los chips de las direcciones ya agregadas — solo el selector "Agregar dirección del cliente". Si hay direcciones cargadas, aparece un botón chico "N dirección(es) agregada(s) — Ver" que las despliega recién al hacer click. Al destildar el checkbox de toda la sección, ese resumen vuelve a quedar colapsado (para que la próxima vez que se abra arranque igual). Una fila agregada a mano con "+ Agregar dirección" se sigue mostrando directo, sin depender de este resumen.

**Espaciado:** el botón "N direcciones agregadas — Ver" quedaba pegado al botón "+ Agregar dirección" de al lado — se agregó separación entre ambos sin romper que sigan uno junto al otro.

**Verificación:** `npm run build` OK. Confirmado por el usuario en la app real.

## Fecha: 2026-09-07 (7)

### v2.57: chips para agregar/editar/quitar direcciones + fix aviso de duplicado

**Chips en "Otras Direcciones / Sucursales"** (`OrdenFormCliente.jsx`): cada dirección agregada se muestra como una etiqueta compacta con su dirección y una ✕. Click en el texto despliega/oculta los campos completos de esa dirección (Tipo, Ciudad, Comuna, Fono) para editarla; click en la ✕ la elimina al instante. Se eliminó el botón "Ver todas/Ver menos" (y el estado `direccionesExpandidas`) — ya no hace falta, cada fila se controla individualmente desde su chip.

**Fix — aviso de "dirección/contacto ya existe" con falso positivo** (v2.48): el aviso se disparaba en el `onBlur` comparando el valor final contra las direcciones/contactos del cliente, sin importar si realmente se había cambiado algo. Si se editaba un campo y se dejaba igual a como estaba (coincidiendo con una dirección/contacto ya registrado del cliente), igual se disparaba el aviso y se borraba el campo. Ahora se compara contra el valor que tenía al enfocar el campo — si no cambió, no se revisa duplicado. Aplicado tanto a Dirección (Otras Direcciones) como a Nombre (Otros Contactos).

**Verificación:** `npm run build` OK. Confirmado por el usuario en la app real.

## Fecha: 2026-09-07 (6)

### v2.56: "Otras Direcciones / Sucursales" no se despliega sola al agregar

**Problema:** en la OT, al elegir una dirección desde "Agregar dirección del cliente" (selector), la lista se desplegaba mostrando todas las direcciones ya agregadas, en vez de solo sumarla sin mostrar nada — para eso ya estaba el botón "Ver todas".

**Solución** (`OrdenFormCliente.jsx`): por defecto no se muestra ninguna dirección agregada (antes se mostraba la primera). El selector "Agregar dirección del cliente" solo agrega, sin desplegar nada. El botón "+ Agregar dirección" (fila en blanco para tipear a mano) sigue mostrando *solo esa fila nueva* — no las demás ya cargadas y ocultas — mediante un set de índices "visibles a mano" que se reajusta al eliminar filas. Al borrar la última dirección, el estado vuelve a colapsado ("Ver menos") en vez de quedar pegado en "expandido".

**Verificación:** `npm run build` OK. Confirmado por el usuario en la app real.

## Fecha: 2026-09-07 (5)

### v2.55: contacto principal al seleccionar cliente en la OT + reordenar Contacto/Técnico Asignado

**Completar contacto principal** (`OrdenTrabajo.jsx`): al seleccionar un cliente en la OT ya se completaban Contacto/Fono Contacto/Email Contacto con el contacto principal del cliente — pero solo si era un cliente nuevo o distinto al de la orden. Si en una OT ya creada se re-seleccionaba el **mismo** cliente que ya tenía asociado, esos tres campos no se tocaban (a propósito, para no pisar un contacto editado a mano) y quedaban vacíos si nunca se habían cargado. Ahora, en ese caso, se completan solo si están vacíos — no pisa nada si ya hay algo cargado.

**Reordenar campos** (`OrdenFormCliente.jsx`): se intercambiaron las posiciones de "Contacto" y "Técnico Asignado", y se reordenó la fila de datos del contacto. Queda:
- Fila 1: Email (cliente) → Fono Principal → Técnico Asignado
- Fila 2: Contacto → Fono Contacto → Email Contacto

**Verificación:** `npm run build` OK. Confirmado por el usuario en la app real.

## Fecha: 2026-09-07 (4)

### v2.54: Fecha del encabezado del PDF de OT en texto normal

La caja de Fecha ya no tenía fondo azul (v2.53), pero el valor seguía en 14pt/800/azul — se veía igual de destacado que antes. Se cambia a texto normal (9pt/600/negro, mismo estilo que el resto de los valores del documento).

**Verificación:** `npm run build` OK. Renderizado real del PDF vía Chrome headless.

## Fecha: 2026-09-07 (3)

### v2.53: ajuste — N° de Orden y Fecha mantienen su posición, solo cambia el color destacado

v2.52 movió el N° de Orden y la Fecha de lugar (número a la caja del costado, fecha al título) además de cambiar cuál iba destacado. La posición correcta era mantener cada uno donde estaba — N° de Orden junto al título "Orden de Servicio" (izquierda), Fecha en la caja del costado (derecha) — y solo invertir cuál va destacado en azul: ahora el N° de Orden se ve en azul bold junto al título, y la caja de Fecha pierde el fondo azul sólido (queda neutra, con borde).

**Verificación:** `npm run build` OK. Renderizado real del PDF vía Chrome headless.

## Fecha: 2026-09-07 (2)

### v2.52: caja azul del encabezado del PDF de OT pasa a mostrar el N° de Orden

En el encabezado del PDF de Orden de Servicio (`ordenServicioDoc.js`) se invierte cuál dato va destacado: antes la caja con fondo azul sólido del costado mostraba "Fecha", y el N° de OT iba en gris junto al título "Orden de Servicio". Ahora es al revés — la caja azul muestra "N° Orden", y la Fecha va en gris simple junto al título.

**Verificación:** `npm run build` OK. Renderizado real del PDF vía Chrome headless para confirmar el resultado visual.

## Fecha: 2026-09-07

### v2.51: fix responsive en Ítems de Cotizaciones

**Problema:** el resto del formulario de Cotizaciones ya era responsive (comparte `of-cols`/`of-form-grid` con la OT, con sus `@media` en 1100px y 768px), pero la fila de campos de cada Ítem (SKU/Cant./Uni./Neto/Total) usaba un `display:flex` armado a mano con anchos fijos y sin `flex-wrap` — en pantallas angostas se desbordaba en vez de acomodarse como el resto de las pantallas.

**Solución** (`Cotizaciones.jsx`): se agregó `flexWrap: 'wrap'` a esa fila, sin tocar los anchos de cada campo — en vez de desbordar, ahora los campos pasan a la siguiente línea cuando no entran.

**Verificación:** `npm run build` OK. Comparado visualmente vía Chrome headless a 375px (mobile) y 800px (tablet): a 800px entran los 5 campos en una fila, a 375px se acomodan en varias filas sin desbordar.

## Fecha: 2026-09-04 (7)

### v2.50: fix — Glosa no salía en el PDF + Cancelar no volvía a la OT tras Guardar

**Problema 1:** la Glosa se veía y se guardaba bien en el formulario, pero no aparecía en el PDF generado desde el botón "PDF" del listado.

**Causa 1** (`backend/routes/cotizaciones.js`): el `SELECT` del listado (`GET /api/cotizaciones`) nunca pedía la columna `glosa` — el botón "PDF" del listado usa esos datos directamente sin volver a pedirlos, así que siempre llegaba vacía. Al editar sí se veía porque `GET /api/cotizaciones/:id` usa `SELECT *`. Se agregó `glosa` a la lista de columnas.

**Problema 2:** al crear una cotización desde una OT, guardar con "Guardar Cambios" (sin cerrar) y después "Cancelar", no volvía a la vista de la OT — se quedaba en el listado de Cotizaciones.

**Causa 2** (`Cotizaciones.jsx`): `cargarCotizacion` (usada para refrescar el formulario después de "Guardar Cambios") siempre resetea `origenOT` a `false`, sin distinguir si se llamó para eso o para abrir una cotización del listado — así se perdía la marca de "vino desde la OT". Se preserva el valor de `origenOT` antes y después de ese refresco.

**Verificación:** `npm run build` OK en frontend, `node --check` OK en backend. Smoke test contra el backend real: la glosa ahora aparece en la fila del listado (antes llegaba `undefined`).

## Fecha: 2026-09-04 (6)

### v2.49: Glosa como textarea + placeholders en Cotizaciones

**Glosa** (`Cotizaciones.jsx`): pasa de `<input>` de una línea a `<textarea>` (3 filas), con placeholder "Información adicional de la cotización...", mismo patrón que Observaciones/Avería en la OT.

**Placeholders:** se agregaron a Fono Contacto, Email Contacto, Fono Ejecutivo, Email Ejecutivo, Condición y País — mismo estilo que la OT (ej. "Email del contacto", "Teléfono del contacto"), antes esos campos no tenían ningún texto guía dentro del input.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-04 (5)

### v2.48: avisar si un contacto/dirección creado a mano en la OT ya existe

**Problema:** en "Otros Contactos" y "Otras Direcciones / Sucursales" de la OT, al agregar una fila en blanco ("+ Agregar contacto"/"+ Agregar dirección") y tipear a mano un nombre o dirección que ya existía (como Contacto principal de la orden, en la ficha del cliente, o en otra fila ya agregada), no había ningún aviso — quedaba duplicado.

**Solución** (`OrdenFormCliente.jsx`): al salir del campo Nombre (contactos) o Dirección (direcciones), si el valor coincide con uno ya existente se muestra un `alert` pidiendo elegirlo desde el selector "Agregar contacto/dirección del cliente" y se limpia la fila — Nombre + Email en contactos, Dirección + Tipo en direcciones — en vez de dejar el duplicado a medio cargar.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-04 (4)

### v2.47: fix — "Otros Contactos"/"Otras Direcciones" de la OT no dejaban elegir el segundo ítem

**Problema:** en la OT, al agregar más de un contacto o dirección extra del cliente desde el `<select>` "Agregar contacto/dirección del cliente", el primero se agregaba bien pero el segundo clic no hacía nada — había que destildar y volver a tildar el checkbox "Otros Contactos"/"Otras Direcciones" para que volviera a funcionar.

**Causa:** el `<select>` no controlado (`defaultValue=""`) usaba el índice del array como `value` de cada `<option>`. Al agregar el primer contacto, la lista de disponibles se filtra y el segundo contacto pasa a ocupar el índice 0 — el mismo `value` que ya estaba "seleccionado" en el DOM. El navegador no dispara `onChange` porque, desde su perspectiva, el valor no cambió.

**Solución** (`OrdenFormCliente.jsx`): ambos `<select>` pasan a ser controlados (`value=""` fijo) y usan un valor estable por ítem (nombre normalizado para contactos, dirección normalizada para direcciones) en vez del índice — al agregarse, el ítem desaparece de las opciones y el select vuelve a quedar en blanco, listo para el siguiente.

**Verificación:** `npm run build` OK. Confirmado por el usuario en la app real: ahora se pueden agregar varios contactos/direcciones seguidos sin tener que destildar el checkbox.

## Fecha: 2026-09-04 (3)

### v2.46: módulo de Cotizaciones

Nuevo módulo completo de Cotizaciones (`/cotizaciones`), con el mismo lenguaje visual y patrones que Órdenes de Trabajo:

- **Listado** (`CotizacionLista.jsx`, `CotizacionAcciones.jsx`): folio correlativo (desde 2800), filtro por folio/cliente, paginación, menú de acciones (Ver/Editar/Eliminar/PDF).
- **Formulario** (`Cotizaciones.jsx`): dos columnas igual que la OT — Cliente/Contacto y Ejecutivo/Condiciones a la izquierda, Ítems a la derecha. Los ítems muestran SKU/Cant./Uni./Neto/Total con Detalle en un textarea debajo, y se colapsan mostrando solo los dos primeros ("Ver todos/Ver menos") igual que en otras pantallas.
- **Asociación opcional a una OT**: se puede crear una cotización desde el menú "..." de una OT (queda asociada, con badge "· asociada a OT N°...") o desde el menú de Clientes (prefill sin asociar). Al crear desde la OT, guardar/cancelar vuelve a la vista de la OT; si se crea desde el propio módulo de Cotizaciones, se queda ahí.
- **Cotización sin cliente identificado**: el formulario ya no pide ni muestra Buscar Cliente, Razón Social ni RUT en ningún caso (venga de una OT o sea nueva) — la cotización es solo un documento, la asociación a una OT (si existe) alcanza. El buscador de Contacto sigue funcionando: si hay un cliente detrás (por la OT o al editar una ya guardada) busca entre sus contactos; si es una cotización suelta, busca entre los contactos de todos los clientes, mostrando a qué cliente pertenece cada uno.
- **PDF** (`cotizacionDoc.js`): mismo estilo que el PDF de OT (encabezado centrado, logo real), con datos bancarios y condiciones de la empresa (`empresa.js`).
- **Backend** (`routes/cotizaciones.js`, tabla `cotizaciones` en `crear_tablas.sql`): CRUD completo, folio autocalculado, `ejecutivo` siempre tomado del usuario autenticado (no editable a mano), cliente y OT opcionales.

**Fix de guardado:** al guardar se descartaban ítems que no tuvieran el campo "Detalle" completado, aunque tuvieran SKU/Cantidad/Unidad/Neto cargados — se perdían los montos ya ingresados. Ahora se conserva cualquier ítem con datos en al menos uno de esos campos.

**Verificación:** `npm run build` OK. Smoke test contra el backend real (crear/editar/eliminar cotización sin cliente, folio y totales correctos).

## Fecha: 2026-09-04 (2)

### v2.45: orden de campos Ciudad/Comuna/Fono + "Registrar" para contactos y direcciones desde la OT

**Orden de campos** (`ClienteFormulario.jsx`, `OrdenFormCliente.jsx`): en "Sucursales/Direcciones" (mantenedor de Clientes) y en "Otras Direcciones / Sucursales" (OT) el orden pasa a ser Ciudad → Comuna → Fono (antes Ciudad → Fono → Comuna). En "Otros Contactos" de la OT, Email pasa a ir antes que el nombre del Contacto.

**Nuevo — "+ Registrar" en la OT** (`OrdenFormCliente.jsx`): mismo patrón que "+ Registrar en Equipos", ahora también para:
- **Otros Contactos**: si un contacto tipeado a mano en la OT todavía no existe en la ficha del cliente seleccionado, aparece un botón para darlo de alta en `clientes_contactos` sin salir de la OT.
- **Otras Direcciones / Sucursales**: mismo botón para dar de alta la dirección en `clientes_direcciones`.

Ambos requieren que el cliente ya esté seleccionado del buscador (con `id` real) y arman el `PUT /api/clientes/:id` completo preservando el resto de los datos del cliente (no pisan otras sucursales/contactos ya cargados).

**Verificación:** `npm run build` OK. Probado extremo a extremo contra el backend real (crear cliente con sucursal+contacto existentes, registrar uno nuevo de cada tipo desde la simulación de la OT, confirmar que lo existente no se pierde).

## Fecha: 2026-09-04

### v2.44: contacto principal del cliente ya no pide dirección propia

**Problema:** en "Nuevo Cliente"/editar cliente, el contacto principal tenía su propio campo "Dirección Contacto" para completar a mano, casi siempre igual a la dirección del cliente.

**Solución** (`ClienteFormulario.jsx`): se eliminó el campo del formulario. El contacto principal usa automáticamente la dirección del cliente (`nuevoCliente.direccion`) al guardar — ya no hay nada que ingresar para ese dato. Los contactos adicionales (agregados aparte) mantienen su propio campo de dirección, sin cambios. Se limpió también el estado ahora muerto (`contacto_direccion` en `ESTADO_INICIAL_CLIENTE` y en la carga de un cliente existente).

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-03 (7)

### v2.43: unificar tamaño de botones "Nuevo X" y Cancelar/Guardar en Clientes, Equipos y Usuarios

Los botones "Nuevo Cliente", "Nuevo Equipo", "Nuevo Usuario" y "Cambiar Password" usaban la clase `btn-nuevo-cliente`, con padding y tipografía distintos al botón "Nueva Orden" del listado de OT. Ahora usan `main-btn`, igual que "Nueva Orden" (`Clientes.jsx`, `Equipos.jsx`, `GestionUsuarios.jsx`).

Los botones "Cancelar" / "Guardar" dentro de los formularios de Cliente (`cf-btn-*` en `Clientes.css`), Equipo (`ef-btn-*` en `Equipos.css`) y Usuario (`uf-btn-*` en `UsuarioFormulario.jsx` / `CambioPasswordForm.jsx`) eran visiblemente más altos que los del formulario de OT (`of-btn-*`). Se igualó su padding, tamaño de fuente y border-radius a los de `of-btn-*` (`padding: 4px 12px; font-size: .78rem; border-radius: 6px`).

**Verificación:** `npm run build` OK. Comparación visual lado a lado de los botones (OT vs Cliente vs Equipo vs Usuario) renderizando las clases CSS reales vía Chrome headless.

### v2.42: logo HLS realmente centrado en el PDF (fix de `object-fit` + `viewBox`)

**CSS:** el selector `.logo img` en `ordenServicioDoc.js` nunca aplicaba — el `<img>` ya tiene la clase `.logo` (no es un contenedor con un `<img>` hijo), así que `object-fit: contain` nunca se activaba y el navegador estiraba el SVG para llenar el cuadro de 24×24mm, deformándolo. Corregido el selector a `img.logo`.

**SVG:** el `viewBox` de `LOGO_HLS` (`empresa.js`) no estaba centrado respecto a la cruz naranja del ícono — dos cuadrados decorativos existen solo del lado izquierdo, así que el centro geométrico del `viewBox` (donde estaba anclado el texto "HLS") no coincidía con el centro visual de la cruz. Se amplió el `viewBox` de forma simétrica alrededor de la cruz y se recentró ahí el texto "HLS" / "Soluciones Informáticas".

**Verificación:** renderizado real del SVG y del encabezado completo vía Chrome headless (`--headless --screenshot`) antes y después del cambio, no solo inspección de código.

## Fecha: 2026-09-03 (6)

### v2.41: logo HLS más grande y bloque Brother alineado abajo en el PDF de OT

**Logo HLS** (`empresa.js`): el texto "Soluciones Informáticas" dentro del logo SVG se agranda automáticamente hasta ocupar el mismo ancho que el ícono (antes se veía chico respecto a "HLS").

**Encabezado** (`ordenServicioDoc.js`): el bloque del logo Brother + "Servicio Técnico Autorizado" pasa de centrado verticalmente a alineado al fondo de la fila (`align-self: flex-end`), quedando a tope con la línea azul del encabezado — a la misma altura que "Soluciones Informáticas" del logo HLS, en vez de centrado y descolgado del resto.

**Verificación:** `npm run build` OK. Iterado con capturas reales vía Chrome headless hasta encontrar la alineación pedida.

## Fecha: 2026-09-03 (5)

### v2.40: logo real y ajustes de layout en el PDF de Orden de Servicio

**Logo:** `LOGO_HLS` (antes vacío, mostraba un placeholder punteado) ahora es el logo real de HLS, reconstruido como SVG a partir de la imagen provista por el usuario — no es una copia rasterizada: cada rectángulo del ícono se extrajo por coordenadas exactas y el texto ("HLS Soluciones Informáticas", corregido desde "Servicios Informáticos") es texto SVG real, nítido a cualquier tamaño. Agregado en `frontend/src/utils/empresa.js`.

**Ajustes de layout** (`frontend/src/utils/ordenServicioDoc.js`):
- Encabezado: datos de la empresa centrados, nombre "HLS Soluciones informaticas" agrandado (11pt → 13pt); recuadro del logo agrandado de 24×11mm a 24×24mm cuadrado para que el texto del logo no quede achicado.
- Título: el N° de OT pasa a estar junto a "Orden de Servicio" (antes en el recuadro de la derecha); ese recuadro ahora muestra la Fecha.
- Sección "Datos de Cliente — Contacto": reordenada — Dirección, luego Ciudad-Comuna (unificados en un solo campo separados por guion), Email Cliente arriba de Teléfono, Contacto/Email Contacto/Fono Contacto al final.
- Firma: "Nombre · RUT · Fecha" y el nombre del técnico centrados respecto al título de la línea de firma.
- Contactos adicionales: ahora también muestra la dirección del contacto (antes solo cargo/fono/email).
- Contacto principal: dejó de ser opt-in (checkbox en el modal de opciones) — ahora se incluye siempre en el PDF si la orden tiene datos de contacto (`ModalOpcionesPDF.jsx` muestra el nombre como texto fijo, sin checkbox).

**Verificación:** `npm run build` OK. Renderizado real con datos de prueba vía Chrome headless para cada cambio (no solo build).

## Fecha: 2026-09-03 (4)

### v2.39: menú "Más" (PDF / Cotización) en el formulario de OT, reemplaza el botón PDF suelto

El botón "PDF" agregado en v2.38 al formulario de la OT se reemplazó por un menú desplegable "Más" (mismo patrón visual `···` que ya usan Clientes/Equipos/Ordenes en el listado), con dos opciones: **Cotización** y **PDF**. Ambas traen los datos frescos de la orden (`GET /api/ordenes/:id`) antes de abrir el modal de PDF o navegar a `/cotizaciones`.

- Nuevo componente `frontend/src/components/ordenes/OrdenFormAcciones.jsx`: botón "..." + dropdown con `position: fixed` via `getBoundingClientRect` (igual que `OrdenAcciones.jsx`), pero reducido a los 2 ítems que tienen sentido dentro del formulario (no incluye Ver/Editar/Eliminar/Informe, que ya están cubiertos por el propio formulario o no aplican).
- `OrdenTrabajo.jsx`: botón "Más" movido al final de la fila de acciones (Cancelar → Guardar Cambios → Guardar/Cerrar → Más), visible solo cuando la orden ya tiene `id` (se guardó al menos una vez).

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-03 (3)

### v2.38: "Guardar" en OT nueva ya no obliga a salir + botón PDF en el formulario

**Problema:** al crear una orden nueva, el único botón disponible ("Guardar Orden") guardaba y siempre volvía al mantenedor de órdenes. Para generar el PDF había que salir, volver a entrar al listado y usar el menú "..." → PDF. En edición ya existía "Guardar Cambios" (se queda en la orden), pero no en creación.

**Solución:**
- `backend/routes/ordenes.js` (POST `/`): ahora devuelve `id` y `numeroOrden` de la orden recién creada (antes solo `{ msg }`), necesario para poder seguir editándola sin recargar el listado.
- `OrdenTrabajo.jsx`:
  - El botón "Guardar" (guarda sin salir) ahora aparece también al crear una orden nueva, no solo al editar. Si la orden es nueva, guarda, toma el `id` devuelto por el backend y deja el formulario en modo edición (mismo comportamiento que ya tenía "Guardar Cambios").
  - Botón "PDF" nuevo en el formulario (junto a Cancelar), visible apenas la orden tiene `id` (se guardó al menos una vez). Trae los datos frescos de la orden y abre el mismo modal de opciones de PDF que ya se usaba desde el listado.
  - El botón grande inferior sigue guardando y saliendo de un solo clic ("Guardar Orden" / "Cerrar" en edición), para quien prefiera ese flujo.

**Verificación:** `npm run build` OK en frontend, `node --check` OK en el backend modificado.

## Fecha: 2026-09-03 (2)

### v2.37: flecha de despliegue en "Otros Contactos" y "Otras Direcciones / Sucursales"

Agregado ícono `ChevronDown`/`ChevronUp` (rota según el estado desplegado/colapsado) en el encabezado de ambas secciones del formulario de OT (`OrdenFormCliente.jsx`), mismo patrón visual que ya usaban "Adjunto" e "Información Interna". Orden dentro del label: flecha → checkbox → ícono de sección → texto. El checkbox sigue siendo el que controla mostrar/ocultar la sección.

**Verificación:** `npm run build` OK.

## Fecha: 2026-09-03

### v2.36: Modales sin cierre accidental, técnico asignado obligatorio, ajustes en el PDF

**Problema:** al hacer clic afuera de una ventana emergente por error, se cerraba y se perdían los datos que se estaban completando. Además, la Orden de Trabajo se podía guardar sin técnico asignado pese a que el campo mostraba `*` como obligatorio — el `<form noValidate>` y el botón "Guardar Cambios" (`type="button"`, no dispara validación nativa) desactivaban el `required` HTML.

**Solución:**
- Modales: eliminado el cierre por clic en el fondo oscuro en los 8 popups que lo tenían — `ModalContactos.jsx`, `ModalOpcionesPDF.jsx`, `ClienteFormulario.jsx` (detalle de contacto), `OrdenFormCliente.jsx` (detalle/editar/registrar cliente, ver adjunto) y `OrdenFormEquipo.jsx` (detalle/editar equipo). Ahora solo cierran con su botón X/Cancelar.
- `OrdenTrabajo.jsx`: validación explícita de Técnico Asignado antes de guardar (mismo patrón ya usado para Cliente/RUT).
- PDF de Orden de Servicio (`ordenServicioDoc.js`): eliminada la línea "Emitida el [fecha]" bajo el título; campo "Email" en "Datos de Cliente" renombrado a "Email Cliente" para no confundirse con "Email Contacto".

**Verificación:** `npm run build` OK en frontend tras cada cambio. Cambios solo en frontend, sin tocar backend ni base de datos.

## Fecha: 2026-09-01 (2)

### v2.35: PDF de Orden de Servicio — quitar degradés y truco de fondo, más compatible con celular

**Problema:** al probar el PDF de v2.34 desde el celular, el fondo se veía parchado (más claro en unas zonas, más oscuro en otras, distinto a la vista en computador) y el número de folio salió de otro color. Causa: los degradés (`linear-gradient` en el folio y en la barra de acento del encabezado) y el truco `background-clip: content-box` para recortar el fondo gris no se respetan igual en todos los motores de impresión/lectura de PDF — funcionan bien en Chrome desktop pero no están garantizados en todos los visores móviles.

**Solución** (`frontend/src/utils/ordenServicioDoc.js`):
- Folio y barra de acento del encabezado: de degradé a color sólido (`#0C4A8C`). Los colores sólidos se preservan de forma consistente entre motores; los degradés no.
- Fondo de página: en vez de `background-clip: content-box` sobre `body`, ahora es una caja propia (`.page`, con su padding y fondo) — más simple y sin depender de que el visor interprete igual ese modo de recorte.
- Sombras de las tarjetas: de dos capas suaves a una sola más nítida, para evitar que se rasterice distinto (parchado) según el motor.

**Verificación:** `npm run build` OK. Probado en Chrome desktop (igual que antes). Pendiente de confirmar en celular tras el deploy — es el caso que reportó el problema.

### v2.34: PDF de Orden de Servicio — segunda pasada visual (fondo, tarjetas, logo Brother)

**Problema:** después de v2.33 el documento seguía viéndose "muy plano" (feedback directo probando el PDF) — la sombra de las tarjetas era casi imperceptible (4% de opacidad) y todo el documento usaba el mismo celeste pálido sobre página blanca, sin contraste de valor real en ningún lado.

**Solución** (`frontend/src/utils/ordenServicioDoc.js`, `frontend/src/utils/empresa.js`):
- Fondo de página gris-azulado (`#EEF2F7`) y tarjetas de sección pasadas a blanco puro, con sombra real de dos capas (antes 4%, ahora 10%+6%) — las tarjetas "flotan" en vez de mezclarse con la página.
- El encabezado (logo + datos de empresa + Brother) pasa a tener su propia tarjeta blanca (`.header-card`), igual que el resto de las secciones — antes quedaba flotando directo sobre el fondo, sin borde propio.
- Rail de acento de los títulos de sección más grueso (3pt → 5pt).
- Márgenes de página movidos de `@page margin` a `padding` del body con `background-clip: content-box`, para que el fondo gris quede como un marco parejo en los 4 lados (arriba, abajo y costados) en vez de depender de que el motor de impresión respete `@page` de forma pareja en todos los ejes.
- Logo de Brother real (`LOGO_BROTHER` en `empresa.js`), SVG oficial descargado de Wikimedia Commons, en vez del marcador punteado. El logo de HLS sigue pendiente (no se agregó ningún archivo propio).

**Verificación:** `npm run build` OK. Probado generando el PDF real con Chrome headless y datos de cliente ficticios — una sola hoja, sombra y marco visibles, logo Brother nítido en su caja de 20mm×8mm.

### v2.33: PDF de Orden de Servicio — pulido visual manteniendo el mismo estilo

**Cambios** (`frontend/src/utils/ordenServicioDoc.js`), sin tocar estructura ni datos:
- Chip de "Garantía" y chips de insumos unificados a píldora (antes radios distintos, 10pt y 9pt).
- Título "Orden de Servicio" con más peso (13pt → 15pt) para no competir en tamaño con el nombre de la empresa.
- RUT, teléfonos, serie y contador de páginas con cifras tabulares (`font-variant-numeric: tabular-nums`) para que las columnas de números alineen.
- Hairline antes de las firmas, igual al que ya tenía el encabezado.
- Chips con borde propio para no fundirse con el fondo de la tarjeta.

**Verificación:** `npm run build` OK.

### v2.32: PDF de Orden de Servicio — agregar RUT del cliente

Campo "RUT" agregado en la sección "Datos de Cliente — Contacto" del PDF, debajo de "Cliente" (`frontend/src/utils/ordenServicioDoc.js`). El dato ya llegaba en `orden.rut` desde el backend, solo faltaba mostrarlo.

### v2.31: el primer contacto de un cliente siempre es el principal

**Problema:** "contacto principal" no tenía respaldo en la base de datos — ninguna columna `orden`/`principal` en `clientes_contactos`. Era una convención que se sostenía solo porque el `GROUP_CONCAT` no tenía `ORDER BY` y MySQL devolvía las filas por `id` de casualidad. En `deploy/cloud` (Postgres) esa casualidad no se daba: `STRING_AGG(DISTINCT ...)` ordena alfabéticamente, así que en producción el "primer contacto" ya no era el principal.

**Solución:**
- `backend/routes/clientes.js` — `ORDER BY co.id` / `d.id` dentro de los `GROUP_CONCAT`/`STRING_AGG` de contactos y direcciones (GET `/` y GET `/:id`), en ambas ramas. En `deploy/cloud` se reescribió con subqueries correlacionadas en vez de `LEFT JOIN` + `GROUP BY` + `DISTINCT`, que además colapsaba contactos con datos idénticos.
- `ClienteFormulario.jsx` — si hay contactos adicionales, exige nombre en el contacto principal antes de guardar (evita que se vacíe y el siguiente contacto pase a ser principal sin darse cuenta).
- `OrdenFormCliente.jsx` — en "Otros Contactos" de la OT, ya no se puede volver a agregar el contacto elegido arriba en la orden (antes solo se filtraban los ya agregados como extra).

**Verificación:** `npm run build` OK en ambas ramas. Probado contra MySQL local: cliente con principal alfabéticamente posterior a un extra mantiene el orden correcto tras guardar y recargar.

## Fecha: 2026-08-31 (4)

### v2.30: PDF de Orden de Servicio — layout más compacto para entrar en una sola hoja

**Problema:** el documento generado en v2.29 solía ocupar 2 hojas incluso con contenido moderado: cada sección era una tarjeta con bastante padding/margen, los cuadros de texto (Falla/Informe Técnico/Observaciones) reservaban 14mm de alto mínimo aunque tuvieran poco texto, y el bloque de firma dejaba 14mm de aire arriba de la línea.

**Solución:** `frontend/src/utils/ordenServicioDoc.js` — márgenes de página, tipografía, padding de secciones y separación entre bloques más chicos; se saca el alto mínimo fijo de los cuadros de texto (ahora ocupan solo lo que su contenido necesita); espacio de firma reducido de 14mm a 7mm. Mismo contenido y orden de datos, solo se aprieta la maquetación.

**Verificación:** `npm run build` OK en frontend. Nota: si una orden tiene mucho texto cargado en Falla/Informe/Observaciones, puede seguir necesitando una segunda hoja — eso es volumen real de contenido, no diseño.

## Fecha: 2026-08-31 (3)

### v2.29: PDF de Orden de Servicio (implementación real, reemplaza el placeholder de v2.27) + limpieza en el visor de adjuntos

**Cambios:**
- Botón "PDF" del menú de acciones de la OT: en vez de `alert("Próximamente")`, abre `ModalOpcionesPDF` (nuevo) — deja elegir qué insumos, contactos adicionales, direcciones adicionales y secciones (falla/incidencia, informe técnico, observaciones, firma) entran en el documento, con "Todos/Ninguno" por grupo. Por defecto reproduce el informe en papel: contacto principal + insumos cargados; los extras son opt-in.
- `frontend/src/utils/ordenServicioDoc.js` (nuevo) — genera el HTML imprimible de la Orden de Servicio (membrete de empresa, datos de cliente/contacto, datos de equipo/técnico, insumos como chips, secciones de texto, pie con firma y condiciones legales). Diseño con tarjetas de fondo tenue por sección, barra de acento en vez de línea completa en los títulos, folio como badge con degradé y chips rellenos — mismo orden de datos que el informe en papel, solo cambia la piel visual.
- `frontend/src/utils/empresa.js` (nuevo) — datos de la empresa y texto legal del pie, centralizados para reusar en otros documentos a futuro.
- `frontend/src/utils/imprimir.js` (nuevo) — `imprimirHtml()`, genérico: imprime cualquier HTML armado en un iframe oculto (mismo patrón que ya usaba `imprimirAdjunto()` en `OrdenFormCliente.jsx`, ahora reutilizable).
- El PDF se genera con el diálogo de impresión del navegador ("Guardar como PDF"); el modal indica que en "Más ajustes" se puede desmarcar "Encabezados y pies de página" para sacar el título/URL que Chrome agrega arriba y abajo de cada hoja — es una preferencia del navegador, no controlable desde la página.
- `OrdenFormCliente.jsx` — en el visor de adjuntos, el botón "Descargar" de abajo ya no se muestra para adjuntos PDF: el visor nativo del navegador (el `<iframe>` que renderiza el PDF) ya trae su propia barra con impresión/descarga, así que el botón de la app era redundante. Para imágenes se mantienen "Imprimir" y "Descargar" igual que antes.

**Verificación:** `npm run build` OK en frontend.

## Fecha: 2026-08-31 (2)

### v2.28: Órdenes de Trabajo — la edición y el cambio de cliente ya no arrastran contacto/direcciones obsoletos

**Problema:**
- Al editar un cliente desde dentro del formulario de OT, si se le cambiaba el nombre al contacto principal (o a una dirección/contacto extra ya cargados en la OT), la resincronización los perdía: buscaba la coincidencia por nombre/dirección exacto y, al no encontrarlo, dejaba los datos viejos en la OT.
- Al reseleccionar en la OT el mismo cliente que ya estaba cargado (modo edición), el código cortaba con un `return` temprano y no reflejaba cambios que se le hubieran hecho al cliente por fuera de la OT (razón social, dirección, rut, email, fono).
- Al elegir un cliente nuevo o distinto en la OT, se autocompletaba `contacto`/`fonoContacto`/`emailContacto` con el contacto principal registrado del cliente, asumiendo que siempre es el correcto.

**Solución:**
- `frontend/src/components/ordenes/OrdenFormCliente.jsx` — al guardar la edición de un cliente, además de buscar el contacto/dirección/contacto-extra por nombre, si no hay coincidencia se lo sigue por la posición que ocupaba en la lista del cliente antes del guardado (se arma `todosContactos`/`direcciones`/`contactosExtra` "antes" y "después" con los mismos parsers). Así un renombrado no rompe el vínculo con la OT.
- `frontend/src/pages/OrdenTrabajo.jsx` — al seleccionar el mismo cliente en modo edición, ahora sí se refrescan sus datos propios (razón social, dirección, comuna, rut, email, fono) sin tocar equipo, contacto ni direcciones/contactos extra. Al elegir un cliente nuevo o distinto, `contacto`/`fonoContacto`/`emailContacto` quedan vacíos en vez de autocompletarse con el contacto principal del cliente.

**Verificación:** `npm run build` OK en frontend.

## Fecha: 2026-08-31

### v2.27: Ajustes UI en Órdenes de Trabajo — buscador de contacto y botón PDF

**Cambios:**
- `frontend/src/components/ordenes/OrdenFormCliente.jsx` — el campo "Buscar Contacto" (antes "Buscar Contacto (por nombre o correo)", ahora solo "Buscar Contacto") ya no usa un `maxWidth` fijo de 268px: se envuelve en un grid con la misma fórmula (`repeat(auto-fill, minmax(200px, 1fr))`, gap 20px) que usa `.of-form-grid` en la fila de Email/Fono/Contacto de abajo, así queda con el mismo ancho que el campo Email en cualquier tamaño de pantalla.
- `frontend/src/components/ordenes/OrdenAcciones.jsx` — nuevo botón "PDF" (ícono `FileDown`) en el menú de acciones de cada orden, junto a Informe/Cotización. Todavía no genera nada: el `onClick` solo muestra `alert("Próximamente")` como placeholder hasta que se implemente la generación del PDF de la OT.

**Verificación:** `npm run build` OK en frontend.

## Fecha: 2026-08-25 (5)

### v2.26: Rendimiento — cache en el frontend y gzip en el backend para el cambio entre mantenedores

**Problema:** en producción (Vercel/Render, backend en plan free), cambiar de mantenedor (Clientes → Equipos → Órdenes de Trabajo) tardaba en mostrar los datos en cada cambio, no solo en la primera carga del día.

**Causa:** dos cosas independientes se sumaban:
- El backend no comprimía las respuestas (sin `compression`), así que todo el JSON viajaba entero — el listado de OT trae ~50 columnas y el de clientes concatena direcciones y contactos por fila.
- El frontend no tenía cache entre páginas: cada `useEffect` de montaje (`Clientes.jsx`, `Equipos.jsx`, `OrdenTrabajo.jsx`) volvía a pedir el dataset completo, incluso volviendo a un mantenedor visitado segundos antes. OT además siempre pedía clientes y equipos completos al montar, aunque solo se usan al abrir el formulario.

**Solución:**
- `backend/server.js` (ambas ramas) — `app.use(compression())` antes de las rutas. `backend/package.json` — agregada la dependencia `compression`.
- `frontend/src/services/cache.js` (nuevo) — cache en memoria de listados con TTL de 60s y deduplicación de requests en vuelo (`getCached`), más `invalidar(prefijo)`.
- `frontend/src/services/api.js` — el interceptor de respuesta invalida automáticamente el cache del recurso ante cualquier escritura (POST/PUT/DELETE), así ninguna pantalla necesita invalidar a mano.
- Migrados a `getCached` los listados de `Clientes.jsx`, `Equipos.jsx`, `OrdenTrabajo.jsx` (órdenes, clientes, equipos) y `GestionUsuarios.jsx`. Los `GET /:id` y el correlativo de OT siguen siendo requests directos, siempre frescos.
- `Clientes.jsx` y `Equipos.jsx` ganan estado de carga (`loading`), igual al que ya tenía OT, para no mostrar la tabla vacía mientras llega la primera respuesta.

**Verificación:** `npm run build` OK en frontend. Backend levanta sin errores con `compression` cargado. Revisado a mano que ningún `GET /:id` ni el correlativo de OT quedaron cacheados (evita repetir el bug de adjuntos de v2.25) y que las mutaciones de Usuarios (rutas bajo `/api/auth/...`) invalidan el listado `/api/auth/usuarios` por prefijo compartido. Pendiente: confirmar en el navegador contra producción que el segundo cambio de mantenedor ya no dispara request nueva.

## Fecha: 2026-08-25 (4)

### v2.25: Rendimiento — el listado de Órdenes de Trabajo ya no trae los adjuntos

**Problema:** cargar datos en producción (Vercel/Render) era lento, sobre todo Órdenes de Trabajo.

**Causa:** el listado pide hasta 10.000 órdenes en un solo request (`GET /api/ordenes?page=1&limit=10000`) y el backend hacía `SELECT *`, que incluye la columna `adjunto`: hasta 2 archivos de 5MB en base64 por orden (~13MB por fila). La tabla de listado nunca muestra el adjunto, solo se necesita al abrir una orden puntual.

**Solución:**
- `backend/routes/ordenes.js` (ambas ramas, `GET /`) — `SELECT *` reemplazado por la lista explícita de columnas sin `adjunto`. `GET /:id` no se toca, sigue trayendo la fila completa.
- `frontend/src/pages/OrdenTrabajo.jsx` — `editarOrden` y `verOrden` tomaban la fila directo del listado y leían `orden.adjunto` ahí mismo; sin el cambio de backend, guardar cualquier orden abierta así habría **borrado su adjunto** (el PUT manda `adjuntos: []`, que el backend interpreta como `null`). Ahora ambas funciones piden la orden completa por `id` (`GET /api/ordenes/:id`, endpoint que ya existía) antes de abrir el formulario.

**Verificación:** probado extremo a extremo contra MySQL local — creada una orden con adjunto real, confirmado que no aparece en el listado pero sí en el detalle, reenviado el mismo adjunto vía PUT (simulando `editarOrden` ya arreglado) y verificado que persiste. Reproducido también el bug que se evita: un PUT con `adjuntos: []` deja el adjunto en `null`. `npm run build` OK en ambas ramas.

---

## Fecha: 2026-08-25 (3)

### v2.24: Limpieza de código muerto (frontend)

**Motivo:** chequeo general del proyecto encontró componentes y CSS sin ningún importador ni uso real. No cambia comportamiento ni apariencia — nada de lo borrado se renderizaba.

**Archivos eliminados:**
- `frontend/src/components/clientes/ClienteExpandido.jsx` (149 líneas) — sin importadores; `Clientes.jsx` usa `ClienteLista` → `ClienteAcciones`, no este componente.
- `frontend/src/components/clientes/ClienteExpandidoAcciones.jsx` (59 líneas) — muerto por arrastre, su único importador era `ClienteExpandido.jsx`.

**Archivos modificados:**
- `frontend/src/styles/clientes-componentes.css` — eliminadas ~263 líneas de reglas exclusivas de `ClienteExpandido` (incluye restos de `OTAsociadas.jsx`, ya borrado en julio: `.btn-nueva-ot-header`, `.btn-editar-header`, `.btn-eliminar-header`, `.ots-asociadas`). Se conservaron las clases `acciones-*` (viven en `index.css` y las comparten `ClienteAcciones`, `EquipoAcciones`, `OrdenAcciones`, `UsuarioAcciones`, `OrdenFormCliente`).
- `frontend/src/App.jsx` — quitado el import duplicado de `./styles/index.css` (ya se importaba en `main.jsx`).

**Verificación:** `npm run build` OK (CSS del bundle: 45.41 kB → 41.87 kB). Sin referencias colgantes (`grep` de las clases y del componente sin resultados).

---

## Fecha: 2026-08-25 (2)

### v2.23: la paginación ya sobrevive a F5 en los 4 listados

**Problema:** estando en una página distinta de la 1 en Clientes, Órdenes, Equipos o Usuarios, al recargar con F5 la lista volvía a la página 1.

**Causa:** el `useEffect` que resetea la paginación al cambiar un filtro también corre en el montaje del componente (`useEffect` siempre se ejecuta después del primer render; el array de dependencias solo controla las corridas *siguientes*). Ese efecto pisaba con un `1` el valor recién restaurado desde `sessionStorage`. Por esto la persistencia de Clientes (v2.11) nunca funcionó de verdad, y el fix de Órdenes de más abajo (v2.22) tenía el mismo defecto de nacimiento. Equipos y Usuarios directamente no tenían persistencia.

**Solución:** nuevo hook compartido `frontend/src/hooks/usePaginacion.js`:
- `usePaginaPersistente(clave, filtros)` — restaura y guarda la página en `sessionStorage`, con una guarda `useRef` que omite el reset-por-filtro en el montaje (la corrección de fondo).
- `useClampPagina(pagina, setPagina, totalPaginas)` — evita quedar en una página vacía al eliminar el último registro de la última página.

Aplicado en `pages/Clientes.jsx`, `pages/OrdenTrabajo.jsx`, `pages/Equipos.jsx` y `pages/GestionUsuarios.jsx`, cada uno con su propia clave (`pagClientes`, `pagOrdenes`, `pagEquipos`, `pagUsuarios`). Equipos y Usuarios ganan persistencia y clamp que no tenían.

**Verificación:** confirmado en el navegador por el usuario — página 3 + F5 se mantiene en la página 3; escribir en un filtro sí vuelve a la página 1 (comportamiento intencional, evita quedar en una página que el resultado filtrado ya no tiene). `npm run build` OK.

---

## Fecha: 2026-08-25

### v2.22: la paginación de Órdenes de Trabajo ya no vuelve a la página 1 al editar/cancelar

**Problema:** estando en la página 2 o superior del listado de Órdenes de Trabajo, al abrir una orden con Editar y dar Cancelar (o la X del header) la lista volvía a la página 1. Lo mismo pasaba al Guardar Cambios de una orden existente y al Eliminar una orden.

**Causa:** `fetchOrdenes()` hacía `setPaginaActual(1)` de forma incondicional, y `cerrarFormulario()`, `guardarOrden()` y `eliminarOrden()` la llaman para refrescar la lista tras cada acción.

**Solución** (`frontend/src/pages/OrdenTrabajo.jsx`, mismo patrón que Clientes v2.11):
- Quitado el reset incondicional de `fetchOrdenes()`.
- `paginaActual` se inicializa desde `sessionStorage` y se persiste en cada cambio.
- Clamp para no quedar en una página vacía si se elimina el último registro de la última página.
- Al crear una orden **nueva** sí se salta a la página 1: el backend ordena por `id DESC`, así que la orden nueva queda primera y hay que verla.

**Verificación:** `npm run build` OK.

---

## Fecha: 2026-08-24 (2)

### Validación de formato de email en todos los ingresos de correo del sistema

**Problema:** Al editar un cliente se podía guardar un correo sin @ (y lo mismo podía pasar en cualquier otro formulario con email).

**Regla:** todo email **escrito a mano** se valida con formato básico `texto@texto.texto`. Los emails vacíos siguen siendo válidos (el campo es opcional). Mensaje corto: `Email inválido (...).`

**Cambios frontend:**
- `frontend/src/utils/helpers.js` — nueva función compartida `validarEmail(v)`.
- `frontend/src/components/clientes/ClienteFormulario.jsx` — valida Email empresa, Email contacto y contactos adicionales.
- `frontend/src/components/clientes/ModalContactos.jsx` — valida al guardar el modal de contactos adicionales.
- `frontend/src/pages/OrdenTrabajo.jsx` — `guardarOrden` valida Email, Email Contacto y contactos extra de la OT.
- `frontend/src/components/usuarios/UsuarioFormulario.jsx` — valida Correo del usuario.

**Cambios backend (ambas ramas):**
- `backend/routes/clientes.js` — POST/PUT rechazan 400 "Email inválido" si `email`, `contacto_email` o algún contacto adicional tiene formato inválido.
- `backend/routes/auth.js` — `/registrar` y `/actualizar-usuario/:id` rechazan 400 si el correo del usuario es inválido.

### Fix no se podía escribir en Email/Email Contacto de la OT + mensaje de cliente registrado

**Problema:** En Nueva/Editar Orden no se podía escribir en los campos Email y Email Contacto (ni en el email de contactos extra): cada tecla se revertía. En el formulario de Cliente sí funcionaba.

**Causa:** El helper compartido `upperInput()` llama a `el.setSelectionRange()`, que **lanza error en inputs `type="email"`** (la API de selección no existe para ese tipo). El onChange crasheaba antes de actualizar el estado y el input controlado volvía al valor anterior. Los emails del Cliente nunca usaron `upperInput`, por eso ahí funcionaba.

**Solución (v2.21):**
- `frontend/src/components/ordenes/OrdenFormCliente.jsx` — los 3 campos email de la OT usan `e.target.value` directo (igual que Clientes; respetan mayúsculas/minúsculas tal como se escriben).
- `frontend/src/utils/helpers.js` — `upperInput()` blindado con try/catch alrededor de la selección para que nunca más congele un input.

**Mejoras acompañantes (v2.20):**
- Mensaje tras "+ Registrar en Clientes" desde la OT en una sola línea: `Cliente registrado (CL-0019). Ya puede guardar la orden.`
- `noValidate` agregado a los `<form>` de OT, Cliente y Usuarios: el navegador ya no intercepta el guardado con su globo nativo de email — solo mandan nuestros avisos cortos ("Email inválido (...)", solo exige la @).

---

## Fecha: 2026-08-24

### RUT obligatorio + Razón Social obligatoria + RUT único robusto (fix web aceptaba duplicados/vacíos)

**Problema:** En la web se podían crear clientes con el mismo RUT o con RUT vacío.

**Causas:**
1. Frontend y backend solo validaban duplicado/formato **si el RUT venía con texto** (`if (rut && ...)`) — vacío pasaba siempre.
2. La comparación de duplicados solo quitaba puntos y espacios pero exigía guion+DV idénticos: un RUT guardado en BD con otro formato (sin guion, `k` minúscula) no matcheaba y el duplicado pasaba.
3. Bug en los chequeos de la OT: `dig()` usaba `[^0-9]` y **borraba la K** del dígito verificador.
4. El backend no validaba formato ni dígito verificador.

**Reglas nuevas (datos mínimos para crear/editar cliente):**
- **Razón Social**: obligatoria.
- **RUT**: obligatorio, válido (módulo 11) y único. Nombre de contacto queda opcional.
- **Comodín "19"**: escribir `19` en el campo RUT cuando no se conoce el RUT del cliente. Se puede usar en **todos los clientes que se quiera** (no es único ni se valida formato) y **permite repetir la Razón Social** (ej: varios clientes "SIN NOMBRE" con rut 19). Exento también del chequeo "el RUT pertenece a otro cliente" al guardar OT y de los avisos de duplicado, incluido el botón "+ Registrar en Clientes" desde la OT (crea directo sin chequear nada).

**Cambios frontend:**
- `frontend/src/utils/helpers.js` — nueva función compartida `normalizarRut(v)`: solo dígitos + K en mayúscula (`12.345.678-k` → `12345678K`). Ignora cualquier formato guardado.
- `frontend/src/components/clientes/ClienteFormulario.jsx` — en `handleSubmit`: valida Razón Social obligatoria, RUT obligatorio, RUT válido y duplicado comparando con `normalizarRut()` (excluye al cliente en edición).
- `frontend/src/pages/OrdenTrabajo.jsx` — chequeos de `guardarOrden` (existencia del cliente, dueño del RUT) ahora comparan con `normalizarRut()` (la K ya no se pierde). El filtro de búsqueda por dígitos del buscador no se tocó.
- `frontend/src/components/ordenes/OrdenFormCliente.jsx` — chequeo local de duplicado en "Registrar en Clientes" desde OT usa `normalizarRut()`.

**Cambios backend (`backend/routes/clientes.js`, ambas ramas):**
- Nuevos helpers: `normalizarRut()`, `validarRutChileno()` (formato + módulo 11), `buscarDuplicadoRut(rut, excluirId)` — trae los clientes y compara normalizado en JS, así matchea cualquier formato viejo guardado en la BD (MySQL y PostgreSQL comparten la misma lógica).
- `POST /api/clientes` y `PUT /api/:id`: rechazan 400 si falta Razón Social ("Complete la Razón Social del cliente"), si falta RUT ("Complete el RUT del cliente") o si el RUT es inválido; rechazan duplicado con el código CL-XXXX existente.
- La comparación incluye también clientes desactivados (activo=0).

**Nota:** Los clientes viejos sin RUT o con RUT inválido quedarán bloqueados al EDITAR hasta completarles un RUT válido y único. Sin migración de BD.

---

## Fecha: 2026-08-11

### Ocultar campo Garantía en el listado de Orden de Trabajo

**Problema:** El usuario no quería ver el campo "Garantía" en el mantenedor de OT (listado). Se mantiene el check en el formulario de nueva/editar orden para poder guardar el dato.

**Archivos modificados (solo frontend):**
- `frontend/src/components/ordenes/OrdenLista.jsx` — eliminados el filtro "Garantía", la columna de la tabla y el badge de las tarjetas
- `frontend/src/pages/OrdenTrabajo.jsx` — eliminados el estado `filtroGarantia`, su lógica de filtrado y el paso de props

**Se mantiene visible:**
- `frontend/src/components/ordenes/OrdenFormDatos.jsx` — el checkbox "Garantía" sigue en el formulario (al final de la fila de fechas, después de Compra) y `esGarantia` se guarda normalmente.

**Nota:** El valor `es_garantia` se sigue guardando en la DB (no se pierde data al editar), solo se ocultó del listado.

### Ocultar campo Serie en la vista del mantenedor de Equipos

**Problema:** El usuario no quería ver el campo "Serie" en la vista del mantenedor de Equipos (tabla, tarjetas y filtro). Se mantiene en el formulario de ingreso/edición de equipos para poder guardar el dato.

**Archivos modificados (solo frontend):**
- `frontend/src/components/equipos/EquipoTabla.jsx` — eliminada la columna "Serie"
- `frontend/src/components/equipos/EquipoCard.jsx` — eliminada la fila "Serie" en tarjetas
- `frontend/src/components/equipos/FiltrosEquipo.jsx` — eliminado el filtro de Serie
- `frontend/src/pages/Equipos.jsx` — eliminados el estado `filtroSerie` y su lógica

**Se mantiene visible:**
- `frontend/src/components/equipos/EquipoFormulario.jsx` — el campo "Serie" sigue en el formulario de ingreso/edición (junto a Modelo) y se guarda normalmente.

**Nota:** La serie se sigue guardando en la DB. Se conserva también en `OrdenFormEquipo.jsx` (búsqueda por serie en OT).

### Acciones en menú desplegable "..."

**Problema:** Los botones de acción (Ver, Editar, Eliminar, Informe, Cotización, OT) ocupaban mucho espacio en filas y tarjetas.

**Archivos nuevos:**
- `frontend/src/components/equipos/EquipoAcciones.jsx` — menú "..." con Ver/Editar/Eliminar
- `frontend/src/components/clientes/ClienteAcciones.jsx` — menú "..." con OT/Cotización/Ver/Editar/Eliminar
- `frontend/src/components/ordenes/OrdenAcciones.jsx` — menú "..." con Informe/Cotización/Ver/Editar/Eliminar

**Archivos modificados:**
- `frontend/src/components/equipos/EquipoTabla.jsx` y `EquipoCard.jsx` — usan `EquipoAcciones`
- `frontend/src/components/clientes/ClienteLista.jsx` — usa `ClienteAcciones` (tabla y tarjetas)
- `frontend/src/components/ordenes/OrdenLista.jsx` — usa `OrdenAcciones` (tabla y tarjetas)
- `frontend/src/styles/index.css` — estilos `.acciones-menu`, `.acciones-menu-btn`, `.acciones-dropdown`, `.acciones-item` (variantes ver/edit/delete/ot/cotizacion/informe)

**Detalles técnicos:**
- Dropdown usa `position: fixed` con posición calculada via `getBoundingClientRect()` + `z-index: 9999` para que no se recorte dentro del `.table-wrapper` (que tiene `overflow-x: auto`)
- Cierra al hacer clic fuera (patrón `useRef` + `mousedown`)

### Distribución de ancho de la tabla OT alineada con otros mantenedores

**Problema:** La tabla de OT usaba `table-layout: fixed` y anchos fijos en píxeles (`100px`, `190px`, etc.), quedando mal distribuida frente a Clientes/Equipos que usan distribución automática.

**Archivos modificados:**
- `frontend/src/components/ordenes/OrdenLista.jsx` — eliminados los anchos inline de las columnas
- `frontend/src/styles/OrdenTrabajo.css` — quitado `table-layout: fixed` del listado `.ot-list-wrap table` (el del formulario `.of-wrap table` se mantiene)

### Compactación del formulario "Datos de la Orden"

**Problema:** La sección "Datos de la Orden" ocupaba demasiado espacio en alto; N° Orden y Fecha se veían muy grandes y los labels apilaban el alto.

**Archivos modificados:**
- `frontend/src/components/ordenes/OrdenFormDatos.jsx`:
  - Título "Datos de la Orden" ahora a la izquierda en la misma fila que los campos (`.of-head-row`)
  - Campos N° Orden y Fecha en layout inline (label al lado del input, clase `.of-f-inline`)
  - N° Orden con clase `.of-f-num` (más angosto)
  - Checkbox Garantía movido al final de la fila de fechas, después de Compra
- `frontend/src/styles/OrdenTrabajo.css`:
  - `.of-head-row` — fila flex con el título a la izquierda (`min-width: 110px`, nowrap) y los campos al lado
  - `.of-f-inline` — label e input en la misma fila; inputs con `max-width: 150px`; `.of-f-num` con `max-width: 110px`
  - `.of-dates` — 5 columnas (Ingreso, Término, Entrega, Compra, Garantía)
  - Inputs del form OT compactos en alto: `padding: 2px 8px`, `line-height: 1.3` (mantiene `font-size: .82rem`)
  - Ancho máximo del formulario reducido de `900px` a `720px` (en `OrdenTrabajo.jsx`)

**Layout final de "Datos de la Orden":**
- Fila 1: `Datos de la Orden` (título) | `N° Orden` | `Fecha`
- Fila 2: `Ingreso` | `Término` | `Entrega` | `Compra` | `Garantía`

### Paginación en mantenedor de Usuarios

**Problema:** El mantenedor de usuarios no tenía paginación; se listaban todos los usuarios de una vez (a diferencia de Clientes, Equipos y OT que usan 4 por página).

**Archivo modificado (solo frontend):**
- `frontend/src/pages/GestionUsuarios.jsx`:
  - Estado `paginaActual` + constante `usuariosPorPagina = 4` (mismo estándar que los demás módulos)
  - Slice en frontend: `indiceInicio` + `usuariosFiltrados.slice(...)`
  - Componente `<Pagination currentPage={paginaActual} totalPages={totalPaginas} onPageChange={setPaginaActual} />` al final del bloque admin (se oculta solo si hay ≤1 página)

**Reglas replicadas desde Equipos/Clientes/OT:** 4 items por página, paginación frontend con `slice()` (no SQL), mismo componente `Pagination`.

### Buscador de Usuarios por nombre o correo

**Problema:** No había forma de filtrar la lista de usuarios.

**Archivo modificado (solo frontend):**
- `frontend/src/pages/GestionUsuarios.jsx`:
  - Estado `filtroBusqueda` con input "Buscar Usuario" (placeholder "Nombre o correo...") en la zona admin, sobre la tabla
  - Filtro case-insensitive sobre `usuario` y `email` (contiene el término, no solo inicio)
  - `useEffect` resetea a página 1 al cambiar el filtro (patrón de Equipos)
  - Botón "Limpiar" (icono `RotateCcw`) con la clase `btn-limpiar-equipos` (mismo estilo que los otros mantenedores)
  - La paginación opera sobre `usuariosFiltrados`, no sobre el dataset completo

### Fix error 500 al guardar Orden de Trabajo — placeholder de más en INSERT

**Problema:** Al guardar una OT daba error 500 con `ER_PARSE_ERROR` (`...syntax to use near '?)'`).

**Causa:** El INSERT de `backend/routes/ordenes.js` (POST) tenía **46 placeholders `?`** pero la query solo tiene **45 columnas**. El `?` sobrante quedaba literal al final del SQL (`..., 27, 23, ?)`) y MySQL lo rechazaba.

**Archivo modificado:** `backend/routes/ordenes.js` — quitado un `?` de la lista `VALUES` del INSERT (quedó 45/45). Verificado también en `deploy/cloud` (ya estaba correcto, no se tocó).

### Buscadores de Serie y Modelo en OT: solo llaman datos, sin vincular equipo

**Problema:** Antes, al buscar por serie o modelo en la OT, se vinculaba el equipo (`equipo_id`) y aparecía el badge "✓ Seleccionado". El usuario quiere que una OT pueda tener el mismo modelo con otra serie: los buscadores solo deben **llamar los datos** (equipo, marca, modelo, serie) al formulario, sin ligar el equipo.

**Archivos modificados:**

- `frontend/src/pages/OrdenTrabajo.jsx`:
  - `seleccionarEquipo` (búsqueda por serie): ya NO setea `equipoSeleccionado`; solo rellena equipo/marca/modelo/serie
  - `seleccionarEquipoPorModelo` (nuevo): rellena equipo/marca/modelo, deja serie vacía y NO vincula equipo
  - `guardarOrden`: `equipoId: null` siempre (las OT no se vinculan a equipos)
  - `editarOrden`: eliminado `cargarEquipoFresco` (no se setea `equipoSeleccionado` → sin badge al editar; los datos vienen del snapshot de la OT)
  - `equiposModeloFiltrados`: modelos únicos (deduplicados por `modelo` con `Map`) para no repetir por cada serie
  - `verOrden`: se mantiene el badge de vinculación solo en modo Ver (solo lectura)
- `frontend/src/components/ordenes/OrdenFormEquipo.jsx`: dropdown de modelo usa `seleccionarEquipoPorModelo`; quitado el texto "Solo modelo (sin serie)" y quitado el `Código` del dropdown de búsqueda por serie (solo muestra "Serie: XXX")
- `backend/routes/ordenes.js` (solo `main`/MySQL):
  - Eliminada la auto-vinculación en POST y PUT (`finalEquipoId = null`). Antes, si `equipoId` era null pero había `serie`, el backend buscaba o creaba el equipo por serie y lo ligaba. Ahora las OT solo guardan los datos copiados en sus columnas desnormalizadas (`equipo`, `modelo`, `marca`, `serie`).
  - Las OT **no crean ni registran equipos**: el inventario de Equipos se gestiona exclusivamente desde el mantenedor de Equipos. Si en la OT se ingresa un equipo que no existe, la OT se guarda igual con los datos escritos a mano (no se crea nada en `equipos`).

**Limpiado de código muerto (`backend/routes/ordenes.js`):**
- Eliminada la función sin uso `generarCodigoEquipo()`
- Eliminado `equipoId` de los destructuring de `req.body` en POST y PUT (ya no se usa)

**Nota:** No se requiere migración de base de datos. La columna `equipo_id` se mantiene (las OT antiguas conservan su valor; las nuevas quedan `NULL`). No se tocó `deploy/cloud` (pendiente de replicar el cambio de backend si se desea).

### Botones "Limpiar" en form OT solo visibles si hay datos

**Problema:** Al crear una OT nueva, los botones "Limpiar" de Avería/Actividad/Observaciones y de Insumos se mostraban siempre, aunque los campos estuvieran vacíos.

**Solución:** Ambos botones ahora solo se renderizan si hay contenido:

- `frontend/src/components/ordenes/OrdenFormAveria.jsx` — visible solo si `averia`, `actividad` u `observaciones` tienen texto
- `frontend/src/components/ordenes/OrdenFormInsumos.jsx` — visible solo si al menos un insumo tiene nombre (`insumos.some(i => i.nombre)`)

Solo frontend, idéntico en `deploy/cloud`.

### Fix: contacto principal duplicado en buscador "Buscar Contacto" de la OT

**Problema:** En el buscador de contacto por nombre o correo del form de OT, el contacto principal del cliente aparecía a veces dos veces en el dropdown.

**Causa:** `contactosDisponibles` en `frontend/src/components/ordenes/OrdenFormCliente.jsx` agregaba el contacto principal (`clienteSeleccionado.contacto_nombre`/`email`/`fono`/`cargo`) y además el campo concatenado `clienteSeleccionado.contactos` ya contiene el contacto principal (heredado de la migración a `clientes_contactos`), por lo que se mostraba duplicado.

**Solución:** Al construir `contactosDisponibles`, se filtran de los `extras` los contactos cuyo nombre **o** email coincida exactamente (case-insensitive) con el contacto principal. El principal se agrega una sola vez con flag `principal: true`.

Solo frontend, idéntico en `deploy/cloud`.

### Form OT con ancho de 900px (igual que nuevo cliente) + focus tenue en inputs y botones

**Cambios (solo frontend):**

1. **Ancho del form de OT** (`frontend/src/pages/OrdenTrabajo.jsx`): el contenedor del form de Nueva/Editar/Ver Orden cambió de `max-width: 720px` a `900px`, igual que el formulario de Nuevo Cliente (`.cf-wrap`).

2. **Focus tenue en inputs del form OT** (`frontend/src/styles/OrdenTrabajo.css`):
   - `.of-f input/select/textarea:focus`: antes `border-color: var(--primary)` (azul oscuro) + sombra 2px; ahora borde `#9AB8D9` + sombra sutil de 1px (`rgba(154,184,217,.35)`), sin outline
   - `.of-ins-item input:focus` y `.of-date input[type="date"]:focus`: agregado el mismo focus tenue (antes usaban el outline grueso azul del navegador al hacer clic en "Insumo 1" o en las fechas)

3. **Focus tenue en botones del form OT**: `.of-btn-a`, `.of-btn-p`, `.of-btn-c`, `.of-head-close` y `.of-ins-del` con `:focus-visible` ahora tienen `outline: none` y una sombra de 1px `rgba(154,184,217,.4)` (antes outline grueso del navegador al resaltar con Tab/clic).

### Color fijo en botones del header y "Nuevo Cliente" (sin cambio de color en hover)

**Problema:** Al pasar el mouse, los botones de navegación del header (`.logout-btn`) se pintaban de rojo completo, y el botón "Nuevo Cliente" (`.btn-nuevo-cliente`) cambiaba su fondo azul a un azul más claro (`#1d4ed8`). El usuario quiere los colores fijos, como el botón "Guardar Cliente" (solo se oscurece levemente).

**Cambios (`frontend/src/styles/index.css`):**
- `.logout-btn:hover`: reemplazado `background: var(--danger); color: white` por `filter: brightness(0.92)` — el botón mantiene su color y solo se oscurece apenas
- `.btn-nuevo-cliente:hover`: reemplazado `background: #1d4ed8; color: white !important` por `filter: brightness(0.92)`

**Además:** el color del botón "Orden de Compra" ahora es azul marino `#1E40AF` (antes púrpura `#8B5CF6` que se confundía con "Orden de Trabajo" `#6366F1`). Aplicado en todos los headers (Clientes, Equipos, Usuarios, Informes, Cotizaciones, Orden Compra, OT) y en las tarjetas de Home (que usaban `#6366F1`).

### Botones azules uniformes: "Nueva Orden", "Limpiar" (Equipos) y hover sin elevación

**Cambios (`frontend/src/styles/index.css` y `Equipos.css`):**
- `.main-btn` (botón "Nueva Orden" y otros azules): `background` de `var(--gradient)` (degradado) a `var(--primary)` (azul sólido), igual que "Nuevo Cliente"
- `.main-btn:hover`: eliminado `transform: translateY(-1px)` y el cambio de `box-shadow` (efecto de elevación), ahora solo `filter: brightness(0.92)`
- `.btn-limpiar-equipos:hover`: reemplazado `background: #1d4ed8` (cambio de color) por `filter: brightness(0.92)`

### Colores de los botones del header alineados con las tarjetas de Home

**Cambios (`frontend/src/components/*/Header*.jsx`, `HeaderOrdenTrabajo.jsx` via `navItems`, `pages/Informes.jsx`, `pages/Cotizaciones.jsx`, `pages/OrdenCompra.jsx`):**

Cada botón de navegación del header ahora usa el mismo color que su tarjeta en Home:

| Botón | Color |
|---|---|
| Inicio | `var(--gradient)` (degradado del header, para diferenciarse de Clientes) |
| Clientes | `var(--primary)` (era `var(--warning)`) |
| Equipos | `var(--success)` |
| Orden de Trabajo | `var(--warning)` (era `#6366F1`) |
| Informes Técnicos | `#EA580C` |
| Cotizaciones | `#DB2777` |
| Orden de Compra | `#1E40AF` |
| Usuarios | `#0D9488` |

**Archivos modificados (solo frontend):**
- `frontend/src/pages/OrdenTrabajo.jsx` — `navItems`: Inicio a `var(--gradient)`, Clientes a `var(--primary)`, OT a `var(--warning)` (el header OT usa `item.color`, así que se propaga solo)
- `frontend/src/components/clientes/HeaderCliente.jsx` — `colors[0]` a `var(--gradient)`, `colors[2]` (OT) a `var(--warning)`
- `frontend/src/components/equipos/HeaderEquipo.jsx` — Inicio `var(--gradient)`, Clientes `var(--primary)`, OT `var(--warning)`
- `frontend/src/components/usuarios/HeaderUsuario.jsx` — Inicio `var(--gradient)`, Clientes `var(--primary)`, OT `var(--warning)`
- `frontend/src/pages/Informes.jsx`, `pages/Cotizaciones.jsx`, `pages/OrdenCompra.jsx` — Inicio `var(--gradient)`, Clientes `var(--primary)`, OT `var(--warning)`

### OT a mano no crea ni vincula clientes en el mantenedor

**Cambio (`backend/routes/ordenes.js`):**
- `POST` y `PUT`: se eliminó el bloque que buscaba o creaba un cliente en `clientes` cuando se escribía a mano en la OT.
- Antes: si `clienteId` era `null`, se hacía `SELECT id FROM clientes WHERE razon_social = ?`, y si no existía se creaba un registro en `clientes` + dirección "Matriz" en `clientes_direcciones`.
- Ahora: `const finalClienteId = clienteId || null`. La OT se vincula al cliente **solo** si fue seleccionado del buscador (se envía `clienteId`). Si se escribió a mano, `cliente_id` en la OT queda `null` y los datos quedan solo en la tabla `ordenes_trabajo` (snapshot).
- El comportamiento es idéntico al de los **equipos**: la OT solo usa datos existentes para autocompletar, pero no registra ni vincula en los mantenedores.

### Campos extra en OT igualados al mantenedor: direcciones (Tipo/Ciudad) y contactos (Dirección Contacto)

**Cambios (`frontend/src/components/ordenes/OrdenFormCliente.jsx`):**

**Otras Direcciones / Sucursales:**
- Agregados campos **Tipo** (select Matriz/Sucursal) y **Ciudad**, que faltaban. Ahora tiene: Tipo | Dirección (fila 1), Ciudad | Fono | Comuna | Quitar (fila 2).
- Fix: `tipo_direccion` ya no se pasa por `toUpperCase()` en el parseo del select, para que coincida con los `<option value="Matriz">`/`"Sucursal"`.
- Compactación: padding, gaps y botones reducidos (igual estilo que el resto del form OT).

**Otros Contactos:**
- Agregado campo **Dirección Contacto** (el mantenedor de clientes ya lo tenía; faltaba en la OT).
- Ahora tiene: Nombre | Email | Fono | Dirección Contacto | Cargo | Quitar.
- Compactación de estilos igual que direcciones.

---

## Fecha: 2026-08-04

### Auditoría y limpieza de dead code

**Problema:** Había archivos, scripts, SQL y endpoints backend sin ningún uso en el sistema.

**Archivos eliminados:**
- `backend/crear_db.sql` — esquema viejo UTF-16 corrupto
- `backend/migrar_clientes.sql`, `backend/migrar_equipos.sql` — migraciones antiguas sin uso
- `scripts/crear_clientes.js`, `scripts/crear_equipos.js`, `scripts/insert_equipos.js` — seeds duplicados del seed-test-data
- `scripts/crear-admin-local.js`, `scripts/agregar_insumos.js`, `scripts/test_insert.js` — scripts de prueba
- `scripts/update_pass.js`, `scripts/verificar_insumos.js` — sin uso
- `scripts/migrar_contactos.sql`, `scripts/migrar_actividad_observaciones.sql` — migraciones ya aplicadas en BD
- `scripts/seed_neon.sql`, `scripts/seed_neon_no_transaction.sql` — seeds PostgreSQL obsoletos (viven en deploy/cloud)
- `frontend/src/components/clientes/ModalReasignarEquipos.jsx` — componente reemplazado por el flujo de reasignación en Clientes.jsx

**Endpoints muertos eliminados (`backend/routes/`):**
- `GET /api/equipos/next-codigo` y helper `generarCodigo()` (el de clientes se mantiene porque `POST /` lo usa)
- `GET /api/clientes/next-codigo`
- `PUT /api/clientes/:id/desactivar`
- `GET /api/ordenes/verificar/:numeroOrden`

**Defaults hardcodeados MySQL eliminados (todo sale de `.env`):**
- `backend/config/db.js`, `backend/crear-admin.js`, `scripts/seed-test-data.js` — sin host/port/user/password/database hardcodeados

**Refactor identidad de equipos desacoplada:**
- `EquipoFormulario.jsx` ahora solo maneja identidad (codigo, equipo, marca, modelo, serie); los datos de servicio (insumos, contador, avería, actividad, observaciones, cliente_id) viven en `ordenes_trabajo`
- Simplificados `OrdenFormEquipo.jsx`, `OrdenFormCliente.jsx`, `ClienteExpandido.jsx`, `EquipoTabla.jsx`, `EquipoCard.jsx`, `FiltrosEquipo.jsx`, `Clientes.jsx`, `Equipos.jsx`

### `numero_orden` inmutable y autogenerado

**Problema:** El número de orden se podía modificar manualmente al editar una OT.

**Cambios backend (`backend/routes/ordenes.js`):**
- Nuevo helper `calcularSiguienteNumero()` — base 2800, `Math.max(parseInt(partes[2], 10) + 1, 2800)`
- `GET /siguiente-numero` lo usa
- `POST /` genera el número server-side dentro de la transacción (ignora `numeroOrden` del body, re-check único con rollback)
- `PUT /:id` ya no toca `numero_orden`

**Cambios frontend:**
- Eliminados `errorNumeroOrden`, `verificarNumeroOrden` y el endpoint `/verificar`
- `OrdenFormDatos.jsx`: campo N° de Orden siempre `<input disabled>` ("El número de orden se asigna automáticamente")

### Editar OT: volver a poder re-seleccionar cliente y equipo

**Problema:** Al editar una OT, el cliente y el equipo estaban fijos (chips), sin buscadores para cambiarlos.

**Archivo modificado:** `frontend/src/pages/OrdenTrabajo.jsx`

**Cambio en `editarOrden()`:** `clienteFijo = false` y `equipoFijo = false` → se muestran los buscadores de cliente (nombre/RUT) y equipo (serie/modelo) para re-seleccionar. `verOrden()` mantiene los chips en solo lectura.

### `backend/crear_tablas.sql` sincronizado con el esquema real

**Problema:** El script de creación de tablas no reflejaba las constraints del esquema MySQL actual.

**Cambios:**
- `clientes.razon_social NOT NULL`
- `ordenes_trabajo.cliente`, `tecnico_asignado`, `equipo`, `modelo`, `marca` ahora `NOT NULL`
- `usuarios.usuario NOT NULL UNIQUE`, `usuarios.password NOT NULL`
- Todas las tablas: `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`

**Verificación:** aplicado en BD scratch y las 6 tablas coinciden 100% con el esquema vivo (ignorando whitespace/collation).

---

## Fecha: 2026-07-16 (Sesión 3)

### Mostrar actividad/observaciones en módulo Equipos

**Problema:** Los campos actividad y observaciones no se mostraban en el mantenedor de Equipos.

**Archivos modificados:**
- `frontend/src/components/equipos/EquipoTabla.jsx` — Fila expandida muestra actividad/observaciones al hacer clic en chevron
- `frontend/src/components/equipos/EquipoCard.jsx` — Tarjetas móvil muestran actividad y observaciones

### Mostrar actividad/observaciones en tabla OT de Clientes

**Problema:** La tabla de OT dentro del módulo Clientes no mostraba actividad/observaciones.

**Archivo modificado:** `frontend/src/components/clientes/ClienteExpandido.jsx` — Agregadas columnas "Actividad" y "Observaciones" a la tabla de OT

### Fix INSERT equipos desde OT — actividad/observaciones

**Problema:** Al crear una OT nueva con un equipo nuevo, el INSERT en `equipos` no incluía actividad ni observaciones. El PUT cascade sí los guardaba, pero el POST (creación) no.

**Causa:** El `INSERT INTO equipos` en el POST de `ordenes.js` solo incluía 21 columnas (hasta `averia`), faltando `actividad` y `observaciones`.

**Solución:** Agregados `actividad` y `observaciones` al INSERT de equipos en POST y PUT de `backend/routes/ordenes.js` (ambas ramas: MySQL y PostgreSQL).

**Archivos:**
- `backend/routes/ordenes.js` (main) — MySQL: `INSERT INTO equipos (... averia, actividad, observaciones) VALUES (?, ?, ..., ?, ?)`
- `backend/routes/ordenes.js` (deploy/cloud) — PostgreSQL: `$22, $23` params

### Agregar Contador Páginas OUT al formulario de OT

**Problema:** El campo "Contador Páginas OUT" no aparecía al crear/editar una OT en "Datos del Equipo".

**Solución:** Agregado campo `input type="number"` junto a "Nivel de Tinta" en la grilla del formulario.

**Archivo:** `frontend/src/components/ordenes/OrdenFormEquipo.jsx`

### Fix pool MySQL — keepalive y connectTimeout

**Problema:** Se perdía conexión con la base de datos MySQL cuando la conexión quedaba idle.

**Causa:** El pool MySQL no tenía configurado keepalive, así que MySQL cerraba conexiones inactivas tras su timeout (8h por defecto).

**Solución:** Agregados `enableKeepAlive: true`, `keepAliveInitialDelay: 0`, `connectTimeout: 10000` al pool.

**Archivo:** `backend/config/db.js` (solo rama `main` — MySQL)

---

## Fecha: 2026-07-16 (Sesión 2)

### Fix cascade UPDATE equipos desde OT — actividad/observaciones

**Problema:** Al editar una OT que tiene actividad y observaciones, esos campos no se actualizaban en el registro maestro del equipo (tabla `equipos`).

**Causa:** El `PUT /api/ordenes/:id` ejecuta un `UPDATE equipos SET ...` para cascada de cambios, pero las columnas `actividad` y `observaciones` no estaban incluidas en ese query.

**Solución:** Agregados `actividad = ?` y `observaciones = ?` al `UPDATE` cascade en `backend/routes/ordenes.js`.

**Archivo:** `backend/routes/ordenes.js` (línea ~163)

### Fix doble confirm al eliminar OT

**Problema:** Al eliminar una orden de trabajo, se mostraban dos diálogos de confirmación (confirm + alert).

**Solución:** Eliminado el `alert("Orden eliminada exitosamente")` redundante. La lista se refresca automáticamente.

**Archivo:** `frontend/src/pages/OrdenTrabajo.jsx`

---

## Fecha: 2026-07-16

### Limpieza de seguridad y optimización de código

**Cambios de seguridad (HIGH):**
- Eliminada cadena de conexión Neon hardcodeada en `backend/crear-admin.js` (ahora usa `process.env.DATABASE_URL`)
- 8 scripts utilitarios migrados de passwords hardcodeadas (`"6498"`) a `process.env.DB_PASSWORD` via dotenv
- Eliminado fallback JWT débil `"clave_secreta"` en `backend/routes/auth.js` y `backend/middleware/authMiddleware.js`
- Corregido typo `"sbackend"` → `"hls-backend"` en `backend/package.json`

**Archivos backend modificados:**
- `backend/crear-admin.js` — eliminado connection string Neon
- `backend/middleware/authMiddleware.js` — eliminado fallback JWT
- `backend/routes/auth.js` — eliminado fallback JWT
- `backend/package.json` — fix nombre

**Scripts migrados a usar dotenv:**
- `scripts/crear_clientes.js`, `scripts/insert_equipos.js`, `scripts/crear_equipos.js`
- `scripts/crear-admin-local.js`, `scripts/agregar_insumos.js`, `scripts/test_insert.js`
- `scripts/verificar_insumos.js`, `scripts/update_pass.js`

---

### Eliminación de dead code (MEDIUM)

**Archivos eliminados:**
- `frontend/src/components/CustomSelect.jsx` — nunca importado por ningún archivo
- `frontend/src/components/clientes/OTAsociadas.jsx` — componente huérfano (ClienteExpandido renderiza su propia tabla)
- `backend/test2.js` — script de test sin uso

**Funciones muertas eliminadas:**
- `volverHome()` en `Informes.jsx` y `Cotizaciones.jsx` — definida pero nunca llamada

---

### Utilities compartidos (MEDIUM)

**Nuevo archivo:** `frontend/src/utils/helpers.js`
- `toUpper(v)` — convierte a mayúsculas con null safety
- `validarRUT(rut)` — validación de RUT chileno (módulo 11)
- `parseToken()` — extrae usuario y rol del JWT almacenado

**Eliminados:**
- 7 copias idénticas de `toUpper` en `OrdenTrabajo.jsx` → 1 import compartido
- `validarRUT()` duplicada en `Clientes.jsx` → import desde helpers
- JWT parsing duplicado en `Clientes.jsx` y `GestionUsuarios.jsx` → `parseToken()`

---

### Fix actualizarSucursal — deep copy

**Problema:** `actualizarSucursal` mutaba objetos anidados del state (shallow copy del array pero no de los objetos internos).

**Solución:** Usar `.map()` para crear objetos nuevos:
```javascript
const nuevas = sucursales.map((s, i) => i === idx ? { ...s, [campo]: valor } : s);
```

**Archivos:** `Clientes.jsx` (ya aplicado anteriormente)

---

### Paginación unificada a 4 items

**Problema:** Clientes y Equipos usaban 5 items por página, mientras que OT y ClienteExpandido usaban 4.

**Solución:** Unificado a 4 items en todos los módulos.

**Archivos modificados:**
- `frontend/src/pages/Clientes.jsx` — `clientesPorPagina = 4` (antes 5)
- `frontend/src/pages/Equipos.jsx` — `equiposPorPagina = 4` (antes 5)

---

### Fix limit inconsistente en fetchOrdenes

**Problema:** `Clientes.jsx` usaba `limit=1000` mientras que `OrdenTrabajo.jsx` usaba `limit=10000`.

**Solución:** Unificado a `limit=10000` en ambos.

**Archivo:** `frontend/src/pages/Clientes.jsx`

---

### Scripts utilitarios reorganizados

**8 scripts movidos** de `backend/` a `scripts/`:
- `crear_clientes.js`, `insert_equipos.js`, `crear_equipos.js`
- `crear-admin-local.js`, `agregar_insumos.js`, `test_insert.js`
- `verificar_insumos.js`, `update_pass.js`

Cada script actualizado con `dotenv.config({ path: new URL('../backend/.env', import.meta.url).pathname })` para encontrar `.env` desde la nueva ubicación.

---

### Refactor: Formulario de cliente compartido

**Problema:** El formulario de cliente (empresa, contacto, sucursales, validación RUT) estaba duplicado casi idéntico en:
1. `frontend/src/pages/Clientes.jsx` — form completo del módulo
2. `frontend/src/components/ordenes/OrdenFormCliente.jsx` — modal dentro de la OT

Ambos tenían: `validarRUT()`, `actualizarSucursal()`, lógica de RUT con formato, sucursales, mismos campos.

**Solución:** Extraído a componente compartido `ClienteFormulario.jsx`.

**Nuevo archivo:** `frontend/src/components/clientes/ClienteFormulario.jsx`

**Props:**
- `clienteEditando` — null para crear, objeto para editar
- `clientes` — lista de clientes existentes (para generar código)
- `onSave(clienteData, resetFormulario)` — callback al guardar
- `onCancel()` — callback al cancelar
- `titulo` — opcional, título del form

**Estado interno manejado por el componente:**
- `nuevoCliente` — campos del form
- `sucursales` — array de direcciones
- `sucursalesVisibles` — cuántas mostrar
- `rutError` — error de validación RUT

**Archivos modificados:**
- `frontend/src/pages/Clientes.jsx` — de 544 a 150 líneas (-72%), usa `<ClienteFormulario>`
- `frontend/src/components/ordenes/OrdenFormCliente.jsx` — de 566 a 200 líneas (-65%), usa `<ClienteFormulario>` en modal

**Migración SQL aplicada:**
- Columna `observaciones` agregada a tabla `ordenes_trabajo` (faltaba en DB local)

---

## Fecha: 2026-06-09

### Botón Nueva Orden en lista OT
- Agregado botón "Nueva Orden" (clase `main-btn`) en el header de la lista de órdenes de trabajo
- Usa la función `onNueva` que ya estaba definida pero no se usaba

**Archivo modificado:** `frontend/src/components/ordenes/OrdenLista.jsx`

### Creación de cliente desde formulario OT
- Agregado botón "Nuevo" al lado del buscador de clientes en el formulario de OT
- Abre un modal con el formulario completo de creación de cliente (mismo diseño que Clientes.jsx)
- Secciones: Datos Empresa (fondo azul), Datos Contacto (fondo verde), Sucursales (fondo gris)
- Validación de RUT chileno (módulo 11)
- Auto-selecciona el cliente creado al guardar

**Archivo modificado:** `frontend/src/components/ordenes/OrdenFormCliente.jsx`
**Prop agregada:** `clientes` (para calcular código correlativo)

### Correlativo OT desde 2800
- El número de orden ahora arranca desde `OT-{año}-02800` (5 dígitos)
- Si ya existen órdenes > 02800, continúa desde la siguiente

**Archivo modificado:** `backend/routes/ordenes.js`
- línea 42: `let siguiente = 1` → `let siguiente = 2800`
- línea 45: `parseInt(partes[2], 10) + 1` → `Math.max(parseInt(partes[2], 10) + 1, 2800)`
- línea 47: `padStart(4, "0")` → `padStart(5, "0")`

### Botón Nuevo cliente solo en nueva orden (no en editar)
- El botón "Nuevo" para crear cliente ahora solo se muestra cuando se está creando una nueva OT
- Se oculta al editar una orden existente

**Archivos modificados:**
- `frontend/src/pages/OrdenTrabajo.jsx` — se pasa prop `esEdicion={!!editingId}`
- `frontend/src/components/ordenes/OrdenFormCliente.jsx` — se oculta el botón con `{!esEdicion && ( ... )}`

### Campo Nivel de Tinta en Datos del Equipo
- Agregado campo "Nivel de Tinta" en el formulario de OT, sección Datos del Equipo
- Funciona tanto en crear como en editar (carga desde `orden.nivel_tinta`)

**Archivo modificado:** `frontend/src/components/ordenes/OrdenFormEquipo.jsx`

### Cómo revertir
Para volver al comportamiento anterior:
1. **backend/routes/ordenes.js**:
   - Cambiar `let siguiente = 2800` → `let siguiente = 1`
   - Cambiar `Math.max(parseInt(partes[2], 10) + 1, 2800)` → `parseInt(partes[2], 10) + 1`
   - Cambiar `padStart(5, "0")` → `padStart(4, "0")`
2. **frontend/src/components/ordenes/OrdenFormCliente.jsx**: Eliminar el botón "Nuevo" y el modal (desde `{/* Modal Nuevo Cliente */}` hasta su cierre)
3. **frontend/src/components/ordenes/OrdenLista.jsx**: Eliminar el botón "Nueva Orden" del `table-header-actions`
4. **frontend/src/pages/OrdenTrabajo.jsx**: Quitar la prop `clientes={clientes}` de `<OrdenFormCliente>`

---

## Fecha: 2026-05-25

### Limpieza Login
- Se quitó el ícono (logo) del header del login
- Se quitó el año del footer, dejando solo "© HLS Soluciones Informáticas"

**Archivo modificado:** `frontend/src/pages/Login.jsx`

---

## Fecha: 2026-05-04

### 🎨 Diseño Responsive (NUEVO)
Se implementó diseño responsive completo para todas las vistas del sistema, adaptándose a:
- **Pantallas grandes (1600px+)**: Layout expandido con grid de 3 columnas en Home
- **Notebook/Desktop (1280px)**: Labels de navegación ocultos, solo iconos visibles
- **Tablet landscape (1024px)**: Grid de 2 columnas en Home, formularios adaptados
- **Tablet portrait / Celular grande (768px)**: 
  - Header con navegación apilada verticalmente
  - Tarjetas de Home en columna única con layout horizontal
  - Tablas reemplazadas por vista de tarjetas (cards)
  - Formularios en 1 columna
  - Botones de acción a ancho completo
- **Celular (480px)**: Padding reducido, fuentes más pequeñas, grids simples

#### CSS (`index.css`)
- **8 media queries** para 5 breakpoints (1600px+, 1280px, 1024px, 768px, 480px)
- Clases responsive nuevas:
  - `nav-buttons` + `btn-label`: Navegación que oculta texto en pantallas pequeñas
  - `cards-table`: Vista de tarjetas que reemplaza tablas en móvil
  - `data-card`, `data-card-header`, `data-card-row`, `data-card-label`, `data-card-value`
  - `form-row-2`, `form-row-3`, `form-row-4`, `form-row-6`: Grids responsivos
  - `page-content`: Contenido de página con padding adaptativo
  - `home-grid`: Grid del Home responsive

#### Home.jsx
- Grid de tarjetas con `home-grid`: 3 cols → 2 cols → 1 col
- En móvil: tarjetas con layout horizontal (icono a la izquierda)

#### Headers (todas las páginas)
- Botones de navegación con `nav-buttons` + `span.btn-label`
- En pantallas ≤1280px: solo se muestran iconos
- En pantallas ≤768px: navegación centrada y apilada

#### Formularios
- **Clientes.jsx**: Grid de sucursales con `auto-fit` (ya no 6 columnas fijas), formulario en 1 columna en móvil
- **Equipos.jsx**: Insumos con `auto-fit`, padding adaptativo
- **OrdenTrabajo.jsx**: Todos los grids con `repeat(auto-fit, minmax(...))`, padding con `clamp()`
- **GestionUsuarios.jsx**: Formulario en 1 columna en pantallas pequeñas

#### Tablas → Tarjetas en Móvil
Vista de tarjetas (`cards-table`) implementada en:
- **Clientes.jsx**: Muestra razón social, RUT, teléfono, ciudad, contacto
- **Equipos.jsx**: Muestra equipo, marca/modelo, serie, contador, tintas, avería
- **GestionUsuarios.jsx**: Muestra usuario, rol, correo, estado, fecha
- **OrdenTrabajo.jsx**: Muestra N° orden, fecha, cliente, equipo, técnico, garantía

---

### 1. Corrección de errores JSX
- **OrdenTrabajo.jsx**: Se corrigió error de JSX por etiqueta `</div>` extra en la línea 1376.
- **Equipos.jsx**: Se corrigió error de JSX por estructura incorrecta de comentarios y etiquetas mal cerradas.

### 2. Simplificación del Buscador de Equipos
- **OrdenTrabajo.jsx**:
  - Se simplificó el buscador de "Datos del Equipo" para que busque únicamente por **serie**.
  - Se eliminaron los campos de búsqueda por equipo, marca y modelo.
  - Se eliminaron las variables de estado: `busquedaEquipo`, `busquedaMarca`, `busquedaModelo`.
  - Se actualizó la función `equiposFiltrados` para filtrar solo por serie.
  - Se actualizó `seleccionarEquipo` para que solo establezca `busquedaSerie`.

- **Equipos.jsx**:
  - Se simplificó el buscador en el listado para que busque únicamente por **serie**.
  - Se eliminó el campo de búsqueda por marca (`busquedaMarca`).
  - Se actualizó `equiposFiltrados` para filtrar solo por serie.
  - Se hizo el buscador siempre visible (se eliminó la sección colapsable).
  - Se cambió la etiqueta a "Buscar por Serie" con placeholder "Ingrese número de serie...".

### 3. Formulario de Nuevo Equipo (Equipos.jsx)
- **Revertido**: Se restauró el formulario completo con todos los campos:
  - Equipo, Marca, Modelo, Serie
  - Contador Páginas, Nivel Tintas
  - Insumos (1-12)
  - Avería/Falla/Incidencia

### 4. Formulario de Orden de Trabajo (OrdenTrabajo.jsx)
- Se comentaron los campos adicionales (Contador Páginas OUT, Nivel Tinta) con la nota "CAMPOS ADICIONALES COMENTADOS - Descomentar para restaurar".
- Se mantienen visibles: Equipo, Marca, Modelo, Serie, y la sección de Insumos.

### Estructura del Buscador en OrdenTrabajo.jsx
- El buscador por serie está posicionado en la sección "Datos del Equipo".
- Al hacer clic en un equipo del dropdown, se llenan automáticamente los campos: equipo, marca, modelo, serie, contador, nivel tinta e insumos.

---

## Archivos Modificados (Responsive)
1. `frontend/src/index.css` (+604 líneas)
2. `frontend/src/pages/Home.jsx`
3. `frontend/src/pages/Clientes.jsx`
4. `frontend/src/pages/Equipos.jsx`
5. `frontend/src/pages/GestionUsuarios.jsx`
6. `frontend/src/pages/OrdenTrabajo.jsx`
7. `frontend/src/pages/Informes.jsx`
8. `frontend/src/pages/Cotizaciones.jsx`

## Archivos Modificados (Anteriores)
1. `frontend/src/pages/OrdenTrabajo.jsx`
2. `frontend/src/pages/Equipos.jsx`

## Notas
- Los campos comentados en `OrdenTrabajo.jsx` pueden restaurarse descomentando el bloque indicado.
- El buscador por serie es ahora el estándar en ambos componentes.
- Las vistas responsive se probaron para: 1600px+, 1280px, 1024px, 768px, 480px.

---

## Fecha: 2026-07-16 (Sesión 4)

### Badges "Cliente inactivo" y "Equipo asignado a otro cliente" en formulario OT

**Problema:** Al editar una OT cuyo cliente fue eliminado (soft delete) o cuyo equipo fue reasignado a otro cliente, no había indicador visual. El formulario mostraba los campos vacíos sin explicación.

**Solución:** Badges naranjas de advertencia en el formulario de OT.

**Archivos modificados:**
1. `frontend/src/pages/OrdenTrabajo.jsx`
2. `frontend/src/components/ordenes/OrdenFormCliente.jsx`
3. `frontend/src/components/ordenes/OrdenFormEquipo.jsx`

**Cambios:**

#### OrdenTrabajo.jsx
- **Nuevos estados**: `clienteInactivo` (boolean) y `equipoOtroCliente` (boolean)
- **Detección en `editarOrden()`**: Si `orden.cliente_id` existe pero el cliente no se encuentra en la lista de clientes activos → `clienteInactivo = true`
- **Detección en carga de equipo**: Si `eq.cliente_id !== orden.cliente_id` → `equipoOtroCliente = true` (tanto en carga fresca API como fallback local)
- **Al seleccionar equipo**: Se recalcula `equipoOtroCliente` comparando `equipo.cliente_id` con `clienteSeleccionado.id`
- **Reset**: Se resetean ambos flags al crear nueva OT, seleccionar nuevo cliente, o resetear formulario
- **Props**: Se pasan `clienteInactivo` y `equipoOtroCliente` a `OrdenFormCliente` y `OrdenFormEquipo`

#### OrdenFormCliente.jsx
- **Nuevo prop**: `clienteInactivo` (default: false)
- **Badge naranja** (fondo `#F97316`): "⚠ Cliente inactivo" — se muestra cuando `clienteInactivo` es true
- **Badge verde** (éxito): "✓ Seleccionado" — se muestra solo cuando `clienteSeleccionado` existe Y `clienteInactivo` es false

#### OrdenFormEquipo.jsx
- **Nuevo prop**: `equipoOtroCliente` (default: false)
- **Badge naranja** (fondo `#FFF3E0`, texto `#F97316`): "⚠ Equipo asignado a otro cliente: {equipo} - {marca} {modelo}"
- **Badge verde** (éxito): "✓ Seleccionado: ..." — se muestra solo cuando `equipoSeleccionado` existe Y `equipoOtroCliente` es false

**Lógica de detección:**
- **Cliente inactivo**: `orden.cliente_id` tiene valor pero `clientes.find(c => c.id === orden.cliente_id)` retorna undefined (porque `clientes` solo contiene registros con `activo = 1`)
- **Equipo de otro cliente**: `equipo.cliente_id !== orden.cliente_id` — el equipo fue reasignado (soft delete + crear nueva OT con el mismo equipo)

---

## Fecha: 2026-07-17 (Sesión 5)

### Fix limpieza de datos al cambiar cliente en OT

**Problema:** Al editar una OT con cliente/equipo inactivo y asignar un nuevo cliente, los campos de avería/actividad/observaciones quedaban con los datos viejos del equipo anterior.

**Archivo modificado:** `frontend/src/pages/OrdenTrabajo.jsx`

**Cambios en `seleccionarCliente()`:**
- Se limpia `equipoSeleccionado = null`, `busquedaCodigo = ""`, `busquedaSerie = ""`
- Se limpian campos del formulario: equipo, modelo, marca, serie, nivelTinta, contadorPagOut
- **NUEVO**: Se limpian también `averia = ""`, `actividad = ""`, `observaciones = ""`

### Botón "+ Nuevo" solo visible cuando no tiene cliente/equipo

**Problema:** Los botones "+ Nuevo" para crear cliente y equipo aparecían siempre al editar OT, incluso cuando ya había un cliente/equipo asignado.

**Archivos modificados:**
- `frontend/src/components/ordenes/OrdenFormCliente.jsx`
- `frontend/src/components/ordenes/OrdenFormEquipo.jsx`
- `frontend/src/pages/OrdenTrabajo.jsx`

**Cambios:**
- **Cliente**: `!fromClientes && !esEdicion` → `!fromClientes && (!esEdicion || !clienteSeleccionado)` — se oculta solo si ya tiene cliente seleccionado
- **Equipo**: `clienteSeleccionado && !fromClientes` → `clienteSeleccionado && !fromClientes && (!esEdicion || !equipoSeleccionado || equipoOtroCliente)` — se oculta solo si ya tiene equipo seleccionado
- Se pasó prop `esEdicion={!!editingId}` a `OrdenFormEquipo`

### Cargar avería/actividad/observaciones al crear equipo nuevo desde OT

**Problema:** Al crear un equipo nuevo desde el modal "+ Nuevo" en OT, los campos avería/actividad/observaciones del modal no se copiaban al formulario de la OT.

**Archivo modificado:** `frontend/src/components/ordenes/OrdenFormEquipo.jsx`

**Cambio en `guardarNuevoEquipo()`:**
- Después de `seleccionarEquipo(creado)`, se agrega `setNuevaOrden` que copia `averia`, `actividad` y `observaciones` del equipo creado al formulario

### Rate limiter subido a 500 requests/15min

**Archivo modificado:** `backend/server.js`

**Cambio:** `max: 100` → `max: 500` en el rate limiter general (el de login se mantiene en 100)

---

## Fecha: 2026-07-28

### Eliminado fallback password hardcodeado en db.js

**Problema:** El pool de MySQL tenía un fallback con la password hardcodeada `"6498"` en el código fuente.

**Solución:** Eliminado el fallback `|| "6498"`, ahora la password solo se obtiene del `.env` mediante `process.env.DB_PASSWORD`.

**Archivo modificado:** `backend/config/db.js`

**Impacto:** Si no hay `.env` con `DB_PASSWORD`, la conexión falla (no más password por defecto).

### Fix scroll horizontal en tabla OT

**Problema:** Al navegar a la página 2 de la lista de Órdenes de Trabajo, aparecía un scroll horizontal en la tabla porque algunos datos eran más largos y expandían la tabla.

**Causa:** Sin `table-layout: fixed`, los navegadores ignoran `max-width` en celdas `td`, permitiendo que el contenido largo agrande la tabla.

**Soluciones:**
1. `scrollbar-gutter: stable` en `<html>` — evita layout shift al aparecer/desaparecer el scroll vertical del navegador
2. `table-layout: fixed` + anchos explícitos en `<th>` — la tabla respeta los anchos definidos y el texto se trunca con `...`

**Archivos modificados:**
- `frontend/src/styles/index.css` — `scrollbar-gutter: stable`
- `frontend/src/styles/OrdenTrabajo.css` — `table{table-layout:fixed}`
- `frontend/src/components/ordenes/OrdenLista.jsx` — anchors fijos en `<th>`
- `frontend/src/pages/OrdenTrabajo.jsx` — wrapper `.ot-list-wrap` para scoped table-layout
- `frontend/src/styles/OrdenTrabajo.css` — `.ot-list-wrap table` scoped (evita afectar Clientes/Equipos)
- `frontend/src/styles/index.css` — `.action-buttons` con `flex-wrap: wrap` para evitar scroll horizontal
- Mostrar solo número (02800) en vez de OT-2026-02800 en todas las vistas
