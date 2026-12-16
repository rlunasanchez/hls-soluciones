# Migrar una copia antigua del proyecto a la versión actual (MySQL local)

Nota para llevar **la copia antigua que tiene el dueño en su casa** (base de datos y código) a la versión actual (v2.306, diciembre 2026), y dejar el notebook de la casa como **servidor de pruebas**. Todo lo que cambió, **como era → como es**.

> No se sabe en qué versión exacta quedó la copia de la casa. Por eso la nota primero enseña a **averiguar en qué etapa está** (sección 2) y después da los pasos por etapa (sección 5). Si la base es muy antigua, la vía más corta es **crear la base nueva desde `backend/crear_tablas.sql` y copiar los datos** (sección 6).

**Regla de oro:** antes de tocar nada, respaldar la base de la casa: `mysqldump -u root -p NOMBRE_BASE > respaldo-casa.sql`. Probar todo en una base **copia** (`CREATE DATABASE hls_prueba; … < respaldo-casa.sql`), no en la original.

---

## 1. Cómo es el proyecto hoy

| Tema | Hoy |
|---|---|
| Ramas | `main` = MySQL local (`mysql2`), publica el frontend en Vercel. `deploy/cloud` = PostgreSQL en Neon (backend en Render). **Para la casa se usa `main`** (MySQL). |
| Backend | Node + Express, puerto **5001**, `node server.js` en `backend/`. Variables en `backend/.env`: `DB_HOST DB_PORT DB_USER DB_PASSWORD DB_NAME JWT_SECRET ADMIN_PASSWORD ADMIN_EMAIL` (`JWT_SECRET` obligatorio, sin valor por defecto). |
| Frontend | React 18 + Vite, puerto **5173**, `npm run dev` en `frontend/`. |
| Esquema | `backend/crear_tablas.sql` (**15 tablas**). Es la fuente de la verdad. |
| Primer admin | `node backend/crear-admin.js` (usuario `admin`, clave = `ADMIN_PASSWORD`, correo = `ADMIN_EMAIL`). `POST /api/auth/setup-admin` ya no existe. |
| Respaldo | Botón «Respaldar base de datos» en Usuarios (solo admin), `docs/RESPALDO.md`. |

Tablas actuales (columnas): `clientes` 13, `equipos` 8, `contactos` 8, `direcciones` 7, `cliente_contactos` 5, `cliente_direcciones` 5, `ordenes_trabajo` 58, `usuarios` 8, `cotizaciones` 32, `cotizacion_items` 10, `ordenes_compra` 36, `ordenes_compra_items` 10, `informes_tecnicos`, `orden_adjuntos` 8, `apuntes`.

---

## 2. En qué etapa está la base de la casa

Ejecutar en la base antigua (MySQL Workbench o consola) y comparar con la columna «Etapa»:

```sql
SHOW TABLES;
SELECT table_name, column_name FROM information_schema.columns
 WHERE table_schema = 'NOMBRE_BASE' ORDER BY table_name, ordinal_position;
```

| Si la base antigua tiene… | Etapa | Ir a |
|---|---|---|
| `clientes_contactos` y `clientes_direcciones` (con "s" y "_" en medio), `clientes.contacto_nombre`… y `ordenes_trabajo.contactos_extra` / `direcciones_extra` | **A** (ago–sep 2026) | 5.A |
| `contactos` y `direcciones` pero aún `clientes_contactos` / `clientes_direcciones` o columnas `clientes.contacto_*` | **B** (25-sep-2026, v2.147–v2.155) | 5.B |
| `cliente_contactos` / `cliente_direcciones` (sin "s"), `clientes.tipo`, pero **no** `orden_adjuntos` | **C** (15-oct-2026, v2.168) | 5.C |
| `orden_adjuntos`, `ordenes_trabajo.equipo_id`, pero **no** `cotizacion_items` | **D** (23-oct a 19-nov) | 5.D |
| `cotizacion_items` pero **no** `ordenes_compra` | **E** (20-nov) | 5.E |
| `ordenes_compra`, pero no `informes_tecnicos` ni `apuntes` | **F** (26-nov a 2-dic) | 5.F |
| `informes_tecnicos` y `apuntes` | **G** (3 a 11-dic) | 5.G |

**Método infalible (cualquier etapa):** crear una base vacía con el esquema nuevo y comparar columna por columna:

```sql
CREATE DATABASE hls_nueva;            -- luego: mysql -u root -p hls_nueva < backend/crear_tablas.sql
SELECT n.table_name, n.column_name, 'FALTA EN LA ANTIGUA' AS estado
  FROM information_schema.columns n
  LEFT JOIN information_schema.columns v
    ON v.table_schema='NOMBRE_BASE' AND v.table_name=n.table_name AND v.column_name=n.column_name
 WHERE n.table_schema='hls_nueva' AND v.column_name IS NULL
UNION ALL
SELECT v.table_name, v.column_name, 'SOBRA EN LA ANTIGUA'
  FROM information_schema.columns v
  LEFT JOIN information_schema.columns n
    ON n.table_schema='hls_nueva' AND n.table_name=v.table_name AND n.column_name=v.column_name
 WHERE v.table_schema='NOMBRE_BASE' AND n.column_name IS NULL;
```

---

## 3. Línea de tiempo del esquema (como era → como es)

Sacada del historial de `backend/crear_tablas.sql`.

| Fecha (2026) | Cambio en la base |
|---|---|
| 04-ago | Primer esquema: `clientes` (17 col), `clientes_contactos` (7), `clientes_direcciones` (7), `equipos` (8), `ordenes_trabajo` (43), `usuarios` (7). |
| 07-ago | OT + `fono_contacto`, `email_contacto`, `email`. |
| 09-ago | OT + `contactos_extra`, `direcciones_extra` (JSON). |
| 18-ago | OT + `rut`, `info_interna`. |
| 20-ago | OT + `adjunto` (el archivo iba dentro de la OT). |
| 04-sep | Nace `cotizaciones` (21 col). |
| 07-sep | `usuarios` + `nombre`. |
| 08/09-sep | `cotizaciones`: − `pais`; + `cliente_direccion`, `cliente_comuna`, `cliente_telefono`, `cliente_email`, `cliente_ciudad`, `contacto_cargo`, `contactos_extra`. OT + `ciudad`, `cargo_contacto`. |
| 14-sep | `clientes_contactos` + `ciudad`, `comuna`. |
| 23-sep | `clientes` + `contacto_ciudad`, `contacto_comuna`. |
| **25-sep (v2.147–2.155)** | **Nacen los catálogos globales `contactos` (8 col) y `direcciones` (7 col).** Se borran `clientes_contactos` y `clientes_direcciones` y las 7 columnas `clientes.contacto_*`. OT y cotizaciones + `contacto_id`, `direccion_id`… |
| **15-oct (v2.168)** | **Nacen los vínculos `cliente_contactos` (5) y `cliente_direcciones` (5)** (`cliente_id`, `contacto_id`/`direccion_id`, `orden`, `a_ot`; `ON DELETE CASCADE`). `clientes` + `tipo` (`EMPRESA`/`PERSONA`). OT + `cliente_tipo` y se borran `contacto_id`, `contacto_direccion`, `contacto_ciudad`, `contacto_comuna`, `direccion_id`, `cliente_direccion_id`, `equipo_id` (la OT pasa a guardar copia, ver 4). |
| 23-oct | Nace `orden_adjuntos` (8 col): un registro por archivo; el campo `ordenes_trabajo.adjunto` queda sin uso. |
| 26-oct (v2.191) | OT + `equipo_id`, `contacto_id`, `direccion_id` (con enlace por coincidencia de texto de las OT existentes). |
| 19–20-nov (v2.209) | Cotizaciones «todo en tablas»: nace `cotizacion_items` (9 col, luego 10 con `descripcion`); columnas renombradas a las de la OT (`cliente`, `rut`, `fono_principal`, `email`, `contacto`, `fono_contacto`, `email_contacto`, `cargo_contacto`, `direccion`, `ciudad`, `comuna`, `cliente_tipo`); montos `neto`, `iva_porcentaje`, `iva`, `total` en columnas. **Nada va como JSON.** |
| 26-nov a 2-dic | Nacen `ordenes_compra` (34→36 col) y `ordenes_compra_items` (11, luego 10 sin `unidad`); OC + `orden_id`, `orden_numero` (se crea también desde la OT). |
| 3-dic | Nace `informes_tecnicos`. `guia` y `factura` en OT, cotizaciones, OC e informes. Nace `apuntes` (agenda). |
| 9-dic | `apuntes` + `hora`, `titulo`, `hecho`. |
| 11-dic (v2.295/2.296) | `cotizaciones` y `ordenes_compra` **pierden** `guia` y `factura` (quedan solo en OT e informe). `apuntes` + `compartida`. |
| 14–15-dic | Sin cambios de base (respaldo, botones, manual). |

---

## 4. Cambios de comportamiento y de pantalla (como era → como es)

**Clientes**
- Era: contacto y dirección escritos dentro del cliente. Es: el cliente tiene **Empresa o Persona** (`tipo`); contactos y direcciones son **catálogos globales** (`CO-0001`, `DI-0001`) vinculados (un mismo registro puede estar en varios clientes; el buscador avisa «ya es de CL-XXXX»). Crear uno que ya existe lo reutiliza. Borrar uno vinculado: 409 con los clientes afectados y se confirma con `?forzar=1`.
- Check **«En la OT»**: marca qué contacto/dirección viajan a la OT; es de un solo uso (`POST /clientes/:id/limpiar-a-ot`). Sin marca no viaja nada.
- RUT válido y único («19» = comodín sin RUT). Persona no tiene contacto: su dirección es la vinculada.

**Órdenes de Trabajo**
- Era: la OT guardaba solo ids (el 24 % perdió su contacto) y el adjunto dentro de la fila. Es: guarda **copia (snapshot)** de cliente, contacto, dirección y equipo **más el vínculo** (`cliente_id`, `contacto_id`, `direccion_id`, `equipo_id`); al editar el mantenedor se actualizan los textos de todas las OT vinculadas; si se elimina, la OT conserva la copia sin vínculo. Aviso ámbar «ya no vinculado» y botón **Vincular al cliente**.
- N.º `OT-AAAA-NNNNN`, desde 02800, autogenerado e **inmutable** (año en hora de Chile).
- Adjuntos: tabla `orden_adjuntos`, hasta 10 imágenes y 10 PDF, apartado plegado con miniaturas y visor.
- Campos nuevos: `info_interna`, `guia`, `factura`, `cliente_tipo`. PDF «ORDEN DE TRABAJO» con garantía y fecha en datos del cliente.
- Listado en el **servidor** (filtros y paginación; filas según el alto de pantalla), preparado para las 14.581 OT del sistema viejo.
- Punto «Cotizado» (rosado) y «Con OC» (azul), con check de «Informe técnico».

**Cotizaciones**: Empresa/Persona, mismos vínculos que la OT, ítems en `cotizacion_items`, montos que **calcula el servidor**, PDF con folio, «Válido hasta», descripción larga por ítem (check «Desc.»). Ya no llevan guía ni factura.

**Orden de Compra** (nueva): formato de la cotización, proveedor = cliente Empresa, se crea también desde la OT (chip «Órdenes de Compra Asociadas»), PDF propio.

**Informes Técnicos** (nuevo): carta al cliente con sello automático, se crea **solo desde la OT** con el cliente y los datos del equipo; lleva guía y factura.

**Inicio**: ahora es una **Agenda** (calendario + notas por día con título, detalle, hora y «hecha»); casilla **«Compartir con todos»** (compartida la ven y editan todos; si no, solo su dueño). Se **eliminó** el calendario automático con fechas de OT/cotización/OC y la ruta `/api/calendario`.

**Usuarios**: roles `admin` y `tecnico` (el técnico solo ve «Mi cuenta»). Botón **«Respaldar base de datos»** (solo admin): `.sql.gz` sin usuarios ni adjuntos, 5 por hora y uno a la vez.

**Quitado**: Trazabilidad/historial (`docs/TRAZABILIDAD.md`), `POST /api/auth/setup-admin`, `alert()/confirm()/prompt()` (hay avisos propios), colores fijos en el código (todo con variables CSS), menú superior con botones estilo «vidrio» iguales en todas las pantallas.

**Convenciones**: texto de formularios en MAYÚSCULAS (salvo email), fono solo `[0-9+]`, botones Guardar / Guardar y salir / Cancelar, naranja = editar, verde = crear.

---

## 5. Pasos de migración por etapa (MySQL)

Siempre sobre la **copia** de la base. Cada bloque lleva la base de esa etapa a la siguiente; ejecutar en orden hasta llegar a G y luego aplicar la sección 7. Después de cada bloque, volver a correr la comparación de la sección 2.

### 5.A → B (catálogos de contactos y direcciones)
Es la etapa más delicada: hay que **pasar los datos escritos** (en `clientes_contactos`, `clientes_direcciones`, `clientes.contacto_*`, `contactos_extra`, `direcciones_extra`) a los catálogos nuevos. La conversión ya fue hecha una vez con `backend/migracion_2026-09-25_contactos_direcciones.sql` (ya no está en el árbol, se recupera con `git show` del historial):
```
git log --all --oneline -- backend/migracion_2026-09-25_contactos_direcciones.sql
git show <commit>:backend/migracion_2026-09-25_contactos_direcciones.sql > migracion_B.sql
```
Si la base de la casa **tiene pocos datos de prueba**, es más simple saltar a la sección 6 (base nueva y cargar a mano).

### 5.B → C (vínculos y tipo de cliente) — v2.168
El SQL de referencia está en el historial (`backend/migracion_neon_2026-10-13.sql`, versión PostgreSQL; el MySQL equivalente es):
```sql
CREATE TABLE cliente_contactos  ( id INT AUTO_INCREMENT PRIMARY KEY, cliente_id INT NOT NULL, contacto_id INT NOT NULL, orden INT DEFAULT 0, a_ot TINYINT DEFAULT 0,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE, FOREIGN KEY (contacto_id) REFERENCES contactos(id) ON DELETE CASCADE );
CREATE TABLE cliente_direcciones( id INT AUTO_INCREMENT PRIMARY KEY, cliente_id INT NOT NULL, direccion_id INT NOT NULL, orden INT DEFAULT 0, a_ot TINYINT DEFAULT 0,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE, FOREIGN KEY (direccion_id) REFERENCES direcciones(id) ON DELETE CASCADE );
ALTER TABLE clientes ADD COLUMN tipo VARCHAR(10) NOT NULL DEFAULT 'EMPRESA';
ALTER TABLE ordenes_trabajo ADD COLUMN cliente_tipo VARCHAR(10);
```
(Ajustar tipos con lo que diga `crear_tablas.sql`: **ese archivo manda**.) Copiar los vínculos viejos a las tablas nuevas (`INSERT … SELECT`) y recién entonces borrar las tablas/columnas viejas.

### 5.C → D (adjuntos)
```sql
CREATE TABLE orden_adjuntos ( … );   -- copiar la definición de crear_tablas.sql
```
Los archivos que estaban en `ordenes_trabajo.adjunto` (texto base64) hay que pasarlos a `orden_adjuntos` (un registro por archivo); si en casa no hay adjuntos importantes, se pueden ignorar (la columna queda sin uso).

### 5.D → E (vínculos de la OT y cotizaciones en tablas)
```sql
ALTER TABLE ordenes_trabajo ADD COLUMN equipo_id INT NULL, ADD COLUMN contacto_id INT NULL, ADD COLUMN direccion_id INT NULL;
-- enlace por coincidencia de texto (las OT antiguas quedan vinculadas si el texto es igual):
UPDATE ordenes_trabajo o JOIN contactos c ON c.nombre = o.contacto SET o.contacto_id = c.id WHERE o.contacto_id IS NULL;
UPDATE ordenes_trabajo o JOIN direcciones d ON d.direccion = o.direccion SET o.direccion_id = d.id WHERE o.direccion_id IS NULL;
```
(Nombres de columnas de `direcciones`/`contactos` según `crear_tablas.sql`.) Cotizaciones: **la forma más segura es crear la tabla nueva y pasar las cotizaciones a mano o con script**, porque cambia casi todo (renombres, ítems que antes eran JSON o texto → filas de `cotizacion_items`, montos recalculados). El detalle de la conversión está en `CAMBIOS.md`, **v2.209**.

### 5.E → F (orden de compra)
Crear `ordenes_compra` y `ordenes_compra_items` copiando la definición de `crear_tablas.sql` (no hay datos que migrar: son tablas nuevas).

### 5.F → G (informes, apuntes, guía y factura)
```sql
-- crear informes_tecnicos y apuntes desde crear_tablas.sql
ALTER TABLE ordenes_trabajo ADD COLUMN guia VARCHAR(50) NULL, ADD COLUMN factura VARCHAR(50) NULL;   -- tipos según crear_tablas.sql
ALTER TABLE apuntes ADD COLUMN hora VARCHAR(5) NULL, ADD COLUMN titulo VARCHAR(100) NULL, ADD COLUMN hecho TINYINT NOT NULL DEFAULT 0, ADD COLUMN compartida TINYINT NOT NULL DEFAULT 0;
ALTER TABLE cotizaciones     DROP COLUMN guia, DROP COLUMN factura;
ALTER TABLE ordenes_compra   DROP COLUMN guia, DROP COLUMN factura;
ALTER TABLE ordenes_compra_items DROP COLUMN unidad;
```
(Solo las que existan; verificar con la comparación de la sección 2. Regla del proyecto: las columnas se borran **después** de que el código nuevo esté en marcha.)

### 5.G (ya en la última etapa)
Solo comparar con `crear_tablas.sql` y ajustar las diferencias.

---

## 6. Vía corta: base nueva + copia de datos

1. `mysql -u root -p -e "CREATE DATABASE hls_soluciones CHARACTER SET utf8mb4"` y `mysql … hls_soluciones < backend/crear_tablas.sql`.
2. Copiar tabla por tabla solo las columnas que coinciden: `INSERT INTO hls_soluciones.clientes (id, …) SELECT id, … FROM NOMBRE_BASE_ANTIGUA.clientes;` (misma instancia de MySQL, dos bases). Orden por claves foráneas: `clientes`, `contactos`, `direcciones`, `equipos`, `cliente_contactos`, `cliente_direcciones`, `usuarios`, `ordenes_trabajo`, `cotizaciones`, `cotizacion_items`, `ordenes_compra`, `ordenes_compra_items`, `informes_tecnicos`, `orden_adjuntos`, `apuntes`.
3. Con `SET FOREIGN_KEY_CHECKS=0;` mientras se copia, y `=1` al final.
4. Comprobar conteos: `SELECT COUNT(*)` de cada tabla en las dos bases.
5. Los usuarios: copiar solo si las contraseñas son `bcrypt`; si no, crear el admin con `node crear-admin.js` y los demás desde la pantalla Usuarios.

---

## 7. Código y arranque en el notebook de casa

1. Instalar **Node 24 LTS** y **MySQL 8.0** (Workbench opcional). Cerrar procesos `node` viejos antes de instalar Node.
2. Traer el código: `git clone https://github.com/rlunasanchez/hls-soluciones.git` (o `git pull` en la copia antigua) y quedar en la rama **`main`**.
3. `cd backend && npm install`; `cd ../frontend && npm install`.
4. Crear `backend/.env` (no se sube a git):
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=<clave de MySQL>
   DB_NAME=<base migrada>
   JWT_SECRET=<frase larga y secreta>
   ADMIN_PASSWORD=<clave temporal>
   ADMIN_EMAIL=<correo>
   ```
5. `node crear-admin.js` (si la base no trae un admin válido), luego `node server.js` y en otra consola `npm run dev` en `frontend/`. Entrar en `http://localhost:5173`.
6. **Probar el notebook como servidor de red local:** averiguar su IP con `ipconfig`, abrir el puerto 5001/5173 en el Firewall de Windows y entrar desde otro equipo con `http://IP:5173`. El paquete de entrega al cliente (carpeta `hls cliente`, con `CLAUDE.md`, `.bat` de arranque, firewall y respaldo diario) resuelve esto con **un solo puerto 5001** sirviendo `frontend/dist`: se puede usar igual en casa.
7. Respaldo diario: `respaldo-diario.bat` + tarea programada (ver `docs/RESPALDO.md`).

## 8. Revisión final

- Comparación de esquema de la sección 2 sin diferencias.
- Conteos de cada tabla iguales a la base antigua.
- Entrar, abrir una OT antigua, ver su cliente/contacto/dirección, generar el PDF, crear una OT nueva (el número sigue desde el máximo existente).
- Cotización: abrir una antigua y generar el PDF.
- Botón de respaldo (como admin): el archivo descarga y abre.
- Si algo falla: `CAMBIOS.md` tiene, versión por versión, **«Cómo era antes y cómo volver»**; `docs/HISTORIAL.md` cubre desde la versión 1.0; `AGENTS.md` es la guía general.
