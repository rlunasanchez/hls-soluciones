import api from "../services/api";
import { parseToken } from "./helpers";

// Perfil del usuario que tiene la sesión (usuario, nombre, email). Sale de la BD (/api/auth/perfil) para reflejar los cambios de Usuarios sin
// cerrar sesión; si falla, del token. Se guarda en memoria mientras sea la misma sesión (si cambia el token, se vuelve a pedir).
// Lo usan el ejecutivo de los documentos nuevos (los PDF de cotización, OC e informe llevan el nombre guardado en el documento) y la firma «Técnico»
// del PDF de la OT, que lleva a quien imprime.
let guardado = null;

export async function cargarPerfilSesion() {
  const token = localStorage.getItem("token");
  if (guardado && guardado.token === token) return guardado.perfil;
  let perfil;
  try {
    perfil = (await api.get("/api/auth/perfil")).data;
  } catch {
    const t = parseToken();
    perfil = { usuario: t.usuario, nombre: t.nombre, email: t.email };
  }
  guardado = { token, perfil };
  return perfil;
}
