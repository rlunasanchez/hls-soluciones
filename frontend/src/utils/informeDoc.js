// Generador del documento "Informe Técnico" (HTML listo para imprimir/guardar como PDF). Función pura: no toca el DOM ni React.
// Es una carta que HLS entrega al cliente (para gestionar un cambio de equipo o un reclamo): mismo encabezado que la Orden de Compra,
// los 9 datos de la OT, la conclusión que escribe el usuario y la firma con el sello automático de la empresa.
import { EMPRESA, EMPRESA_RAZON_SOCIAL, EMPRESA_CIUDAD } from "./empresa";
import { ESTILOS_COMUNES } from "./pdfEstilos";
import { esc, fecha, unir } from "./pdfHelpers";
import { ESTILOS_CAJA_TITULO, ESTILOS_SELLO, documentoHtml, cabeceraEmpresa, cajaTitulo, selloSvg, marcaAgua } from "./pdfDocumento";
import { capitalizarNombre } from "./helpers";

const ESTILOS = `${ESTILOS_COMUNES}${ESTILOS_CAJA_TITULO}${ESTILOS_SELLO}
/* La carta: mismo tamaño de letra que el resto de los PDF (9 pt). Los datos que se escriben salen en mayúscula; la conclusión, como se escribió. */
.carta { position: relative; z-index: 1; margin-top: 6mm; font-size: 9pt; line-height: 1.55; color: #111827; }
.carta p { margin: 0 0 3.5mm; }
.carta .fecha { text-align: right; }
.carta .up { text-transform: uppercase; }
.logo-hls { align-self: center; }   /* el logo de HLS sube y queda centrado con los datos de la empresa (en los otros PDF va abajo) */
/* Datos del equipo y conclusión: un solo bloque centrado en la hoja (ancho de su contenido, hasta 150 mm) con el mismo borde izquierdo; el saludo va a la izquierda, como «Sr. (es)». */
.carta .bloque { width: fit-content; max-width: 150mm; margin: 0 auto; }
.carta .datos { display: grid; grid-template-columns: 38mm auto; row-gap: 1mm; margin: 0 0 5mm; }
.carta .datos .k { color: #6B7280; }
.carta .datos .v { font-weight: 600; text-transform: uppercase; overflow-wrap: anywhere; }
.carta .conclusion { margin: 0 0 6mm; white-space: pre-wrap; overflow-wrap: anywhere; }
.firma { position: relative; width: 78mm; margin: 36mm auto 0; text-align: center; break-inside: avoid; }
.firma .sello-pos { position: absolute; left: 50%; top: -34mm; margin-left: -15mm; }
.firma .linea { border-top: .5pt solid #64748B; padding-top: 1mm; font-weight: 600; }
.firma .peque { font-size: 7.5pt; color: #6B7280; }
`;

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

// «2026-12-03» -> «3 de diciembre de 2026» (recorta el texto, sin pasar por Date, para no arriesgar un corrimiento de día).
export function fechaLarga(iso) {
  const [y, m, d] = String(iso ?? "").substring(0, 10).split("-");
  return y && m && d && MESES[Number(m) - 1] ? `${Number(d)} de ${MESES[Number(m) - 1]} de ${y}` : "";
}

// Una fila «etiqueta / valor» del bloque «En revisión efectuada a:» (no se imprime si no hay valor).
const fila = (clave, valor) => (String(valor || "").trim() ? `<div class="k">${esc(clave)}</div><div class="v">${esc(valor)}</div>` : "");

// inf: el informe completo del servidor (GET /api/informes/:id).
export function generarHtmlInforme(inf) {
  const equipo = unir([inf.equipo, inf.marca, inf.modelo], " ");
  const numeroOT = String(inf.orden_numero || "").split("-").pop();
  const cuerpo = `${marcaAgua()}${cabeceraEmpresa(cajaTitulo("INFORME TÉCNICO", inf.folio))}

  <div class="carta">
    <p class="fecha">${esc(EMPRESA_CIUDAD.charAt(0) + EMPRESA_CIUDAD.slice(1).toLowerCase())}, ${esc(fechaLarga(inf.fecha_emision))}</p>
    <p><b>Sr. (es):</b> <b class="up">${esc(inf.cliente)}</b></p>
    ${String(inf.atencion || "").trim() ? `<p><b>Atención:</b> <span class="up">${esc(inf.atencion)}</span></p>` : ""}
    <p>De nuestra consideración: en conformidad a lo solicitado informo a UD.:</p>
    <p>En revisión efectuada a:</p>
    <div class="bloque">
    <div class="datos">
      ${fila("Equipo", equipo)}
      ${fila("Serie", inf.serie)}
      ${fila("Orden asociada", numeroOT)}
      ${fila("Contador de páginas", inf.contador_paginas)}
      ${fila("Nivel de tinta", inf.nivel_tinta)}
      ${fila("Ingreso", fecha(inf.fecha_ingreso))}
      ${fila("Guía", inf.guia)}
      ${fila("Factura", inf.factura)}
      ${fila("Falla reportada", inf.falla)}
    </div>
    ${String(inf.conclusion || "").trim() ? `<div class="conclusion">${esc(inf.conclusion)}</div>` : ""}
    </div>
    <p>Saludos cordiales,</p>
    <div class="firma">
      <div class="sello-pos">${selloSvg(fecha(inf.fecha_emision))}</div>
      <div class="linea">${esc(capitalizarNombre(inf.ejecutivo || ""))}</div>
      <div class="peque">${esc(EMPRESA_RAZON_SOCIAL)}</div>
      <div class="peque">${esc(unir([inf.ejecutivo_email || EMPRESA.email, inf.ejecutivo_fono || EMPRESA.fono], " · "))}</div>
    </div>
  </div>`;

  return documentoHtml({ titulo: tituloDocumentoInforme(inf), estilos: ESTILOS, cuerpo });
}

export function tituloDocumentoInforme(inf) {
  const cliente = String(inf.cliente || "").trim();
  return `INFORME TÉCNICO ${inf.folio ?? "SIN-FOLIO"}${cliente ? " - " + cliente : ""}`;
}
