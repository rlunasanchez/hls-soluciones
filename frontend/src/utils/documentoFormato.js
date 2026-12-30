import { EMPRESA } from "./empresa";
import { parseToken, toUpper } from "./helpers";
import { diasEntre, sumarDias } from "./fechas";

// Formato del formulario común a los documentos comerciales (Cotización y Orden de Compra). El formulario usa los mismos nombres que
// la OT para el cliente (o proveedor), el contacto y la dirección (cliente, rut, email, fonoPrincipal, contacto, direccion…), así se
// reutilizan los componentes de la OT; el servidor guarda las mismas columnas (backend/utils/documentoComercial.js).

// conDescripcion: el check "Descripción" del ítem (muestra el cuadro de texto de la descripción larga; no se guarda, se deduce de si hay texto).
export const itemVacio = () => ({ sku: "", detalle: "", descripcion: "", conDescripcion: false, cantidad: 1, neto: "", descuento: "" });

// Ítems que llegan del servidor (filas de la tabla de ítems) -> los de los campos del formulario. Siempre hay al menos uno.
// Las cantidades y los descuentos llegan como DECIMAL (texto): se pasan a número.
export const itemsDelServidor = (items) => {
  const lista = (Array.isArray(items) ? items : []).map((i) => ({
    sku: i.sku || "",
    detalle: i.detalle || "",
    descripcion: i.descripcion || "",
    conDescripcion: !!String(i.descripcion || "").trim(),
    cantidad: Number(i.cantidad) || 0,
    neto: i.neto ?? "",
    descuento: Number(i.descuento) ? String(Number(i.descuento)) : ""
  }));
  return lista.length ? lista : [itemVacio()];
};

// Cliente (o proveedor), contacto y dirección vacíos, y el ejecutivo (el usuario que tiene la sesión).
export const terceroVacio = () => ({
  clienteId: null,
  clienteTipo: "EMPRESA",
  cliente: "",
  rut: "",
  email: "",
  fonoPrincipal: "",
  contacto: "",
  emailContacto: "",
  fonoContacto: "",
  cargoContacto: "",
  contactoId: null,
  direccion: "",
  ciudad: "",
  comuna: "",
  direccionId: null,
  ejecutivo: parseToken().nombre || parseToken().usuario || "",
  ejecutivoFono: EMPRESA.fono,
  ejecutivoEmail: parseToken().email || ""
});

// Columnas del cliente, contacto, dirección y ejecutivo del servidor -> formulario. El tipo (Empresa/Persona) guardado en el documento
// manda; si es de antes de guardarlo, el del cliente vinculado (`tipoCliente`). La dirección es la elegida en el mantenedor de
// Direcciones (con direccion_id); la dirección propia de la ficha del cliente no se usa.
export const terceroAFormulario = (c, tipoCliente) => ({
  clienteId: c.cliente_id || null,
  clienteTipo: (c.cliente_tipo === "PERSONA" || (!c.cliente_tipo && tipoCliente === "PERSONA")) ? "PERSONA" : "EMPRESA",
  cliente: c.cliente || "",
  rut: c.rut || "",
  email: c.email || "",
  fonoPrincipal: c.fono_principal || "",
  contacto: c.contacto || "",
  emailContacto: c.email_contacto || "",
  fonoContacto: c.fono_contacto || "",
  cargoContacto: c.cargo_contacto || "",
  contactoId: c.contacto_id || null,
  direccion: c.direccion || "",
  ciudad: c.ciudad || "",
  comuna: c.comuna || "",
  direccionId: c.direccion_id || null,
  ejecutivo: c.ejecutivo || "",
  ejecutivoFono: c.ejecutivo_fono || "",
  ejecutivoEmail: c.ejecutivo_email || ""
});

// Cliente, contacto y dirección de una OT -> campos del formulario (la cotización los lleva como cliente y la orden de compra como
// proveedor). `cliente` es el cliente del mantenedor (si existe) y completa RUT, email y fono cuando la OT no los trae.
export const terceroDesdeOrden = (orden, cliente) => ({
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
  direccionId: orden.direccion_id || null
});

// «Duplicar» (Cotización y Orden de Compra sueltas): lo que se reinicia en la copia de un documento guardado. `form` es el original ya en formato de
// formulario y `base` el formulario de un documento nuevo (con el ejecutivo de quien duplica). Se reinician la emisión (hoy), el «válido hasta» (los
// mismos días de validez que tenía; vacío si no tenía), el ejecutivo y la OT (queda suelto); todo lo demás se copia. El folio lo asigna el servidor al guardar.
export function copiaDeDocumento(form, base) {
  const validez = form.fechaEmision && form.fechaValidoHasta ? diasEntre(form.fechaEmision, form.fechaValidoHasta) : null;
  return {
    ...form,
    fechaEmision: base.fechaEmision,
    fechaValidoHasta: validez !== null && validez >= 0 ? sumarDias(base.fechaEmision, validez) : "",
    ejecutivo: base.ejecutivo,
    ejecutivoFono: base.ejecutivoFono,
    ejecutivoEmail: base.ejecutivoEmail,
    ordenId: null,
    ordenNumero: ""
  };
}

// Aviso al abrir la copia: «Cotización duplicada. Su folio será el N° 3806 (se asigna al guardar). Modifique lo que necesite y guarde.»
export const avisoDuplicado = (nombre) => (folio) =>
  `${nombre} duplicada.${folio ? ` Su folio será el N° ${folio} (se asigna al guardar).` : " Se le asignará un folio nuevo al guardar."} Modifique lo que necesite y guarde.`;

// Formulario -> lo que espera el servidor. El formulario ya usa los nombres de la OT, así que viaja tal cual; el servidor enlaza el
// contacto y la dirección con el mantenedor y calcula los montos. Solo se mandan los ítems con algo escrito.
export function formularioAPayload(f) {
  return {
    ...f,
    clienteTipo: f.clienteTipo === "PERSONA" ? "PERSONA" : "EMPRESA",
    items: f.items.filter((i) => String(i.sku || "").trim() || String(i.detalle || "").trim() || Number(i.neto) > 0)
  };
}
