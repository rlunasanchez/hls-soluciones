# Cliente: dónde está el programa y cómo se actualiza (estado al 23-dic-2026)

Nota para quien retome el trabajo (persona o Claude). **No contiene claves**: las del cliente (root de MySQL, `.env`) las maneja el dueño en su equipo y nunca se escriben aquí ni en el chat.

## 0. PARA RETOMAR (cierre del 24-dic-2026; se retoma el LUNES 28-dic-2026 copiando al cliente)

**Publicado en `main` y `deploy/cloud` hasta la v2.327 (28-dic-2026: se quita «Tomar esta OT»; la firma «Técnico» del PDF de la OT lleva a quien imprime); sin SQL de Neon.** Lo pendiente es **copiar al cliente**:

**PLAN PARA SUBIR AL CLIENTE (copia con TeamViewer): 5 archivos de `routes` y la carpeta `dist`**
| Qué | De tu PC | Al PC del cliente |
|---|---|---|
| 5 archivos de `routes`: `ordenes.js` (ya sin «Tomar»), `adjuntos.js`, `contactos.js`, `direcciones.js` y `documentoComercial.js` | `C:\Users\Rodrigo\Desktop\hls cliente\backend\routes\` | `C:\HLS\backend\routes\` (reemplazar) |
| carpeta `dist` completa (compilación de la v2.327, archivo `index-tdQSrW_4.js`) | `C:\Users\Rodrigo\Desktop\hls cliente\frontend\dist` | `C:\HLS\frontend\` (borrar antes la `dist` vieja) |
Orden: 1) en `C:\HLS` renombrar `dist` a `dist-anterior` y guardar copias de esos 5 archivos con la extensión `.anterior` (para volver); 2) pegar los 5 archivos y la `dist`; 3) en cmd como administrador, un comando por línea: `schtasks /end /tn "HLS Servidor"` y luego `schtasks /run /tn "HLS Servidor"`; 4) Ctrl+F5 y `view-source:http://localhost:5001/` debe decir `index-tdQSrW_4.js`; 5) probar: con un usuario **técnico** no debe aparecer «Eliminar» en ninguna lista (con el admin sí), **no** debe existir «Tomar esta OT», el PDF de una OT creada por otro usuario debe firmar «Técnico» con el nombre de quien imprime y una cotización sigue con su ejecutivo guardado, y una OC desde la OT sin proveedor. **No hace falta tocar la base de datos ni el `.env`.**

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
- **28-dic:** el cliente rechazó «Tomar esta OT»; solo quiere que la firma «Técnico» del PDF de la OT lleve a quien imprime. Cotización, OC e Informe llevan el ejecutivo guardado. No hay línea «Impreso por».
- Los datos de ejemplo del dueño en su local (OT 02808 y 02809, cotizaciones 3804 a 3806) están a nombre de Felipe Caceres (sirven para probar la firma al imprimir con otro usuario).
- Estado de GitHub al cierre: `main` y `deploy/cloud` con todo hasta la v2.324, más las etiquetas `respaldo-antes-quien-asigno` y `respaldo-nube-antes-quien-asigno`.

**Estado del cliente al cierre del 28-dic-2026: COPIADO y en uso: v2.327 a v2.331** (`dist` `index-CbGogojW.js`; backend con `routes\indicadores.js`, `utils\valorUF.js` y `server.js`, más los 5 archivos de `routes` de la v2.326). Verificado con `view-source:http://localhost:5001/` en el servidor. **Lección de hoy: los PC de los usuarios que tenían el programa abierto siguieron viendo la versión vieja** (PDF con el espacio pegado, sin «Valor UF hoy») hasta refrescar: **tras cada actualización, cada usuario debe pulsar Ctrl+F5 (en Firefox, Ctrl+Shift+R) o cerrar la pestaña y volver a abrir el programa**, y guardar antes lo que tengan sin guardar. El servidor ya manda `index.html` con `max-age=0` y ETag (comprobado); si un navegador sigue con la versión vieja tras cerrar y abrir la pestaña, comparar su `view-source`. Posible endurecimiento aún no hecho: `no-cache` en `index.html` (`server.js`). Para la UF el equipo servidor necesita internet; sin internet muestra el último valor guardado en memoria (se pierde al reiniciar) o nada.

**Pendiente de copiar al cliente: v2.332 a v2.339 (publicadas el 29-dic-2026; la v2.337 a v2.339 son herramientas y limpieza de CSS sin cambio visual).** Qué trae: versión móvil alineada (v2.332), «Duplicar» en las Acciones de las cotizaciones sueltas con el folio anunciado en el aviso (v2.333), los botones «Registrar» de Buscar Contacto y Buscar Dirección dentro del recuadro en celular y web (v2.334 y v2.335) y «Valor UF hoy» en el encabezado de Cotizaciones (v2.336; ya existe la ruta de la UF desde la v2.328). Copiar a `C:\HLS` desde `Desktop\hls cliente`: `backend\routes\documentoComercial.js` (ruta nueva `siguiente-folio`) y la carpeta `dist` completa (archivo `index-BwX65P99.js`; borrar antes la `dist` vieja); reiniciar con `schtasks /end /tn "HLS Servidor"` y `schtasks /run /tn "HLS Servidor"` (un comando por línea); cada usuario refresca con Ctrl+F5. Comprobar: `view-source:http://localhost:5001/` dice `index-BwX65P99.js` y, en Cotizaciones, una cotización suelta muestra «Duplicar» en Acciones. Sin SQL ni `.env`. Si no quieren «Duplicar», ver en `CAMBIOS.md` v2.333 cómo sacarlo solo a él.

## 0b. Lo de «quién asignó» (historial, ya resuelto el 28-dic-2026)

Estuvo «Tomar esta OT» (v2.321, v2.322 y v2.324) y el PDF con el nombre guardado (v2.323). **El cliente lo rechazó y la v2.327 lo quitó**: queda solo la firma «Técnico» del PDF de la OT con quien imprime. Para volver a tener «Tomar esta OT»: `git revert` del commit «v2.327» (`git log --grep "v2.327"`), publicar `deploy/cloud` y después `main`, y copiar `ordenes.js` y la `dist` al cliente. Puntos de retorno anteriores a todo esto: etiquetas `respaldo-antes-quien-asigno` (`main`, `726520c`) y `respaldo-nube-antes-quien-asigno` (`deploy/cloud`, `c962ca2`). Respaldo en el equipo del cliente al copiar: `dist-anterior` y los `.anterior` de `routes` (renombrar de vuelta y reiniciar con `schtasks`).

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
| Se quita «Tomar esta OT»; la firma «Técnico» del PDF de la OT lleva a quien imprime (los demás PDF, el ejecutivo guardado) | v2.327 | `backend\routes\ordenes.js` y `frontend\dist` (+ reinicio con `schtasks`) | **por copiar** (publicada el 28-dic-2026; falta copiarla al cliente) |

## 4. Pendientes y dudas abiertas
- **Verificar en el cliente** que la última `dist` (`index-DpZIG1qo.js`) esté en `C:\HLS\frontend\dist` y que el técnico vea «ZUÑIGA» tras cerrar sesión y volver a entrar.
- **«La aplicación se cae al tomar el servidor con el Escritorio remoto de Chrome»** (se ve después). El puerto 5001 no lo usa Chrome Remote Desktop ni TeamViewer, así que el puerto no es la causa. Revisar **en el momento de la caída**: ¿carga `http://IP:5001` desde otro PC?; `netstat -ano | findstr :5001` (¿LISTENING?); ¿está `node.exe` en el Administrador de tareas?; estado de la tarea «HLS Servidor»; ¿alguien lo inició a mano con `iniciar-hls.bat` en su sesión (se muere al cerrar sesión o la ventana)?; suspensión del equipo. Hoy la tarea corre `cmd /c ... node server.js` sin registro en archivo: si hace falta, añadir una redirección de salida a un `.log` para ver el error.
- Pedido del dueño sin hacer: dejar los últimos N respaldos (hoy se guardan 30 días, con fecha y hora en el nombre); el dueño dijo «no hagas nada» y quedó así.
- Ñ en los campos: el programa las acepta; si un usuario no puede escribirla suele ser el teclado de Windows (Inglés EE. UU.).

## 5. Reglas que valen siempre
- Sin claves en el repo, los documentos ni el chat (`AGENTS.md`, sección 8). No pegar la clave de root.
- Primero local, después se sube solo con la orden «sube» (`deploy/cloud` primero, `main` después).
- Un comando por línea al pasarle instrucciones de cmd al cliente.
