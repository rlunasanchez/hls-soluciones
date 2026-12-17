# Reglas del proyecto HLS Soluciones

Resumen de todas las reglas del dueño y del proyecto, en un solo lugar. El detalle y los ejemplos están en `AGENTS.md` (guía completa) y en `CAMBIOS.md`. Si una regla cambia, se actualiza aquí y en `AGENTS.md`.

## 1. Seguridad y secretos (lo más importante)

1. **Nunca claves en commits, código, documentos ni chat:** contraseñas, tokens, llaves y cadenas de conexión con clave (`postgresql://usuario:CLAVE@…`). Los secretos viven solo en `backend/.env` (no se sube), en variables de Render/Vercel o en un gestor de contraseñas.
2. **Nada hardcodeado:** ni valores por defecto con claves. El código lee de `process.env` (`JWT_SECRET` es obligatorio y no tiene valor por defecto).
3. **Si una clave se filtra, se cambia de inmediato.** Borrarla del archivo no basta: el historial de git la conserva (caso Neon, 17-dic-2026: `docs/ROTAR_CLAVE_NEON.md`). Mientras haya claves viejas en el historial, **no hacer público el repositorio**; si algún día se publica, crear uno nuevo sin historial.
4. **Antes de cada commit:** `git diff --cached | grep -n -i -E "password|passwd|secret|token|postgres(ql)?://|mysql://"`. En documentos usar marcadores (`<CLAVE>`, `TU_CLAVE`).
5. **Claude no pide, no acepta y no repite claves** en la conversación.
6. **Todo endpoint nuevo exige sesión** y, si muestra datos de todos, rol admin. **El usuario sale siempre del token**, nunca del cuerpo de la petición. Consultas con parámetros (`?`), nunca texto pegado.
7. **No exportar ni exponer datos en el frontend** (máximo 100 filas por pedido). **Única excepción:** el botón «Respaldar base de datos» (solo admin, sin usuarios ni adjuntos).
8. **`DATABASE_URL` en Render** lleva la cadena completa, no solo la clave.

## 2. Publicar (git, ramas y Neon)

1. **Todo primero en local.** Los commits locales sí; **no hacer `git push` ni cambiar de rama sin orden expresa** del dueño («sube»). Nunca `--force` sin permiso.
2. **Dos ramas:** `main` = MySQL local + frontend en Vercel (**un push a `main` publica la web**); `deploy/cloud` = PostgreSQL/Neon + backend en Render. El frontend y los documentos son iguales en ambas.
3. **Orden de publicación con backend nuevo:** 1) SQL en Neon (lo corre el dueño), 2) push de `deploy/cloud` (Render; una ruta nueva debe dar 401, no 404), 3) push de `main` (Vercel). Después verificar con `gh api repos/rlunasanchez/hls-soluciones/deployments`.
4. **Columnas de la base:** agregar = primero el SQL en Neon, después el código. Eliminar = primero el código publicado, después el `DROP COLUMN`. En local, reiniciar el backend antes de borrar una columna.
5. **Al llevar `main` a `deploy/cloud`** (los `routes/*.js`, `config/db.js`, `package.json` y `utils/codigos.js` difieren): revisar a mano que no se mezcle sintaxis MySQL en archivos PostgreSQL y probar con PostgreSQL real (`embedded-postgres`).
6. **Subir solo una parte de `main`:** con `git cherry-pick` en un `git worktree` temporal; nunca enlazar `node_modules` con `mklink /J` en un worktree.
7. **Cada cambio se documenta en `CAMBIOS.md`** con su versión, qué se hizo y **«Cómo volver a antes»**.
8. **No borrar datos de producción ni bases** sin confirmar qué se borra. El dueño ejecuta él mismo todo lo que toque Neon (Claude no tiene acceso). La base `ods` (sistema antiguo) no se toca.

## 3. Calidad del código

1. **Escalable:** ningún archivo de pantalla o componente pasa de unas **400 líneas**. Si crece, extraer a un componente, un hook (`hooks/use*.js`) o una utilidad (`utils/`). La lógica sin interfaz va en `utils/`.
2. **Reutilizar antes de crear:** componentes, hooks y clases CSS que ya existen (`BarraFiltros`, `HeaderModulo`, `useListadoPaginado`, `useMenuFlotante`, `btn-mini`, `of-st primary`…). No duplicar bloques casi iguales.
3. **Nada fijo en el código:** colores, rutas, roles, textos y listas viven en un solo registro (`menuModulos.js`, `roles.js`, `constantes.js`, `limites.js`) y se leen de ahí. Nunca escribir `'admin'` a mano.
4. **Colores:** nunca `#hex` en un componente ni en un CSS; usar variables (`var(--primary)`…) de `styles/base.css`.
5. **Sin `alert()`, `confirm()` ni `prompt()`:** usar `useAvisos()`.
6. **Escalable en datos:** filtros y paginación **en el servidor**, índices desde el inicio, probar con volumen antes de entregar. Los códigos autogenerados son máximo existente + 1.
7. **Todo el proyecto es estándar:** una pantalla nueva se ve y se comporta como sus hermanas (barra de filtros en una fila, paginación arriba, filas según la pantalla, mismos botones). Si otra pantalla se desvía, avisar y ofrecer estandarizarla.
8. **Tras un refactor** revisar con ESLint (`no-undef`, `react/jsx-no-undef`): el build de Vite no detecta nombres sin definir.

## 4. Convenciones de la aplicación

1. Texto de formularios en **MAYÚSCULAS** (no el email ni los números). Fono: solo `[0-9+]`.
2. Botones de formularios: **Guardar**, **Guardar y salir**, **Cancelar** (en modo Ver, **Cerrar**), con protección anti doble envío (`useGuardar`). Naranja = editar; verde = crear/registrar/vincular.
3. Menú superior igual en todas las pantallas (`utils/menuModulos.js` + `HeaderModulo.jsx`).
4. **Fechas:** una columna `DATE` nunca se muestra con `new Date(valor)`; usar `fechaDia()` y `hoyIso()`. En el backend el año con `anioChile()`.
5. **PDF:** el margen `@page` es siempre **0**.
6. **Modales con `<form>`** dentro de otro formulario: `onSubmit={(e) => e.stopPropagation()}`.
7. **Datos:** Contactos y Direcciones son catálogos globales; la OT y la cotización guardan una **copia (snapshot)** más el vínculo; nada va como JSON; los montos los calcula el servidor. RUT válido y único («19» = sin RUT).

## 5. Cómo trabaja Claude con el dueño

1. **Idioma: español.** Respuestas directas y breves.
2. **Hacer solo lo que se pide.** Si algo parece necesario y no fue pedido, preguntar. No crear carpetas, scripts, ramas ni worktrees extra sin avisar.
3. **«No hagas nada, son solo preguntas»** = solo responder.
4. **Preguntar antes de borrar código** y verificar con búsquedas que no se usa. Probar lo que se toca (build, pruebas del backend, MySQL y PostgreSQL reales) antes de subir.
5. **No dar por hecho lo que el dueño va a preguntar o hacer él** (por ejemplo, preguntas para el cliente): redactar solo lo pedido.
6. **La memoria de Claude no viaja entre PCs:** lo importante se escribe en `AGENTS.md`, `CAMBIOS.md` o `docs/`.

## 6. Dónde está cada cosa

| Archivo | Para qué |
|---|---|
| `AGENTS.md` | Guía completa del proyecto (lo primero que se lee) |
| `CAMBIOS.md` | Registro de cambios por versión y cómo volver atrás |
| `docs/REGLAS.md` | Este resumen de reglas |
| `docs/ROTAR_CLAVE_NEON.md` | Rotación de la clave de Neon (hecha el 17-dic-2026) |
| `docs/RESPALDO.md` | Respaldo de la base y cómo restaurar |
| `docs/MIGRACION_DESDE_VERSION_ANTIGUA.md` | Llevar una copia antigua del proyecto a la versión actual |
| `scripts/importar-sistema-antiguo.cjs` | Importa el sistema antiguo (`ods`) a una base MySQL nueva |
