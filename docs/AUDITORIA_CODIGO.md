# Auditoría del código — 9-dic-2026

Reglas del dueño que se revisaron: **código escalable** (ninguna vista pasa de ~400 líneas), **separación en hooks / utilidades**, **reutilización**, **botones e inputs estándar** (solo distintos si hace falta), **nada hardcodeado**. Solo se midió y se leyó: **no se modificó código**. Estado revisado: `main` `d31e52a` (igual a `deploy/cloud` en el frontend).

Herramientas usadas (no son parte del proyecto, viven en la carpeta temporal): `jscpd` (código duplicado), ESLint (`no-undef` y variables sin uso), un script que busca archivos que nadie importa y exportaciones sin uso, y búsquedas con `git grep`.

## 1. Lo que ya cumple

| Regla | Resultado |
|---|---|
| Tamaño por vista | **Ningún archivo pasa de 400 líneas.** Máximos: `OrdenTrabajo.jsx` 386, `OrdenFormEquipo.jsx` 336, `backend/routes/clientes.js` 320; CSS: `tablas.css` 374. Total: 132 archivos JS/JSX (9.822 líneas, promedio ~75), 16 CSS (1.981), 38 archivos de backend (2.440). |
| Código muerto | **Cero archivos sin importar**, sin `console.log`, sin catch vacíos, sin `dangerouslySetInnerHTML`. |
| Duplicación textual | **Baja**: 1,5 % de líneas duplicadas con bloques de 8+ líneas (11 clones). |
| Nombres sin definir | ESLint `no-undef`: **0 errores** en todo `frontend/src`. |
| Seguridad SQL | Todas las consultas usan parámetros. Las 26 interpolaciones `${}` dentro de `query()` son **nombres de tabla o columna internos** (de configuración del servidor); ninguna toma `req.body/query/params`. |
| Inputs | 119 campos `input/select/textarea`: solo **2** con estilo en línea; el resto hereda los estilos globales. |
| Grillas y botones de formulario | Las familias `cf-/ef-/of-btn-*` comparten reglas en `botones.css`; la barra de filtros, el menú «Acciones» y el menú superior son componentes únicos. |

## 2. Lo que no cumple (de mayor a menor impacto)

### A. Duplicación «semántica» en los mantenedores — **alta**
`jscpd` no la ve porque cambian los nombres, pero al normalizarlos:
- `pages/Contactos.jsx`, `Direcciones.jsx` y `Equipos.jsx` miden **146 líneas cada una** y son **más del 75 % iguales** (ver, editar, nuevo, eliminar con aviso 409 «vinculado a clientes», guardar). Los `*Acciones.jsx` son **idénticos salvo el nombre** y los `*Tabla.jsx` casi.
- En el backend, `routes/contactos.js`, `direcciones.js` y `equipos.js` (114 a 126 líneas) comparten ~50 % de su estructura (alta, edición, baja, reutilizar el existente).
- **Propuesta:** un hook `useMantenedor({ ruta, textos })` (el estado y las 5 acciones), un `AccionesFila` genérico y una fábrica de rutas CRUD de catálogo en el backend, como ya se hizo con `documentoComercial.js` para cotización, OC e informe. Ahorro estimado: ~250 líneas.

### B. Valores fijos (hardcode) — **alta**
| Qué | Dónde | Propuesta |
|---|---|---|
| Roles `'admin'` y `'tecnico'` | 12 usos en el frontend (`ClienteAcciones`, `EquipoAcciones`, `GestionUsuarios`, `UsuarioFormulario`…) y 7 en el backend | `utils/roles.js` (`ROLES`, `esAdmin()`) y una constante en el backend |
| Formateo del RUT | **copiado 3 veces**: `helpers.formatearRutInput`, `ClienteFormulario` y `OrdenDatosCliente`, con el largo `12` fijo | usar solo `formatearRutInput` |
| `12` insumos de la OT | 4 sitios en el frontend y 1 en `camposOrden.js` | una constante `MAX_INSUMOS` |
| Límites de consulta | `LIMIT 100` en 3 rutas, `500` en apuntes, `50`/`20` en sugerencias | un `utils/limites.js` |
| «Error del servidor» + `try/catch` | **51 repeticiones** del mismo bloque en las rutas | un envoltorio `manejarErrores(ruta)` |
| Avisos al usuario | **59 `alert()` y 14 `window.confirm()`** nativos (el que más: `GestionUsuarios` 10, `useClienteOT` 7) | un hook/componente de aviso y de confirmación estándar |
| Colores en JSX | unos 30 colores `#hex` distintos (`#B45309`, `#DC2626`, `#0D9488`…) en 19 archivos, 6 en `menuModulos.js` | variables CSS (`--danger-dark`, `--warning-dark`…) |
| Colores en CSS | `tablas.css` 43 hex, `Clientes.css` 26, `base.css` 20 (fuera de las variables) | llevarlos a `:root` |
| Colores en los PDF | ~57 hex en `utils/pdf*.js` y `*Doc.js` | son HTML aislado (no hereda las variables): centralizarlos en una constante `PDF_COLORES` |

### C. Estilos en línea y botones — **media**
- **246** `style={{…}}` en los `.jsx`. Concentrados en `OrdenFormEquipo` (23), `OrdenBuscadorCliente` (23), `OrdenAdjuntos` (23), `AdjuntoVisor` (15) y `DocItemCard` (15): pasarlos a clases existentes (regla del proyecto: no crear clases nuevas si hay equivalente).
- **132 `<button>`**; hasta 36 sin `className` en su misma línea (revisar) y 8 con estilo en línea. Aparte de `btn-mini` y `*-btn-p/s/c`, hay clases sueltas con un solo uso (`uf-btn-*`, `table-btn`, `btn-label`, `btn-quitar`, `logout-btn`, `page-btn-nav`): conviene unificarlas a las dos familias estándar.

### D. Lógica dentro de la vista — **media**
- `OrdenTrabajo.jsx`: 386 líneas y **14 `useState`** (ya se extrajeron 7 hooks, pero el estado del formulario sigue en la página): extraer `useOrdenFormulario`.
- `ClienteFormulario.jsx` 288 líneas con 8 estados/efectos, `GestionUsuarios.jsx` 275 líneas (tabla + tarjetas + 10 `alert`; no usa `useListadoPaginado` como las demás listas), `OrdenFormEquipo.jsx` 336 y `backend/routes/clientes.js` 320 (ficha y vínculos mezclados).

### E. Limpieza menor — **baja**
- 5 variables sin uso: `Pagination.jsx` (`label`), `CampoCatalogo.jsx` (`_delCatalogo`), `OrdenTrabajo.jsx` (`ordenes`), `ordenCompraDoc.js` (`esc`), `validarOrden.js` (`adjuntosAntiguos`).
- Exportaciones que solo se usan dentro de su archivo (quitar el `export`): `miniaturaDe`, `datosDelTipo`, `ITEM_BASE`, `toDateMySQL`, `IVA_PORCENTAJE`, `calcularItem`, `obligatorio`, `esPdf`, `esImagen`, `MAX_TITULO`, `MAX_DETALLE`. `LOGO_BROTHER` se conserva a propósito (se quitó «de momento» del PDF de la OT).
- 8 `eslint-disable` en el frontend (los de `react-hooks/exhaustive-deps` de los efectos que corren una sola vez): documentados, sin acción.

## 3. Plan sugerido (cada paso chico, probado y por separado)

> **Cierre (10-dic-2026):** v2.287 unifica la generación de códigos (`utils/codigos.js`, seis copias) y se decide **no** crear la fábrica CRUD de Contactos, Direcciones y Equipos (solo ~50 % en común, riesgo doble en MySQL y PostgreSQL); la auditoría queda terminada.

> **Avance (10-dic-2026):** el **paso 6** (lógica fuera de las vistas, v2.286) quedó hecho en local: `useOrdenFormulario` (`OrdenTrabajo.jsx` de 386 a 238 líneas), `useUsuarios` + `UsuariosLista` (`GestionUsuarios.jsx` de 275 a 62), `useVinculosFicha` (`ClienteFormulario.jsx` de 288 a 217) y `routes/clientesVinculos.js` (`clientes.js` de 320 a 172, portado a PostgreSQL); lo único que sigue pendiente de toda la auditoría es la fábrica CRUD del backend (Contactos, Direcciones y Equipos). El **paso 5** (botones y estilos, v2.285) quedó hecho en local —CSS de usuarios fuera del JS, CSS muerto borrado y los botones con estilo en línea a las clases estándar—; los 225 `style={{}}` que quedan son ajustes puntuales permitidos;  el **paso 4** (colores a variables, v2.284) quedó hecho en local sin cambiar ni un píxel;  el **paso 3, parte del frontend** (v2.283: `useMantenedor`, `PaginaMantenedor`, `ListaRegistros` y los menús `MenuFila`/`AccionesRegistro`; −516 líneas) quedó hecho en local; falta de ese paso solo la fábrica CRUD del backend. El **paso 2** (avisos y confirmaciones estándar, v2.282) quedó hecho en local; el **paso 1** quedó hecho en la v2.281 (roles, `MAX_INSUMOS`, RUT en un hook, `limites.js`, `errorServidor`, variables y exportaciones sin uso). Las tablas de la sección 2 describen el estado **antes** de ese paso.

1. **Hardcode barato (1 sesión):** `roles.js`/`esAdmin`, `MAX_INSUMOS`, `limites.js`, RUT en un solo lugar, `manejarErrores`, variables sin uso y exportaciones sobrantes.
2. **Avisos estándar:** hook `useAviso`/`useConfirmar` y reemplazar los 59 `alert` y 14 `confirm`.
3. **Mantenedores:** `useMantenedor` + `AccionesFila` y la fábrica CRUD del backend (Contactos, Direcciones y Equipos).
4. **Colores:** variables CSS para los hex de JSX y CSS, y `PDF_COLORES`.
5. **Estilos en línea y botones:** las 5 pantallas con más `style={{}}` y unificar las clases de botón sueltas.
6. **Lógica en la vista:** `useOrdenFormulario`, `GestionUsuarios` con el patrón de listado, partir `routes/clientes.js`.

Cada paso se prueba con el build de Vite, ESLint `no-undef`, las pruebas de API (MySQL y PostgreSQL real) y un recorrido en Chrome, igual que en las versiones anteriores, y se publica solo con orden del dueño.
