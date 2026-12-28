# Cliente: dónde está el programa y cómo se actualiza (estado al 23-dic-2026)

Nota para quien retome el trabajo (persona o Claude). **No contiene claves**: las del cliente (root de MySQL, `.env`) las maneja el dueño en su equipo y nunca se escriben aquí ni en el chat.

## 0. PARA RETOMAR (cierre del 24-dic-2026; se retoma el LUNES 28-dic-2026 copiando al cliente)

**Todo publicado en `main` y `deploy/cloud`** hasta la v2.326 (28-dic-2026; solo el administrador elimina; el dueño probó «Tomar esta OT» en su local y funciona; los PDF llevan el nombre guardado; falta ver qué dice el cliente); sin SQL de Neon. Lo único pendiente es **copiar al cliente**:

1. **`frontend\dist` → `C:\HLS\frontend\`** (borrar antes la `dist` vieja; origen: `Desktop\hls cliente\frontend\dist`, archivo esperado: el que traiga la carpeta `dist` del paquete en ese momento (la última compilación es de la v2.325: `index-pk54vyMx.js`)). Trae todo lo pendiente: v2.314 (OT impresa con Informe Técnico y Observaciones siempre), v2.316 (PDF de la cotización en dos columnas), v2.317 y v2.318 (OC desde la OT sin proveedor ni nada más que la asociación), v2.319 (más espacio entre tarjetas en OC y cotización) y v2.320 (el PDF lleva a quien imprime). Ctrl+F5; no hace falta reiniciar. Comprobar con `view-source:http://localhost:5001/`.
2. Backend del cliente: **copiar también `backend\routes\ordenes.js`** (rutas nuevas de «Tomar esta OT»; `documentoComercial.js` y `cotizaciones.js` de la v2.315 ya están copiados). Antes de pegar, dejar los respaldos del punto 0b.A, y después reiniciar con `schtasks`. Si algún día cambia `backend\routes`, copiar y reiniciar con `schtasks /end` y `/run` (un comando por línea).
3. **Plan del lunes, en orden:** (a) en `C:\HLS` dejar los respaldos de la sección 0b.A (`dist-anterior` y `ordenes.js.anterior`); (b) pegar `ordenes.js` y la `dist` nueva; (c) reiniciar con `schtasks /end /tn "HLS Servidor"` y luego `schtasks /run /tn "HLS Servidor"` (un comando por línea); (d) Ctrl+F5 y comprobar con `view-source:http://localhost:5001/`; (e) probar: «Tomar esta OT» en una OT de otro técnico (debe aparecer en Acciones; con documentos asociados pregunta si pasarlos), el PDF de una OT y de una cotización de otra persona (deben llevar el nombre **guardado**, no el de quien imprime) y una OC desde la OT (debe abrir sin proveedor); (f) preguntar al cliente qué le parece. Si no le gusta: sección 0b.

**PLAN PARA SUBIR AL CLIENTE (copia con TeamViewer): 2 cosas, 5 archivos y una carpeta**
| Qué | De tu PC | Al PC del cliente |
|---|---|---|
| 5 archivos de `routes`: `ordenes.js`, `adjuntos.js`, `contactos.js`, `direcciones.js` y `documentoComercial.js` | `C:\Users\Rodrigo\Desktop\hls cliente\backend\routes\` | `C:\HLS\backend\routes\` (reemplazar) |
| carpeta `dist` completa (`index-TpGNk9-q.js`) | `C:\Users\Rodrigo\Desktop\hls cliente\frontend\dist` | `C:\HLS\frontend\` (borrar antes la `dist` vieja) |
Orden: 1) en `C:\HLS` renombrar `dist` a `dist-anterior` y guardar copias de esos 5 archivos con la extensión `.anterior` (para volver); 2) pegar los 5 archivos y la `dist`; 3) en cmd como administrador, un comando por línea: `schtasks /end /tn "HLS Servidor"` y luego `schtasks /run /tn "HLS Servidor"`; 4) Ctrl+F5 y `view-source:http://localhost:5001/` debe decir `index-TpGNk9-q.js`; 5) probar: con un usuario **técnico** no debe aparecer «Eliminar» en ninguna lista (con el admin sí), «Tomar esta OT» en una OT de otro técnico, y una OC desde la OT sin proveedor. **No hace falta tocar la base de datos ni el `.env`.** Si el cliente no lo quiere, sección 0b.

**Pendientes y dudas abiertas**
- **«La aplicación se cae al tomar el servidor con el Escritorio remoto de Chrome»**: sin diagnosticar (ver sección 4); hay que mirar en el momento de la caída.
- **Datos de ejemplo en la base local del dueño** (`soporte_tecnico_db`), a borrar cuando termine de probar: OT 02808 (empresa «CLIENTE DE EJEMPLO SPA») y 02809 (persona «JUAN PEREZ SOTO (EJEMPLO)»), y las cotizaciones 3804, 3805 y 3806. Más la carpeta `Desktop\ejemplos-cotizacion` (PDF de ejemplo) y, en Descargas, PDF de prueba. No borrar sin que lo pida.
- **Backend local del dueño**: reiniciarlo (`node server.js` en `backend/`) después de cambios de `routes` (lo pidió el dueño: no relanzarlo desde Claude).
- Pedido sin hacer: que el respaldo diario deje solo los últimos N respaldos (hoy 30 días); el dueño dijo «no hagas nada».
- Si una persona no puede escribir la ñ: es el teclado de Windows (el programa la acepta, probado).

**Lo que se decidió el 23-dic (para no repetir la conversación)**
- OC desde la OT: **solo queda asociada a la OT** (sin proveedor, contacto, insumos ni comentario). El cliente la veía llenarse porque sus OT son de empresas registradas; las de prueba del dueño son personas.
- PDF de la cotización: **izquierda «Ejecutivo»** (con dirección de HLS y Glosa solo si se escribió), **derecha un solo recuadro «Cliente»** (empresa: Cliente|RUT, Contacto solo, Fono contacto|Email cliente, Cargo|Email contacto, Dirección|Ciudad - Comuna, **sin el teléfono de la empresa**; persona: sin contacto), y abajo **«Datos de Equipo»** con el N° de OT grande si hay OT. El equipo sale de la OT al imprimir (no se copia).
- **Folios:** OT 2800, cotización 3800, informe 1800, OC 4800; lo ya ingresado en el cliente se renumeró con `renumerar-folios.sql`.
- **Enter** en un campo no guarda el formulario (todos, menos Login y la nota de la agenda); **la ñ del técnico** se lee bien del token.

**Lo que se decidió el 24-dic (para no repetir la conversación)**
- El técnico de la OT y el ejecutivo de los documentos se cambian **solo desde la OT** con «Tomar esta OT»; los **PDF llevan siempre el nombre guardado** (no el de quien imprime) y no hay línea «Impreso por».
- Al tomar una OT con documentos asociados (cotizaciones, OC, informes) la pantalla pregunta si también pasan a su nombre (por defecto no). No hay «Tomar» documento por documento (se puede agregar si aparece un caso real).
- Los datos de ejemplo del dueño en su local (OT 02808 y 02809, cotizaciones 3804 a 3806) quedaron a nombre de Felipe Caceres para que él pruebe tomándolas con otro usuario.
- Estado de GitHub al cierre: `main` y `deploy/cloud` con todo hasta la v2.324, más las etiquetas `respaldo-antes-quien-asigno` y `respaldo-nube-antes-quien-asigno`.

## 0b. SI AL CLIENTE NO LE GUSTA lo de «quién asignó» (cómo volver atrás)

Lo de «quién asignó» es esto: la firma «Técnico» de la OT y el Ejecutivo de Cotización, OC e Informe con **quien imprime** (v2.320; **desde la v2.323 los PDF vuelven a llevar el nombre guardado**), el botón **«Tomar esta OT»** (v2.321) y el traspaso opcional de los **documentos asociados** al tomar (v2.322). Todo está en commits aparte y con etiquetas, así que se puede deshacer sin tocar el resto (la corrección de la ñ, v2.312, es otra cosa y se queda).

**A. Antes de copiar al cliente (el lunes): dejar el respaldo en su propio equipo**
1. En `C:\HLS\frontend\`: renombrar `dist` a `dist-anterior` (y pegar la nueva `dist`).
2. En `C:\HLS\backend\routes\`: copiar `ordenes.js` a `ordenes.js.anterior` antes de pegar el nuevo.
Con eso, si no les gusta, se vuelve en 2 minutos: borrar la `dist` nueva y renombrar `dist-anterior` a `dist`; borrar `ordenes.js` y renombrar `ordenes.js.anterior` a `ordenes.js`; reiniciar con `schtasks /end /tn "HLS Servidor"` y `schtasks /run /tn "HLS Servidor"` (un comando por línea) y Ctrl+F5.

**B. Deshacerlo también en el código (git), si se decide no usarlo**
- Puntos de retorno: etiquetas `respaldo-antes-quien-asigno` (en `main`, `726520c`) y `respaldo-nube-antes-quien-asigno` (en `deploy/cloud`, `c962ca2`): el último commit antes de la v2.320.
- En `main`: `git revert --no-commit -X ours e094b32 4e064ae 03aea52` y luego `git commit -m "Revierte lo de quien asigno"`.
- En `deploy/cloud`: `git revert --no-commit -X ours cecfd69 98831b8 30aebe3` y luego `git commit`.
- `-X ours` hace falta porque esos commits también tocaron `CAMBIOS.md` y `AGENTS.md`; probado en seco el 24-dic-2026: sin conflictos y el código queda idéntico al de la etiqueta. Después hay que quitar a mano de los documentos lo que describe esas funciones.
- Publicar (si ya estaba publicado): `deploy/cloud` primero y `main` después; luego compilar la `dist` del cliente y copiar `dist` y `routes\ordenes.js` otra vez (como el paso A, con las versiones revertidas), y reiniciar con `schtasks`.
- Se puede quedar con una parte: «Tomar esta OT» (v2.321 y v2.322) es independiente de «el PDF lleva a quien imprime» (v2.320): revertir solo `03aea52` (o `30aebe3`) quita lo de quien imprime y deja el botón; revertir `4e064ae` y `e094b32` quita el botón y deja lo de quien imprime.

## 1. El equipo del cliente
- **Servidor:** un solo equipo con **Windows 11 Home**, 3 usuarios, red local. Instalado el 22-dic-2026 con el paquete `hls cliente` (en el PC del dueño: `C:\Users\Rodrigo\Desktop\hls cliente`; **no está en git**).
- **El programa corre desde `C:\HLS`** (no desde el escritorio del cliente, aunque ahí también haya una copia del paquete: ahí NO se sirve nada). Esto costó una vuelta el 23-dic: se copió la pantalla nueva al escritorio y el servidor seguía entregando la vieja.
  - Backend y pantalla: `C:\HLS\backend` y `C:\HLS\frontend\dist`. El servidor lee `frontend\dist` de la carpeta hermana de `backend` desde donde arrancó la tarea.
  - Comprobar qué carpeta usa la tarea: `schtasks /query /tn "HLS Servidor" /xml | findstr /i "backend"` (cmd como administrador).
  - Comprobar qué pantalla entrega: abrir `view-source:http://localhost:5001/` y mirar el nombre del archivo `/assets/index-XXXXXXXX.js`.
- **Dirección:** `http://localhost:5001` en el servidor; `http://IP-DEL-SERVIDOR:5001` desde los otros PC.
- **Base:** MySQL 8.0.46, base `hls_soluciones` (utf8mb4), root. Se abre con MySQL Workbench en ese equipo.
- **Tareas programadas** (Programador de tareas, cuenta SYSTEM): «HLS Servidor» (arranca al encender, hasta 5 reintentos de 1 min si se cae) y «HLS Respaldo diario» (**18:00**, ya no 22:00; lo cambió el dueño directamente allá). Respaldo con `respaldo-diario.bat` (carpeta y clave editadas allá).
- **Acceso remoto:** por TeamViewer (transferencia de archivos) y, a veces, Escritorio remoto de Chrome. **El equipo no debe suspenderse** (`powercfg /change standby-timeout-ac 0` y `hibernate-timeout-ac 0`).
- **Sesión de usuario:** 8 horas fijas desde el ingreso (`backend/routes/auth.js`), sin renovación ni cierre por inactividad; el dueño lo dejó así.

## 2. Cómo se actualiza (el cliente NO usa git: se copian archivos)
Siempre en este orden, con el equipo sin uso:
1. **Respaldo:** doble clic en `respaldo-diario.bat` y esperar «Respaldo listo».
2. **Copiar por TeamViewer** solo lo que cambió, a `C:\HLS`, **sin tocar `.env` ni `node_modules`**:
   - Cambio de pantalla → la carpeta `frontend\dist` completa (borrar la vieja y pegar la nueva, que quede `frontend\dist\index.html` y `...\assets\`). Origen: `hls cliente\frontend\dist`. **No hace falta reiniciar**; los usuarios pulsan Ctrl+F5.
   - Cambio de servidor → los archivos de `backend\routes` (o `utils`) que cambiaron; **sí** hay que reiniciar el programa **sin reiniciar el PC** (cmd como administrador, **un comando por línea**): `schtasks /end /tn "HLS Servidor"` y luego `schtasks /run /tn "HLS Servidor"`.
   - Cambio de base → un `.sql` que se corre en Workbench (`File → Open SQL Script`, rayo). Antes `USE hls_soluciones;`.
3. Comprobar con `view-source:http://localhost:5001/` y probando la función.
- **Compilar la pantalla para el cliente** (la API va a `window.location.origin`, distinto del repo): `vite build` con una config temporal que haga `define: { "import.meta.env.VITE_API_URL": "window.location.origin" }`, salida a una carpeta temporal, y copiarla a `hls cliente\frontend\dist`. Nunca dejar la config en el repo.

## 3. Lo que se hizo el 23-dic-2026 (todo ya publicado en `main` y `deploy/cloud`, salvo lo marcado)
| Cambio | Versión | Qué se copió al cliente | Estado en el cliente |
|---|---|---|---|
| Respaldo diario 18:00, Windows 11 Home | v2.309 | textos del paquete | listo (el dueño cambió la tarea allá) |
| Folios iniciales: cotización 3800, informe 1800, OC 4800 (OT sigue en 2800) | v2.310 | `routes/cotizaciones.js`, `informes.js`, `ordenesCompra.js` a `C:\HLS\backend\routes\` + reinicio | copiados |
| Renumerar lo ya ingresado | v2.310 | `renumerar-folios.sql` (solo en el paquete) | **corrido**: cotizaciones pasaron a partir en 3800 |
| Enter dentro de un campo ya no guarda el formulario | v2.311 | `frontend\dist` | copiado |
| Nombre del técnico con la ñ («ZUÑIGA») | v2.312 | `frontend\dist` (archivo `index-DpZIG1qo.js`) | **por copiar y verificar** (cerrar sesión y volver a entrar) |
| Corregir el técnico ya guardado | v2.312 | `corregir-nombre-tecnico.sql` (solo en el paquete) | **no hace falta**: las OT ya tienen la Ñ |
| OT impresa: «Informe Técnico» y «Observaciones» siempre con su recuadro | v2.314 | `frontend\dist` | **copiado el 23-dic** (verificado: `index-CQpglJuB.js`) |
| PDF de la cotización: equipo y OT traídos de la OT, encabezado en dos columnas como la OC | v2.315 y v2.316 | `backend\routes\documentoComercial.js` y `cotizaciones.js` (+ reinicio con `schtasks`) y `frontend\dist` | **copiado el 23-dic** (verificado: `index-CQpglJuB.js`) |
| OC creada desde la OT: solo queda asociada a la OT (sin proveedor, contacto, insumos ni comentario) | v2.317 y v2.318 | `frontend\dist` | **copiado el 23-dic** (verificado: `index-CQpglJuB.js`) |
| Más espacio entre las tarjetas del PDF de la OC y de la cotización (la fila de dos columnas con su margen) | v2.319 | `frontend\dist` (archivo `index-DI_qBLKN.js`) | **por copiar** |
| ~~El PDF lleva el nombre de quien lo imprime~~: **reemplazado en la v2.323**, los PDF llevan el nombre guardado (técnico de la OT, ejecutivo de cada documento) | v2.320 y v2.323 | `frontend\dist` (archivo `index-BNcrT3Pn.js`, que ya incluye lo de la v2.319) | **por copiar** |
| «Tomar esta OT» (con traspaso opcional de los documentos asociados) y «Impreso por» en el PDF de la OT | v2.321 y v2.322 | `backend\routes\ordenes.js` (+ reinicio con `schtasks`) y `frontend\dist` | **por copiar** (el lunes, junto con la `dist`; ver 0b si no les gusta) |

## 4. Pendientes y dudas abiertas
- **Verificar en el cliente** que la última `dist` (`index-DpZIG1qo.js`) esté en `C:\HLS\frontend\dist` y que el técnico vea «ZUÑIGA» tras cerrar sesión y volver a entrar.
- **«La aplicación se cae al tomar el servidor con el Escritorio remoto de Chrome»** (se ve después). El puerto 5001 no lo usa Chrome Remote Desktop ni TeamViewer, así que el puerto no es la causa. Revisar **en el momento de la caída**: ¿carga `http://IP:5001` desde otro PC?; `netstat -ano | findstr :5001` (¿LISTENING?); ¿está `node.exe` en el Administrador de tareas?; estado de la tarea «HLS Servidor»; ¿alguien lo inició a mano con `iniciar-hls.bat` en su sesión (se muere al cerrar sesión o la ventana)?; suspensión del equipo. Hoy la tarea corre `cmd /c ... node server.js` sin registro en archivo: si hace falta, añadir una redirección de salida a un `.log` para ver el error.
- Pedido del dueño sin hacer: dejar los últimos N respaldos (hoy se guardan 30 días, con fecha y hora en el nombre); el dueño dijo «no hagas nada» y quedó así.
- Ñ en los campos: el programa las acepta; si un usuario no puede escribirla suele ser el teclado de Windows (Inglés EE. UU.).

## 5. Reglas que valen siempre
- Sin claves en el repo, los documentos ni el chat (`AGENTS.md`, sección 8). No pegar la clave de root.
- Primero local, después se sube solo con la orden «sube» (`deploy/cloud` primero, `main` después).
- Un comando por línea al pasarle instrucciones de cmd al cliente.
