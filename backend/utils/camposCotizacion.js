// Campos de una cotización y armado de su INSERT / UPDATE (como camposOrden.js). Lo común a todos los documentos comerciales
// (conversores, tercero/contacto/dirección, ejecutivo, montos y el armado del SQL) está en documentoComercial.js; aquí quedan
// solo los campos propios de la cotización y su orden. Los ítems van en la tabla cotizacion_items y los montos en columnas.
// Este archivo es idéntico en `main` (MySQL) y en `deploy/cloud` (PostgreSQL).
import { tal, texto, CAMPOS_TERCERO, CAMPOS_EJECUTIVO, CAMPOS_MONTOS, armarInsert, armarUpdate } from "./documentoComercial.js";

export const CAMPOS = [
  ["fecha_emision", "fechaEmision", tal],
  ["fecha_valido_hasta", "fechaValidoHasta", texto],
  ["condicion", "condicion", texto],
  ["glosa", "glosa", texto],
  ...CAMPOS_TERCERO,
  ...CAMPOS_EJECUTIVO,
  ...CAMPOS_MONTOS,
  ["orden_id", "ordenId", texto],
  ["orden_numero", "ordenNumero", texto],
];

// INSERT de una cotización nueva (el folio va primero) y UPDATE de una existente. Devuelven { sql, params }.
export const armarInsertCotizacion = (body, folio) => armarInsert("cotizaciones", CAMPOS, body, folio);
export const armarUpdateCotizacion = (body, id) => armarUpdate("cotizaciones", CAMPOS, body, id);
