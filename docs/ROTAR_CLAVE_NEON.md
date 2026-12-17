# Pendiente: cambiar la contraseña de Neon (`neondb_owner`)

**Fecha del aviso:** 17-dic-2026. **Pendiente de hacer:** mañana en la mañana (18-dic-2026).
**Quién lo hace:** el dueño, a mano, en los paneles de Neon y Render (Claude no tiene acceso ni maneja contraseñas).
**Tiempo estimado:** 10 minutos.

## Por qué

El historial de git contiene una antigua clave fija de la aplicación y la cadena de conexión de Neon (usuario `neondb_owner`). Mientras esa clave siga vigente, cualquiera que vea el historial podría conectarse a la base. Cambiarla deja inútil lo que quedó escrito en el historial.

**Mientras no esté hecho: no hacer público el repositorio.**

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

- [ ] Contraseña cambiada en Neon
- [ ] `DATABASE_URL` actualizada en Render
- [ ] Web probada (login y listados)
- [ ] `backend/.env` local actualizado
