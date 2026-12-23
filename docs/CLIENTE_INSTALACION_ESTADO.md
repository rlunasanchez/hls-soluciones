# Cliente: dónde está el programa y cómo se actualiza (estado al 23-dic-2026)

Nota para quien retome el trabajo (persona o Claude). **No contiene claves**: las del cliente (root de MySQL, `.env`) las maneja el dueño en su equipo y nunca se escriben aquí ni en el chat.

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

## 4. Pendientes y dudas abiertas
- **Verificar en el cliente** que la última `dist` (`index-DpZIG1qo.js`) esté en `C:\HLS\frontend\dist` y que el técnico vea «ZUÑIGA» tras cerrar sesión y volver a entrar.
- **«La aplicación se cae al tomar el servidor con el Escritorio remoto de Chrome»** (se ve después). El puerto 5001 no lo usa Chrome Remote Desktop ni TeamViewer, así que el puerto no es la causa. Revisar **en el momento de la caída**: ¿carga `http://IP:5001` desde otro PC?; `netstat -ano | findstr :5001` (¿LISTENING?); ¿está `node.exe` en el Administrador de tareas?; estado de la tarea «HLS Servidor»; ¿alguien lo inició a mano con `iniciar-hls.bat` en su sesión (se muere al cerrar sesión o la ventana)?; suspensión del equipo. Hoy la tarea corre `cmd /c ... node server.js` sin registro en archivo: si hace falta, añadir una redirección de salida a un `.log` para ver el error.
- Pedido del dueño sin hacer: dejar los últimos N respaldos (hoy se guardan 30 días, con fecha y hora en el nombre); el dueño dijo «no hagas nada» y quedó así.
- Ñ en los campos: el programa las acepta; si un usuario no puede escribirla suele ser el teclado de Windows (Inglés EE. UU.).

## 5. Reglas que valen siempre
- Sin claves en el repo, los documentos ni el chat (`AGENTS.md`, sección 8). No pegar la clave de root.
- Primero local, después se sube solo con la orden «sube» (`deploy/cloud` primero, `main` después).
- Un comando por línea al pasarle instrucciones de cmd al cliente.
