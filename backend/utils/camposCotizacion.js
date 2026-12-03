// Campos de una cotización y armado de su INSERT / UPDATE (como camposOrden.js). Lo común a todos los documentos comerciales
// (conversores, tercero/contacto/dirección, ejecutivo, montos y el armado del SQL) está en documentoComercial.js; aquí quedan
// solo los campos propios de la cotización y su orden (el INSERT y el UPDATE los arma la fábrica de rutas con esta lista). Los ítems van en la tabla cotizacion_items y los montos en columnas.
// Este archivo es idéntico en `main` (MySQL) y en `deploy/cloud` (PostgreSQL).
import { tal, texto, CAMPOS_TERCERO, CAMPOS_EJECUTIVO, CAMPOS_MONTOS, CAMPOS_GUIA_FACTURA } from "./documentoComercial.js";

export const CAMPOS = [
  ["fecha_emision", "fechaEmision", tal],
  ["fecha_valido_hasta", "fechaValidoHasta", texto],
  ["condicion", "condicion", texto],
  ["glosa", "glosa", texto],
  ...CAMPOS_TERCERO,
  ...CAMPOS_EJECUTIVO,
  ...CAMPOS_GUIA_FACTURA,
  ...CAMPOS_MONTOS,
  ["orden_id", "ordenId", texto],
  ["orden_numero", "ordenNumero", texto],
];
