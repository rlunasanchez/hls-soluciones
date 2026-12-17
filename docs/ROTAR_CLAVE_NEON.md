# Pendiente: cambiar la contraseña de Neon (`neondb_owner`)

**Fecha del aviso:** 17-dic-2026. **Pendiente de hacer:** mañana en la mañana (18-dic-2026).
**Quién lo hace:** el dueño, a mano, en los paneles de Neon y Render (Claude no tiene acceso ni maneja contraseñas).
**Tiempo estimado:** 10 minutos.

## Por qué

El historial de git contiene una antigua clave fija de la aplicación y la cadena de conexión de Neon (usuario `neondb_owner`). Mientras esa clave siga vigente, cualquiera que vea el historial podría conectarse a la base. Cambiarla deja inútil lo que quedó escrito en el historial.

**Mientras no esté hecho: no hacer público el repositorio.**

### Por qué estaba en el historial
- **17-may-2026** (commit `571a7da`): se agregó el endpoint `setup-admin` y scripts como `backend/crear-admin.js` para crear el primer administrador en Neon. Para correrlos se escribió la cadena de conexión de Neon (usuario y contraseña) directamente en el código.
- **27-jul-2026** (`9f8574c`): `crear-admin.js` pasó a usar el `.env` y se quitó la cadena escrita.
- **28-jul-2026** (`f842fc0`): se eliminó también la clave fija de `db.js`.
- Hoy los archivos actuales **no** tienen la cadena con contraseña (revisado el 17-dic-2026). Solo queda en los commits viejos, entre mayo y julio de 2026.
- La antigua clave fija básica de la aplicación (la de `db.js`) ya fue cambiada por el dueño, por ser muy básica; esa no es la pendiente. La pendiente es la **contraseña de la base en Neon**. En Neon (Roles) se ve la fecha del último reinicio de `neondb_owner`: si fue posterior a julio de 2026, probablemente ya está resuelto.

### Dónde hay que cambiarla cuando se reinicie en Neon
| Lugar | ¿Cambiar? |
|---|---|
| Render, variable `DATABASE_URL` del backend | **Sí, obligatorio** (si no, la web da error de conexión) |
| `backend/.env` local | Solo si se usa para conectarse a Neon (normalmente apunta a MySQL) |
| Clientes SQL o scripts personales (DBeaver, etc.) con la conexión a Neon guardada | Sí, si existen |
| Vercel (solo tiene `VITE_API_URL`) | No |
| Código y GitHub (ya no llevan la cadena) | No |
| Claves de los usuarios de la aplicación (`admin`, etc.) | No, son otra cosa |

## Pasos

### 1. Cambiar la contraseña en Neon
1. Entrar a https://console.neon.tech y abrir el proyecto.
2. Ir a **Roles** (según la versión del panel puede estar en Branches → Roles).
3. En `neondb_owner` pulsar **Reset password**.
4. Copiar el **connection string** completo que muestra Neon. **Solo se muestra una vez**: pegarlo de inmediato en el paso 2 (o guardarlo en el gestor de contraseñas).

### 2. Actualizar Render (hacerlo seguido, o la web da error de conexión)
1. Entrar a https://dashboard.render.com y abrir el servicio del backend (`hls-soluciones`).
2. Ir a **Environment** y editar `DATABASE_URL`: pegar el connection string nuevo.
3. Guardar. Render redespliega solo; esperar unos 2 minutos.
4. Probar en https://hls-soluciones.vercel.app que se puede iniciar sesión y abrir una lista (por ejemplo Órdenes de Trabajo).

### 3. Revisar otros lugares donde pudiera estar la clave vieja
- `backend/.env` local, si se conecta a Neon desde ahí.
- Clientes SQL (DBeaver, etc.) o scripts que usen Neon.
- Verificar con `git grep -n "neondb_owner"` que el código actual no tenga la cadena de conexión escrita.

### 4. Historial de git
- Con la clave cambiada, la del historial ya no sirve: ese es el arreglo principal.
- Si algún día se quiere publicar el código (por ejemplo en GitHub público), crear un repositorio nuevo **sin historial**, no hacer público el actual.

## Cómo comprobar que quedó bien
- La web carga datos y permite iniciar sesión.
- Opcional: pedirle a Claude que llame a la API de Render (`https://hls-soluciones.onrender.com/api/...`) y confirme que responde sin errores 500.

## Si algo falla
- Error 500 o "no se puede conectar" tras el cambio: revisar que `DATABASE_URL` en Render quedó completa (usuario, clave nueva, host y `?sslmode=require` si lo traía) y esperar a que termine el redespliegue.
- Si se perdió el connection string: repetir **Reset password** en Neon y volver al paso 2.

## Marcar como hecho
Cuando esté completo, anotar aquí la fecha y borrar el aviso de `AGENTS.md`/`CONTINUAR_LUNES.md` si se agregó.

**HECHO el 17-dic-2026** (el dueño reinició la contraseña de `neondb_owner` y actualizó `DATABASE_URL` en Render; el backend respondió bien: un login falso da 401 «Usuario no encontrado», no 500).

- [x] Contraseña cambiada en Neon
- [x] `DATABASE_URL` actualizada en Render
- [x] Web probada (login y listados)
- [x] `backend/.env` local: no aplica (apunta a MySQL)

**Lección del día:** `DATABASE_URL` lleva la cadena **completa** (`postgresql://usuario:CLAVE@host/base?sslmode=require`), no solo la clave: con solo la clave el backend da 500. Y **nunca se pega una clave en el chat con Claude ni en un commit**: la que se pegó por error se cambió de nuevo.
