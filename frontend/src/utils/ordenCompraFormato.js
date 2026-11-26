import { toUpper } from "./helpers";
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
export const itemOC = (extra = {}) => itemVacio({ unidad: "UN", ...extra });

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
  items: [itemOC()],
  ordenId: null,
  ordenNumero: ""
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
  items: itemsDelServidor(c.items, itemOC),
  ordenId: c.orden_id || null,
  ordenNumero: c.orden_numero || ""
});

// Orden de compra que se crea desde una OT (menú de la OT): queda asociada a ella (ordenId). Viajan los datos de la OT que sirven
// para comprar: sus insumos como ítems (uno por insumo, cantidad 1) y, en el comentario, la OT y el equipo. El proveedor, el contacto y la
// dirección NO viajan: el cliente de la OT es quien pidió el servicio, no a quien se le compra; se elige con el buscador.
export function formularioDesdeOrden(base, orden) {
  const insumos = Array.from({ length: 12 }, (_, i) => String(orden[`insumo${i + 1}`] || "").trim()).filter(Boolean);
  const equipo = [orden.equipo, orden.marca, orden.modelo].map((v) => String(v || "").trim()).filter(Boolean).join(" ");
  const numero = String(orden.numero_orden || "");
  return {
    ...base,
    glosa: toUpper(`SOLICITUD PARA OT N° ${numero.split("-").pop() || numero}${equipo ? ` · ${equipo}` : ""}`),
    items: insumos.length ? insumos.map((nombre) => itemOC({ detalle: toUpper(nombre) })) : base.items,
    ordenId: orden.id,
    ordenNumero: numero
  };
}

// IVA de la vista previa según el tipo de compra (la compra exenta no lleva IVA).
export const ivaDeTipoCompra = (tipoCompra) => (tipoCompra === "EXENTA" ? 0 : 19);
