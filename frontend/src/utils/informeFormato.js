import { toUpper } from "./helpers";
import { hoyIso } from "./fechas";
import { terceroVacio, terceroAFormulario, terceroDesdeOrden } from "./documentoFormato";

// Formato del formulario del Informe Técnico. Lo común a los documentos (cliente, contacto, dirección y ejecutivo) está en
// documentoFormato.js; aquí queda lo propio del informe: los 9 datos de la OT (equipo, marca, modelo, serie, nivel de tinta, contador de
// páginas, N° de OT, fecha de ingreso y falla), la atención y la conclusión, que escribe el usuario. Un informe SIEMPRE se crea desde una OT.

const dia = (v) => String(v || "").substring(0, 10);

// Guía y factura: solo el informe las lleva (se escriben en la OT y viajan al informe; se pueden corregir allí).
const guiaFacturaDeOrden = (orden) => ({ guia: toUpper(orden.guia || ""), factura: toUpper(orden.factura || "") });

export const informeVacio = () => ({
  fechaEmision: hoyIso(),
  atencion: "",
  ...terceroVacio(),
  guia: "", factura: "",
  equipo: "", marca: "", modelo: "", serie: "", nivelTinta: "", contadorPaginas: "", fechaIngreso: "", falla: "",
  conclusion: "",
  ordenId: null,
  ordenNumero: ""
});

// Informe guardado (columnas del servidor) -> formulario.
export const informeAFormulario = (c, tipoCliente) => ({
  fechaEmision: dia(c.fecha_emision),
  atencion: c.atencion || "",
  ...terceroAFormulario(c, tipoCliente),
  guia: c.guia || "", factura: c.factura || "",
  equipo: c.equipo || "", marca: c.marca || "", modelo: c.modelo || "", serie: c.serie || "",
  nivelTinta: c.nivel_tinta || "", contadorPaginas: c.contador_paginas || "", fechaIngreso: dia(c.fecha_ingreso), falla: c.falla || "",
  conclusion: c.conclusion || "",
  ordenId: c.orden_id || null,
  ordenNumero: c.orden_numero || ""
});

// Formulario -> lo que espera el servidor (no tiene ítems ni montos).
export const informeAPayload = (f) => ({ ...f, clienteTipo: f.clienteTipo === "PERSONA" ? "PERSONA" : "EMPRESA" });

// OT desde la que se crea el informe -> formulario (queda asociado a ella: ordenId). Viajan el cliente (empresa o persona) con su contacto y
// dirección y los datos de la OT; la conclusión parte vacía. Sin fecha de ingreso, se usa la fecha de la OT.
export function formularioDesdeOrden(base, orden, cliente) {
  return {
    ...base,
    ...terceroDesdeOrden(orden, cliente),
    ...guiaFacturaDeOrden(orden),
    equipo: toUpper(orden.equipo || ""), marca: toUpper(orden.marca || ""), modelo: toUpper(orden.modelo || ""), serie: toUpper(orden.serie || ""),
    nivelTinta: toUpper(orden.nivel_tinta || ""), contadorPaginas: String(orden.contador_pag_out || ""),
    fechaIngreso: dia(orden.fecha_ingreso) || dia(orden.fecha),
    falla: toUpper(orden.averia || ""),
    ordenId: orden.id,
    ordenNumero: orden.numero_orden || ""
  };
}
