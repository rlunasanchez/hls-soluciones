import { EMPRESA } from "./empresa";
import { parseToken } from "./helpers";

// Formato del formulario común a los documentos comerciales (Cotización y Orden de Compra). El formulario usa los mismos nombres que
// la OT para el cliente (o proveedor), el contacto y la dirección (cliente, rut, email, fonoPrincipal, contacto, direccion…), así se
// reutilizan los componentes de la OT; el servidor guarda las mismas columnas (backend/utils/documentoComercial.js).

// conDescripcion: el check "Descripción" del ítem (muestra el cuadro de texto de la descripción larga; no se guarda, se deduce de si hay texto).
// `extra` agrega campos propios del documento (la OC suma su unidad).
export const itemVacio = (extra = {}) => ({ sku: "", detalle: "", descripcion: "", conDescripcion: false, cantidad: 1, neto: "", descuento: "", ...extra });

// Ítems que llegan del servidor (filas de la tabla de ítems) -> los de los campos del formulario. Siempre hay al menos uno.
// Las cantidades y los descuentos llegan como DECIMAL (texto): se pasan a número. `vacio` es el ítem vacío del documento.
export const itemsDelServidor = (items, vacio = itemVacio) => {
  const lista = (Array.isArray(items) ? items : []).map((i) => ({
    sku: i.sku || "",
    detalle: i.detalle || "",
    descripcion: i.descripcion || "",
    conDescripcion: !!String(i.descripcion || "").trim(),
    cantidad: Number(i.cantidad) || 0,
    ...(i.unidad !== undefined ? { unidad: i.unidad || "" } : {}),
    neto: i.neto ?? "",
    descuento: Number(i.descuento) ? String(Number(i.descuento)) : ""
  }));
  return lista.length ? lista : [vacio()];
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

// Formulario -> lo que espera el servidor. El formulario ya usa los nombres de la OT, así que viaja tal cual; el servidor enlaza el
// contacto y la dirección con el mantenedor y calcula los montos. Solo se mandan los ítems con algo escrito.
export function formularioAPayload(f) {
  return {
    ...f,
    clienteTipo: f.clienteTipo === "PERSONA" ? "PERSONA" : "EMPRESA",
    items: f.items.filter((i) => String(i.sku || "").trim() || String(i.detalle || "").trim() || Number(i.neto) > 0)
  };
}
