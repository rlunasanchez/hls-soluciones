# Respaldo de la base de datos (v2.301)

Botón **«Respaldar base de datos»** en la pantalla **Usuarios** (arriba, junto a «Nuevo Usuario» y «Cambiar Password»). Solo lo ve y lo puede usar el **administrador**. Al pulsarlo pide confirmación y descarga un archivo `respaldo-hls-AAAA-MM-DD-HHMM.sql.gz` (hora de Chile) a la carpeta de descargas del navegador.

## Qué incluye y qué no
- **Incluye** los datos de todas las tablas menos las que se indican abajo: clientes, contactos, direcciones, equipos, vínculos de clientes, órdenes de trabajo, cotizaciones y sus ítems, órdenes de compra y sus ítems, informes técnicos y la agenda (notas).
- **No incluye los archivos adjuntos** de las OT (fotos y PDF, tabla `orden_adjuntos`) ni el campo antiguo `ordenes_trabajo.adjunto`. Decisión del dueño (11-dic-2026): hacen el archivo pesado y el servidor gratuito puede cortarse.
- **No incluye los usuarios ni su inicio de sesión** (tabla `usuarios`, contraseñas cifradas incluidas). Decisión del dueño (14-dic-2026; el 11-dic solo se excluían las contraseñas): el archivo no lleva ninguna credencial ni lista de personas con acceso. Ojo: las notas de la agenda sí se respaldan y guardan el nombre de usuario (el login) de su autor.
- El archivo es **solo de datos** (sentencias `INSERT`): el esquema (las tablas) sale de `backend/crear_tablas.sql`. Está escrito en el dialecto de la base que lo generó: el de la versión local es MySQL y el de la web (Neon) es PostgreSQL; no son intercambiables.
- Una tabla nueva que se cree en el futuro y no esté en `backend/utils/tablasRespaldo.js` igual entra al final del archivo (y la cabecera la nombra); conviene sumarla a esa lista.

## Cómo se protege
POST (no se puede abrir como enlace), exige sesión de administrador (un técnico recibe 403), tope de **5 respaldos por hora** y **uno a la vez**, el archivo va directo a descargas (nada se muestra en pantalla) y el servidor solo registra quién lo pidió y cuántas filas salieron por tabla, nunca datos. **Es una excepción puntual, pedida por el dueño, a la regla «no exportar datos desde el frontend».**

## Cómo restaurar
Siempre sobre una base **vacía** creada con el esquema vigente.

### MySQL (versión local)
1. Crear la base: `mysql -u USUARIO -p -e "CREATE DATABASE nombre CHARACTER SET utf8mb4"`.
2. Crear las tablas: `mysql -u USUARIO -p nombre < backend/crear_tablas.sql`.
3. Descomprimir el respaldo (7-Zip, o `gzip -dk respaldo-hls-….sql.gz`) y cargarlo: `mysql -u USUARIO -p nombre < respaldo-hls-….sql`.
4. Usuarios: ver más abajo.

### PostgreSQL (Neon)
1. Crear una base o un proyecto nuevo en Neon (nunca restaurar sobre la base en uso) y correr en su SQL Editor, o con `psql`, el esquema de la nube (el mismo con que se creó la base: `crear_tablas.sql` convertido a PostgreSQL más los SQL de Neon de `CAMBIOS.md`).
2. Descomprimir el respaldo y cargarlo: `psql "CADENA_DE_CONEXION" -f respaldo-hls-….sql`. El archivo trae `BEGIN`/`COMMIT` (o se carga completo o no se carga) y al final ajusta las secuencias de los `id`.
3. Usuarios: ver más abajo.

### Usuarios tras restaurar
El respaldo no trae usuarios, así que la base restaurada queda sin ninguno y **nadie puede entrar todavía**. Con el servidor apuntando a esa base: correr `node backend/crear-admin.js` (crea al administrador con `ADMIN_PASSWORD` y `ADMIN_EMAIL` del `.env`), entrar con él y volver a crear los demás usuarios desde la pantalla Usuarios (con el mismo nombre de usuario que tenían: las notas de la agenda están ligadas a ese nombre). Conviene tener anotada la lista de usuarios y sus roles aparte.

## Recomendaciones
- **Guardar copias fuera del PC**: una carpeta en la nube o un disco externo, con la fecha en el nombre (ya la trae). Un respaldo que vive solo en el mismo computador no protege de una falla de ese computador.
- **Frecuencia**: al menos una vez por semana y siempre **antes de publicar un cambio con SQL de Neon** o de borrar columnas.
- **Segunda red de seguridad**: Neon guarda historial de la base y permite volver a un momento anterior (restauración a un punto en el tiempo); conviene mirar cuántos días de historial incluye el plan contratado. Este botón no la reemplaza, la complementa (es el único respaldo que el dueño tiene en su propio poder).
- **Probar la restauración** de vez en cuando en una base de prueba: un respaldo sin probar no es una garantía.
- Los archivos adjuntos de las OT **no** están en este respaldo: si hacen falta, hay que respaldarlos aparte.

## Prueba de restauración (29-dic-2026)
Se probó que un respaldo **real** (pedido con el botón, es decir `POST /api/respaldo` como administrador) se puede restaurar y deja los datos iguales. Resultado en **las dos bases**:

| Base | Resultado |
|---|---|
| MySQL (la del cliente) | **17 de 17 comprobaciones.** Respaldo cargado sin errores en una base vacía creada con `crear_tablas.sql`; las 13 tablas respaldadas quedaron con el mismo contenido (fila por fila); el archivo no trae usuarios ni contraseñas. |
| PostgreSQL (portafolio / Neon) | **16 de 16 comprobaciones.** Respaldo cargado sin errores en una base vacía con el mismo esquema; las 13 tablas con el mismo contenido, **incluidos los vínculos cliente-contacto y cliente-dirección** (con filas); la base restaurada queda sin usuarios; y **después de restaurar se pueden crear registros nuevos** (las secuencias de `id` quedan bien ajustadas, sin choques). |

**Qué datos llevaba la prueba:** un cliente con nombre con ñ, tildes y comillas (`ÑANDÚ COMERCIAL "LTDA"`, `O'HIGGINS`), contacto, dirección, equipo, una OT con saltos de línea en el texto, dos cotizaciones (una de ellas con 5 ítems con descuento y descripción larga y la otra ligada a la OT), una orden de compra con 5 ítems, un informe técnico y una nota de la agenda compartida. El MySQL no llevaba filas en los vínculos cliente-contacto ni cliente-dirección (el PostgreSQL sí).

**Cómo repetir la prueba (resumen):** 1) levantar la base y el backend con datos de ejemplo; 2) pedir el respaldo como administrador y guardarlo; 3) crear otra base **vacía** con el mismo esquema; 4) cargar el archivo descomprimido; 5) comparar la cantidad de filas y el contenido de cada tabla; 6) comprobar que se puede crear un registro nuevo. Hacerlo siempre en **bases de prueba**, nunca sobre la base en uso. Conviene repetirla después de cualquier cambio en el esquema o en `utils/tablasRespaldo.js`.

**Lo que esta prueba NO cubre:** los archivos adjuntos de las OT (el respaldo no los incluye, ver arriba), la tabla de usuarios (se recrea con `crear-admin.js`) y la restauración en Neon real (se probó en un PostgreSQL local equivalente).

