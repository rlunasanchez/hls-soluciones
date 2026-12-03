// Filtros del listado de Informes Técnicos (se resuelven en el servidor).
// Idéntico en `main` (MySQL) y en `deploy/cloud` (PostgreSQL): usa marcadores "?" y `numerarMarcadores`
// (de filtrosOrdenes.js) los convierte a $1, $2… solo en PostgreSQL. CONCAT('', folio) vuelve texto el folio.
import { comoLike } from "./filtrosOrdenes.js";

// ?folio= (el folio contiene el texto), ?cliente= (el cliente contiene el texto, sin distinguir mayúsculas),
// ?orden= (el N° de OT contiene el texto) y ?orden_id= (los informes creados desde una OT). Devuelve { where, params }.
export function filtrosInformes(query) {
  const condiciones = [];
  const params = [];

  const folio = String(query.folio || "").trim();
  if (folio) { condiciones.push("CONCAT('', folio) LIKE ?"); params.push(comoLike(folio)); }

  const cliente = String(query.cliente || "").trim();
  if (cliente) { condiciones.push("LOWER(cliente) LIKE LOWER(?)"); params.push(comoLike(cliente)); }

  const orden = String(query.orden || "").trim();
  if (orden) { condiciones.push("LOWER(orden_numero) LIKE LOWER(?)"); params.push(comoLike(orden)); }

  const ordenId = parseInt(query.orden_id, 10);
  if (ordenId) { condiciones.push("orden_id = ?"); params.push(ordenId); }

  return { where: condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : "", params };
}
