# Plan: carga por pantallas (para hacer DESPUÉS de entregar el programa)

Documentado el 29-dic-2026. **No está aplicado.** Es una mejora de rendimiento del frontend que se probó y se descartó por ahora porque descuadra pantallas; aquí queda todo lo necesario para hacerla bien más adelante.

## Qué es y cuánto gana
- Hoy **todas las pantallas viajan juntas** en un solo archivo (`index-….js`, ~514 kB; ~183 kB comprimido) y un solo CSS (~51 kB), incluso para ver el Login.
- Con `React.lazy` en `frontend/src/App.jsx`, cada pantalla se descarga solo al entrar a ella. Medido el 29-dic-2026: el JavaScript inicial baja de **~514 kB a ~217 kB** y el CSS inicial de ~57 kB a ~18 kB (el resto se baja por pantalla).
- **Quién lo nota:** casi nadie en una red local (el cliente). Sí la **demo del portafolio en la web** (Vercel/Render, primera carga y celular). Por eso es de prioridad baja: hacerlo si se quiere pulir la demo.

## Por qué no se aplicó (lo que pasó al probarlo)
Con `React.lazy` aplicado sobre el CSS de entonces, **17 de 22 capturas quedaron distintas**; tras ordenar las 4 reglas que dependían del orden (v2.339) quedaron **12 de 22**. Causas halladas:
1. **El orden de carga del CSS cambia.** Hoy el CSS de componentes va antes que el global (`index.css`, importado al final de `main.jsx`); con carga por pantallas el de cada pantalla llega después y gana donde antes perdía. Las 4 reglas con valores distintos entre archivos ya se resolvieron (v2.339).
2. **Hay pantallas que usan CSS que importa OTRA pantalla** (la causa de las 12 capturas distintas que quedan):
   - `styles/clientes-componentes.css` (reglas de `.table-wrapper th/td`, `.data-card`, `.cards-table`…) **solo lo importa `pages/Clientes.jsx`**, pero lo usan también las listas de **Contactos, Direcciones y Equipos** (`ListaRegistros.jsx` / `PaginaMantenedor.jsx`) y las listas de OC, Cotizaciones e Informes (`DocumentoLista.jsx`). Sin ese archivo, las tablas pierden el centrado y los textos en mayúsculas.
   - Los botones de la ficha de **Equipos** (`ef-btn-*`, de `botones.css`) salieron sin estilo en la prueba: revisar quién importa `botones.css` y por qué no llegó a ese trozo.
   - Posiblemente más (ver el método: las capturas lo muestran).

## Pasos (en este orden)
1. **Línea base.** Compilar la versión actual y sacar las capturas (ver «Método de comparación»). Guardarlas como `antes`.
2. **Que cada componente importe el CSS que usa.** Para cada diferencia: identificar qué reglas faltan y dárselas al componente que las usa:
   - Mover las reglas compartidas de tablas y tarjetas de listas (`.table-wrapper`, `.data-card*`, `.cards-table`) a un archivo propio (por ejemplo `styles/listas.css`) e importarlo desde `ListaRegistros.jsx`, `DocumentoLista.jsx`, `ClienteLista.jsx` y `OrdenLista.jsx`; **quitarlas de `clientes-componentes.css`** para que no queden dos copias.
   - Hacer que `AccionesFicha.jsx` y los formularios importen `botones.css` y `mantenedor.css` donde corresponda.
   - Después de cada cambio: compilar y comparar capturas contra la línea base (deben salir **idénticas**) **con la carga por pantallas ya activada** (así se ve de inmediato lo que falta).
3. **Activar `React.lazy`** en `App.jsx` (el Login queda en el paquete principal; `Suspense` con el aviso «Cargando…»; una tabla `RUTAS_PRIVADAS` en vez de repetir cada `<Route>`). Tener a mano la versión de prueba del 29-dic (está descrita en `CAMBIOS.md`, v2.339).
4. **Repetir la comparación completa** (22 capturas idénticas, sin errores de consola) y volver a correr `docs/herramientas/conflictos-css.mjs` (debe seguir mostrando 0 reglas con valores distintos).
5. **Medir:** tamaño del paquete inicial (`vite build` lo muestra) y, si se quiere, la carga en Vercel con la red limitada del navegador.
6. **Cliente:** como siempre, copiar la `dist` **completa** (ahora tendrá muchos archivos en `assets\`, no uno solo) y refrescar con Ctrl+F5. **No cambia nada del servidor.**

## Método de comparación (probado el 29-dic-2026)
1. Base de prueba (nunca la del cliente) con al menos 1 OT, 1 cotización, 1 OC, 1 cliente y 1 informe; backend local en el puerto 5099 (`PUERTO` redirige el 5001 sin tocar el código) o el que se use.
2. Compilar **dos versiones de producción** a carpetas aparte, con el backend de prueba:
   `cd frontend && VITE_API_URL=http://localhost:5099 node node_modules/vite/bin/vite.js build --outDir <carpeta>/dist-antes --emptyOutDir` (y lo mismo para `dist-despues` tras el cambio).
3. Servir una de ellas: `node node_modules/vite/bin/vite.js preview --port 5174 --host 0.0.0.0 --outDir <carpeta>/dist-antes` (el backend ya acepta el origen `localhost:5174`).
4. Sacar las capturas: `PUPPETEER_DIR=<carpeta con npm i puppeteer-core> node docs/herramientas/capturas-pantallas.mjs antes <carpeta_capturas>`; repetir con la otra compilación y la etiqueta `despues`. (Quita animaciones para que dos capturas iguales salgan idénticas. 22 capturas: las 10 pantallas, OT/Cotización/OC editadas, 4 fichas nuevas y 5 vistas de celular.)
5. Comparar píxel a píxel (Python con Pillow):
   ```python
   from PIL import Image, ImageChops; import glob
   for f in sorted(glob.glob('rg-antes-*.png')):
       a = Image.open(f).convert('RGB'); b = Image.open(f.replace('antes', 'despues')).convert('RGB')
       print(f, 'TAMAÑO DISTINTO' if a.size != b.size else ('idéntica' if not ImageChops.difference(a, b).getbbox() else 'DIFIERE'))
   ```
6. **Meta:** todas idénticas y sin errores de consola. Si hay diferencias, abrir las dos capturas lado a lado para ver qué regla falta.

## Cuidados (lecciones de la limpieza de CSS, v2.338 y v2.339)
- Antes de borrar o mover una clase, revisar las que se **arman en el código** con `${...}` (`${clase}-sub`, `cf-sec-${tipo}`, `aviso--${tipo}`, `acciones-item ${clase}`): buscar el texto no las encuentra.
- Comparar nombres de clase **exactos** (nunca expresiones regulares sobre el selector: una borró `.of-form-grid` por coincidir con `.form-grid`).
- Probar siempre con la compilación de **producción** y `vite preview` (el servidor de desarrollo carga el CSS de otra manera y no muestra estos problemas).
- Una pantalla que se ve bien hoy **puede estar usando CSS de otra** sin que nadie lo note: las capturas son la red de seguridad.

## Después de entregar: orden sugerido del resto de las mejoras
Ver `docs/MEJORAS_FUTURAS.md`. Resumen: (1) revisar la demo del portafolio (sin datos reales del cliente); (2) esta carga por pantallas, si se quiere pulir la demo; (3) pruebas automáticas de folios, permisos y montos; (4) script de actualización para el cliente con `no-cache` en `index.html`; (5) estilos en línea hacia clases compartidas (~218). Nada de módulos nuevos salvo que alguien los pida y los pague.
