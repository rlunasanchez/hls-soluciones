# Cliente: dónde está el programa y cómo se actualiza (estado al 23-dic-2026)

Nota para quien retome el trabajo (persona o Claude). **No contiene claves**: las del cliente (root de MySQL, `.env`) las maneja el dueño en su equipo y nunca se escriben aquí ni en el chat.

## 0. PARA RETOMAR (cierre del 23-dic-2026)

**Todo publicado en `main` y `deploy/cloud`** hasta la v2.320 (commit `027f479` en `main`, `b560479` en `deploy/cloud`); sin SQL de Neon. Lo único pendiente es **copiar al cliente**:

1. **`frontend\dist` → `C:\HLS\frontend\`** (borrar antes la `dist` vieja; origen: `Desktop\hls cliente\frontend\dist`, archivo esperado **`index-BNcrT3Pn.js`**). Trae todo lo pendiente: v2.314 (OT impresa con Informe Técnico y Observaciones siempre), v2.316 (PDF de la cotización en dos columnas), v2.317 y v2.318 (OC desde la OT sin proveedor ni nada más que la asociación), v2.319 (más espacio entre tarjetas en OC y cotización) y v2.320 (el PDF lleva a quien imprime). Ctrl+F5; no hace falta reiniciar. Comprobar con `view-source:http://localhost:5001/`.
2. Backend del cliente: **al día** (`documentoComercial.js` y `cotizaciones.js` de la v2.315 ya copiados el 23-dic). Si algún día cambia `backend\routes`, copiar y reiniciar con `schtasks /end` y `/run` (un comando por línea).
3. Después de copiar, probar en el cliente: imprimir una OT y una cotización creadas por otro usuario (debe salir quien imprime), y una OC desde la OT (debe abrir sin proveedor).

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
| El PDF lleva el nombre de quien lo imprime (firma «Técnico» de la OT; Ejecutivo de Cotización, OC e Informe) | v2.320 | `frontend\dist` (archivo `index-BNcrT3Pn.js`, que ya incluye lo de la v2.319) | **por copiar** |
| «Tomar esta OT» (con traspaso opcional de los documentos asociados) y «Impreso por» en el PDF de la OT | v2.321 y v2.322 | `backend\routes\ordenes.js` (+ reinicio con `schtasks`) y `frontend\dist` | **por copiar** (el lunes, junto con la `dist`) |

## 4. Pendientes y dudas abiertas
- **Verificar en el cliente** que la última `dist` (`index-DpZIG1qo.js`) esté en `C:\HLS\frontend\dist` y que el técnico vea «ZUÑIGA» tras cerrar sesión y volver a entrar.
- **«La aplicación se cae al tomar el servidor con el Escritorio remoto de Chrome»** (se ve después). El puerto 5001 no lo usa Chrome Remote Desktop ni TeamViewer, así que el puerto no es la causa. Revisar **en el momento de la caída**: ¿carga `http://IP:5001` desde otro PC?; `netstat -ano | findstr :5001` (¿LISTENING?); ¿está `node.exe` en el Administrador de tareas?; estado de la tarea «HLS Servidor»; ¿alguien lo inició a mano con `iniciar-hls.bat` en su sesión (se muere al cerrar sesión o la ventana)?; suspensión del equipo. Hoy la tarea corre `cmd /c ... node server.js` sin registro en archivo: si hace falta, añadir una redirección de salida a un `.log` para ver el error.
- Pedido del dueño sin hacer: dejar los últimos N respaldos (hoy se guardan 30 días, con fecha y hora en el nombre); el dueño dijo «no hagas nada» y quedó así.
- Ñ en los campos: el programa las acepta; si un usuario no puede escribirla suele ser el teclado de Windows (Inglés EE. UU.).

## 5. Reglas que valen siempre
- Sin claves en el repo, los documentos ni el chat (`AGENTS.md`, sección 8). No pegar la clave de root.
- Primero local, después se sube solo con la orden «sube» (`deploy/cloud` primero, `main` después).
- Un comando por línea al pasarle instrucciones de cmd al cliente.
