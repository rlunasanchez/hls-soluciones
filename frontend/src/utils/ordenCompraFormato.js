import { toUpper } from "./helpers";
import { hoyIso } from "./fechas";
import { itemVacio, itemsDelServidor, terceroVacio, terceroAFormulario, formularioAPayload } from "./documentoFormato";
import { MAX_INSUMOS } from "./constantes";

// Formato del formulario de la Orden de Compra. Lo común a los documentos comerciales (cliente = proveedor, contacto, dirección,
// ejecutivo, ítems y payload) está en documentoFormato.js; aquí queda lo propio de la OC: estado, centro de costo, tipo de compra
// El proveedor es siempre una empresa; los datos de quien compra (HLS) son fijos (utils/empresa.js).
export { formularioAPayload };

export const ESTADOS_OC = ["PENDIENTE", "APROBADA", "RECIBIDA", "ANULADA"];
export const TIPOS_COMPRA = ["AFECTA", "EXENTA"];
export const CONDICIONES_OC = [
  "Sin condición", "Transferencia previa", "Contado - CLP", "Crédito 30 días", "Crédito 60 días",
  "Transferencia Bancaria", "Contra entrega"
];

export const ordenCompraVacia = () => ({
  fechaEmision: hoyIso(),
  fechaValidoHasta: "",
  condicion: "Sin condición",
  estado: "PENDIENTE",
  centroCosto: "NO ASIGNADO",
  tipoCompra: "AFECTA",
  glosa: "",
  ...terceroVacio(),
  clienteTipo: "EMPRESA",
  items: [itemVacio()],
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
  items: itemsDelServidor(c.items),
  ordenId: c.orden_id || null,
  ordenNumero: c.orden_numero || ""
});

// Orden de compra que se crea desde una OT (menú de la OT): queda asociada a ella (ordenId). Viajan sus insumos como ítems (uno por insumo,
// cantidad 1) y, en el comentario, la OT y el equipo. El proveedor NO viaja (v2.317): el cliente de la OT es a quien se le da el servicio,
// no el proveedor; se elige con el buscador de proveedor.
export function formularioDesdeOrden(base, orden) {
  const insumos = Array.from({ length: MAX_INSUMOS }, (_, i) => String(orden[`insumo${i + 1}`] || "").trim()).filter(Boolean);
  const equipo = [orden.equipo, orden.marca, orden.modelo].map((v) => String(v || "").trim()).filter(Boolean).join(" ");
  const numero = String(orden.numero_orden || "");
  return {
    ...base,
    glosa: toUpper(`SOLICITUD PARA OT N° ${numero.split("-").pop() || numero}${equipo ? ` · ${equipo}` : ""}`),
    items: insumos.length ? insumos.map((nombre) => ({ ...itemVacio(), detalle: toUpper(nombre) })) : base.items,
    ordenId: orden.id,
    ordenNumero: numero
  };
}

// IVA de la vista previa según el tipo de compra (la compra exenta no lleva IVA).
export const ivaDeTipoCompra = (tipoCompra) => (tipoCompra === "EXENTA" ? 0 : 19);
