// Campos de una orden de compra y armado de su INSERT / UPDATE (como camposCotizacion.js). Lo común a los documentos comerciales
// (tercero, ejecutivo, montos y el armado del SQL) está en documentoComercial.js. En la OC el «cliente» es el PROVEEDOR (siempre
// una empresa): las columnas se llaman igual que en la cotización para reutilizar los vínculos con los mantenedores.
// Los datos de quien compra (HLS) son siempre los mismos y no se guardan: salen de frontend/src/utils/empresa.js.
// Este archivo es idéntico en `main` (MySQL) y en `deploy/cloud` (PostgreSQL).
import { tal, texto, CAMPOS_TERCERO, CAMPOS_EJECUTIVO, CAMPOS_MONTOS, CAMPOS_GUIA_FACTURA } from "./documentoComercial.js";

const ESTADOS = ["PENDIENTE", "APROBADA", "RECIBIDA", "ANULADA"];

const estado = (v) => (ESTADOS.includes(v) ? v : "PENDIENTE");
const tipoCompra = (v) => (v === "EXENTA" ? "EXENTA" : "AFECTA");
const centroCosto = (v) => v || "NO ASIGNADO";

// IVA según el tipo de compra: la compra exenta no lleva IVA (undefined = el IVA normal).
export const ivaDeCompra = (body) => (tipoCompra(body.tipoCompra) === "EXENTA" ? 0 : undefined);

export const CAMPOS = [
  ["fecha_emision", "fechaEmision", tal],
  ["fecha_valido_hasta", "fechaValidoHasta", texto],
  ["condicion", "condicion", texto],
  ["estado", "estado", estado],
  ["centro_costo", "centroCosto", centroCosto],
  ["tipo_compra", "tipoCompra", tipoCompra],
  ["moneda", "moneda", () => "CLP"],
  ["glosa", "glosa", texto],
  ...CAMPOS_TERCERO,
  ...CAMPOS_EJECUTIVO,
  ...CAMPOS_GUIA_FACTURA,
  ...CAMPOS_MONTOS,
  ["orden_id", "ordenId", texto],
  ["orden_numero", "ordenNumero", texto],
];
