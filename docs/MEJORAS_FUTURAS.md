# Mejoras futuras (acordadas el 29-dic-2026)

Lista de lo que conviene hacer **más adelante**, ordenada por importancia. Nada de esto está hecho todavía. Cada punto dice qué es, por qué y cómo se haría. Antes de empezar uno, preguntar al dueño y hacerlo primero en local (reglas de `AGENTS.md`).

## Cómo están las bases de datos (para no confundirse)
- **MySQL local = la del cliente** (rama `main`; la instalación del cliente corre en `C:\HLS`).
- **PostgreSQL en Neon = el portafolio del dueño** (rama `deploy/cloud`, Render + Vercel): es una demostración en la web, **no** el sistema del cliente.
- Por eso **se mantienen las dos versiones del backend**; no se unifican. El riesgo es olvidar portar un cambio: seguir la lista de archivos que difieren de `AGENTS.md` sección 2 y probar en PostgreSQL real (`embedded-postgres`) antes de subir.

## Prioridad alta

### 1. Datos de la demostración (portafolio): sin datos reales del cliente
- **Por qué:** la web pública no debe mostrar nombres, RUT, contactos ni el logo de la empresa real. Es un tema de privacidad y de confianza del cliente.
- **Qué hacer:**
  - Revisar que la base de Neon solo tenga datos inventados (el dueño corre las consultas en el SQL Editor de Neon; Claude no tiene acceso).
  - Crear un usuario demo con permisos limitados para mostrar el programa; no publicar el admin real.
  - Que nadie pueda dañar la demo: solo el admin elimina (ya está), y conviene un reinicio periódico de los datos de ejemplo.
  - Un aviso visible: «Demostración con datos ficticios».
  - Revisar que no se vea el nombre ni el logo del cliente en la demo.

### 2. Respaldo automático probado y plan de restauración
- **Por qué:** hoy hay respaldo diario a las 18:00 en el cliente y el botón «Respaldar base de datos», pero conviene **probar una restauración completa** y dejar el procedimiento escrito.
- **Qué hacer:** restaurar un respaldo en una base de prueba, comprobar que el programa arranca con él, y dejar el resultado en `docs/RESPALDO.md`. Revisar dónde se guardan las copias del cliente (no solo en el mismo disco) y que el respaldo incluya los adjuntos si hace falta.

## Prioridad media

### 3. Pruebas automáticas de lo más delicado
- **Por qué:** hoy los cambios de pantalla se prueban a mano o con scripts sueltos; un cambio puede romper algo lejano.
- **Qué hacer:** pruebas automáticas (por ejemplo con Vitest para las utilidades y con pruebas de la API) de: numeración de folios (OT 2800, cotización 3800, informe 1800, OC 4800), permisos (solo el admin elimina), cálculo de montos de cotización y OC, y los PDF (firma «Técnico», nombre del cliente en una línea). Dejarlas en una carpeta `tests/` e incluirlas en el flujo antes de subir.

### 4. Historial de quién cambió qué (trazabilidad)
- **Por qué:** hoy solo se guarda la fecha de creación y de actualización, sin el usuario. Si hay una disputa, no queda rastro.
- **Qué hacer:** retomar el diseño de `docs/TRAZABILIDAD.md` (se eliminó del código el 9-dic-2026 y nunca se publicó): tabla de historial con usuario, fecha y cambios campo por campo, apartado plegado y de solo lectura en la OT y la cotización. Hay etiquetas y parches guardados para recuperarlo. Decidir con el dueño si registra también las eliminaciones.

### 5. Actualizar al cliente de forma más segura
- **Por qué:** hoy se copian archivos por TeamViewer y cada usuario debe refrescar; un paso olvidado deja versiones mezcladas (pasó con los PC de los usuarios el 28-dic).
- **Qué hacer:** un script de actualización (copia solo lo que cambió, respalda lo anterior y reinicia con `schtasks`); que el servidor mande `index.html` con `Cache-Control: no-cache`; y un número de versión visible en pantalla para saber qué versión tiene cada PC.

## Prioridad baja

### 6. Sesión y seguridad
- Cierre de sesión por inactividad y/o renovación de la sesión (hoy dura 8 horas fijas).
- Doble verificación para el administrador (opcional).
- Revisar límites de intentos de ingreso y registro de ingresos fallidos.

### 7. UF y datos externos
- Guardar el último valor de la UF en un archivo para que sobreviva a reinicios sin internet (hoy se pierde al reiniciar).
- Definir una fuente de respaldo adicional o un valor manual si fallan las dos fuentes gratuitas.

### 8. Orden y mantenimiento del código
- Reducir estilos en línea en los formularios y llevarlos a clases compartidas.
- Pasada de revisión de código sin uso y de archivos cercanos a 400 líneas.
- Instalar ESLint en el proyecto (hoy no está) para detectar nombres sin definir y variables sin usar.

## Si algún día se vende a más clientes (varias empresas)
- Hoy el programa es **una instalación por cliente**. Opciones: (a) instalar una copia en cada cliente (lo más simple); (b) hacer una versión multiempresa en la nube (cambio grande: separar datos por empresa en todas las tablas y rutas).
- Preparar un **contrato de licencia y soporte** (propiedad del código, qué incluye el soporte, qué se cobra aparte) y una **plantilla de propuesta** con precio y forma de pago.
- Referencia de precios conversada el 29-dic-2026 (orientativa, no oficial): sistema instalado a medida entre $4.500.000 y $8.000.000 CLP; soporte mensual entre $50.000 y $150.000 CLP; migración de datos aparte.

## Pendientes del cliente (a la fecha)
- Copiar al cliente la v2.332 a v2.336 (plan en `docs/CLIENTE_INSTALACION_ESTADO.md`) y que cada usuario refresque con Ctrl+F5.
- Confirmar con una captura si el cliente aún ve pegado el espacio entre «Ejecutivo» y «Datos de equipo» en los PDF tras refrescar.
- Datos antiguos: el Excel sin duplicados quedó en el Escritorio del dueño (`clientes-22-12-sin-duplicados.xlsx`); la base `ods_2212` quedó restaurada en su SQL Server local y puede borrarse.
