import { itemVacio, itemsDelServidor, terceroVacio, terceroAFormulario, formularioAPayload } from "./documentoFormato";

// Formato del formulario de la Orden de Compra. Lo común a los documentos comerciales (cliente = proveedor, contacto, dirección,
// ejecutivo, ítems y payload) está en documentoFormato.js; aquí queda lo propio de la OC: estado, centro de costo, tipo de compra
// y la unidad de cada ítem. El proveedor es siempre una empresa; los datos de quien compra (HLS) son fijos (utils/empresa.js).
export { formularioAPayload };

export const ESTADOS_OC = ["PENDIENTE", "APROBADA", "RECIBIDA", "ANULADA"];
export const TIPOS_COMPRA = ["AFECTA", "EXENTA"];
export const CONDICIONES_OC = [
  "Sin condición", "Transferencia previa", "Contado - CLP", "Crédito 30 días", "Crédito 60 días",
  "Transferencia Bancaria", "Contra entrega"
];

// Cada ítem lleva su unidad (UN por defecto).
export const itemOC = () => itemVacio({ unidad: "UN" });

export const ordenCompraVacia = () => ({
  fechaEmision: new Date().toISOString().split("T")[0],
  fechaValidoHasta: "",
  condicion: "Sin condición",
  estado: "PENDIENTE",
  centroCosto: "NO ASIGNADO",
  tipoCompra: "AFECTA",
  glosa: "",
  ...terceroVacio(),
  clienteTipo: "EMPRESA",
  items: [itemOC()]
});

// Orden de compra guardada (columnas del servidor) -> formulario.
export const ordenCompraAFormulario = (c, tipoCliente) => ({
  fechaEmision: (c.fecha_emision || "").substring(0, 10),
  fechaValidoHasta: (c.fecha_valido_hasta || "").substring(0, 10),
  condicion: c.condicion || "Sin condición",
  estado: c.estado || "PENDIENTE",
  centroCosto: c.centro_costo || "NO ASIGNADO",
  tipoCompra: c.tipo_compra === "EXENTA" ? "EXENTA" : "AFECTA",
  glosa: c.glosa || "",
  ...terceroAFormulario(c, tipoCliente),
  items: itemsDelServidor(c.items, itemOC)
});

// IVA de la vista previa según el tipo de compra (la compra exenta no lleva IVA).
export const ivaDeTipoCompra = (tipoCompra) => (tipoCompra === "EXENTA" ? 0 : 19);
