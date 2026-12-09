# Manual de uso: cómo regenerarlo

El manual (`docs/manual/MANUAL_DE_USO.html` y `.pdf`) se arma solo, con capturas del programa real y **datos ficticios**. Nada de esto toca los datos del dueño ni se sube a producción.

Archivos: `datos.mjs` (siembra los datos ficticios por la API), `definicion.mjs` (lista de capturas y sus números), `capturas.mjs` (saca las imágenes a `docs/manual/img/`), `contenido.mjs` (el texto) y `construir.mjs` (arma el HTML y el PDF).

## Pasos

1. Instalar una vez `puppeteer-core` en una carpeta aparte (no es del programa), por ejemplo `%TEMP%\hls-check`, y apuntar a ella con `PUPPETEER_DIR`. Se necesita Google Chrome.
2. Crear una base MySQL **temporal** vacía (con `backend/crear_tablas.sql`) y arrancar el backend de prueba en el puerto 5099 apuntando a ella (nunca a la base real).
3. Arrancar el frontend con `VITE_API_URL` apuntando a ese backend, en el puerto 5174.
4. `node datos.mjs` siembra clientes, contactos, direcciones, equipos, OT, cotizaciones, órdenes de compra, informes, apuntes y usuarios ficticios.
5. `node capturas.mjs` saca todas las capturas (o `node capturas.mjs ot-nueva` solo algunas).
6. `node construir.mjs` genera `MANUAL_DE_USO.html` y `MANUAL_DE_USO.pdf`.

Variables: `PUPPETEER_DIR`, `APP_URL` (por defecto `http://localhost:5174`), `API_URL` (por defecto `http://localhost:5099`), `CHROME_PATH`, `VERSION_MANUAL`.

Si cambia una pantalla, basta repetir los pasos 5 y 6. Revisar que no aparezcan datos reales antes de compartir el manual.
