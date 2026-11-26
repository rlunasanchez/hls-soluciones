import { toUpper } from "./helpers";
import { itemVacio, itemsDelServidor, terceroVacio, terceroAFormulario, formularioAPayload } from "./documentoFormato";

// Formato del formulario de la cotización. Lo común a los documentos comerciales (ítems, cliente, contacto, dirección, ejecutivo y el
// payload) está en documentoFormato.js; aquí queda lo propio de la cotización: sus fechas, condición, glosa y la OT asociada.
export { itemVacio, itemsDelServidor, formularioAPayload };

export const cotizacionVacia = () => ({
  fechaEmision: new Date().toISOString().split("T")[0],
  fechaValidoHasta: "",
  condicion: "Contado - CLP",
  glosa: "",
  ...terceroVacio(),
  items: [itemVacio()],
  ordenId: null,
  ordenNumero: ""
});

// Cotización guardada (columnas del servidor) -> formulario.
export function cotizacionAFormulario(c, tipoCliente) {
  return {
    fechaEmision: (c.fecha_emision || "").substring(0, 10),
    fechaValidoHasta: (c.fecha_valido_hasta || "").substring(0, 10),
    condicion: c.condicion || "",
    glosa: c.glosa || "",
    ...terceroAFormulario(c, tipoCliente),
    items: itemsDelServidor(c.items),
    ordenId: c.orden_id || null,
    ordenNumero: c.orden_numero || ""
  };
}

// OT desde la que se crea la cotización -> formulario (queda asociada: ordenId).
export function formularioDesdeOrden(base, orden, cliente) {
  return {
    ...base,
    clienteId: orden.cliente_id || cliente?.id || null,
    clienteTipo: orden.cliente_tipo === "PERSONA" ? "PERSONA" : "EMPRESA",
    cliente: toUpper(orden.cliente || ""),
    rut: orden.rut || cliente?.rut || "",
    email: orden.email || cliente?.email || "",
    fonoPrincipal: orden.fono_principal || cliente?.telefono || "",
    contacto: toUpper(orden.contacto || ""),
    emailContacto: orden.email_contacto || "",
    fonoContacto: orden.fono_contacto || "",
    cargoContacto: toUpper(orden.cargo_contacto || ""),
    contactoId: orden.contacto_id || null,
    direccion: toUpper(orden.direccion || ""),
    ciudad: toUpper(orden.ciudad || ""),
    comuna: toUpper(orden.comuna || ""),
    direccionId: orden.direccion_id || null,
    ordenId: orden.id,
    ordenNumero: orden.numero_orden || ""
  };
}

// Cliente desde el que se crea la cotización (menú de Clientes): solo sus datos propios y, si es
// una persona, su dirección. Sin OT asociada.
export function formularioDesdeCliente(base, cliente) {
  const persona = cliente.tipo === "PERSONA";
  return {
    ...base,
    clienteId: cliente.id || null,
    clienteTipo: persona ? "PERSONA" : "EMPRESA",
    cliente: toUpper(cliente.razon_social || ""),
    rut: cliente.rut || "",
    email: cliente.email || "",
    fonoPrincipal: cliente.telefono || "",
    ...(persona ? {
      direccion: toUpper(cliente.ot_direccion || ""),
      ciudad: toUpper(cliente.ot_ciudad || ""),
      comuna: toUpper(cliente.ot_comuna || "")
    } : {})
  };
}
