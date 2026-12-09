// Búsqueda de clientes en el servidor (buscador de cliente de la OT). Idéntico en `main` (MySQL)
// y en `deploy/cloud` (PostgreSQL): usa "?" y `numerarMarcadores` (de filtrosOrdenes.js) los
// convierte a $1, $2… solo en PostgreSQL.
import { comoLike, escaparLike } from "./filtrosOrdenes.js";
import { leerLimite, BUSQUEDA_CLIENTES_POR_DEFECTO, LIMITE_SUGERENCIAS } from "./limites.js";

export const MIN_BUSQUEDA = 2;

// RUT sin puntos, guion ni espacios y en mayúscula (la comparación de unicidad se hace en la base, no en JS).
export const RUT_NORMALIZADO = "REPLACE(REPLACE(REPLACE(UPPER(rut), '.', ''), '-', ''), ' ', '')";

// Cantidad de resultados: por defecto 10, máximo 50.
export const leerLimiteBusqueda = (query) => leerLimite(query, BUSQUEDA_CLIENTES_POR_DEFECTO, LIMITE_SUGERENCIAS);

// WHERE para buscar por razón social, código (CL-0001) o, si el texto parte con un número, por
// los dígitos del RUT (ignora puntos, guion y DV: "14900" encuentra "14.900.665-6").
// `tipo` (EMPRESA o PERSONA, opcional) limita la búsqueda a ese tipo: el proveedor de una Orden de Compra siempre es una empresa.
export function buscarClientesSql(q, tipo) {
  const texto = String(q || "").trim();
  const condiciones = ["LOWER(razon_social) LIKE LOWER(?)", "LOWER(codigo) LIKE LOWER(?)"];
  const params = [comoLike(texto), comoLike(texto)];
  const digitos = texto.replace(/[^0-9]/g, "");
  if (/^[0-9]/.test(texto) && digitos) {
    condiciones.push(`${RUT_NORMALIZADO} LIKE ?`);
    params.push(`%${digitos}%`);
  }
  const filtroTipo = tipo === "EMPRESA" || tipo === "PERSONA" ? " AND tipo = ?" : "";
  if (filtroTipo) params.push(tipo);
  return { where: `WHERE (${condiciones.join(" OR ")})${filtroTipo}`, params };
}

// Filtros del listado de Clientes (con paginación en el servidor): ?nombre=&rut=
//  - nombre: la razón social empieza con el texto o alguna de sus palabras empieza con él.
//  - rut: solo los dígitos, desde el comienzo ("14900" encuentra "14.900.665-6"; se ignoran puntos y guion). Usa la misma expresión que la verificación de RUT repetido (RUT_NORMALIZADO), que tiene su índice.
export function filtrosListadoClientes(query) {
  const condiciones = [];
  const params = [];
  const nombre = String(query.nombre || "").trim();
  if (nombre) {
    condiciones.push("(LOWER(razon_social) LIKE LOWER(?) OR LOWER(razon_social) LIKE LOWER(?))");
    params.push(`${escaparLike(nombre)}%`, `% ${escaparLike(nombre)}%`);
  }
  const digitos = String(query.rut || "").replace(/[^0-9]/g, "");
  if (digitos) {
    condiciones.push(`${RUT_NORMALIZADO} LIKE ?`);
    params.push(`${digitos}%`);
  }
  return { where: condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : "", params };
}
