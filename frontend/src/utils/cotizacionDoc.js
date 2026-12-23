// Generador del documento "Cotización" (HTML listo para imprimir/guardar como PDF).
// Función pura: no toca el DOM ni React. La impresión la dispara utils/imprimir.js.
// Mismo estilo que la Orden de Trabajo (ordenTrabajoDoc.js): comparten pdfEstilos.js y pdfHelpers.js.
import { EMPRESA, EMPRESA_RUT, DATOS_BANCARIOS, CONDICIONES_COTIZACION } from "./empresa";
import { ESTILOS_COMUNES } from "./pdfEstilos";
import { esc, fecha, campo, h2, unir } from "./pdfHelpers";
import { ESTILOS_ITEMS, ESTILOS_CAJA_TITULO, ESTILOS_DOS_COLUMNAS, documentoHtml, cabeceraEmpresa, cajaTitulo, filaTexto, tablaItems, bloqueTotales } from "./pdfDocumento";
import { PDF_COLOR } from "./pdfColores";

// Lo propio de la cotización, encima de los estilos comunes: las fechas de emisión y validez,
// tabla de ítems, condiciones, totales y datos bancarios.
const ESTILOS = `${ESTILOS_COMUNES}${ESTILOS_ITEMS}${ESTILOS_CAJA_TITULO}${ESTILOS_DOS_COLUMNAS}
/* El encabezado lleva a la derecha el recuadro con «COTIZACIÓN», su folio y los datos de HLS (el mismo de la Orden de Compra, v2.279); las fechas de emisión y de validez van junto a la Condición, al pie del detalle (v2.291). */

.legales { flex: 1 1 auto; font-size: 6.5pt; color: ${PDF_COLOR.gris}; }
.legales p { margin: 0; }
.cond-pie { margin-top: 4mm; grid-template-columns: 1fr 1fr 1fr; }

.bancarios { font-size: 9pt; color: ${PDF_COLOR.grisMuyOscuro}; }
.bancarios b { color: ${PDF_COLOR.tinta}; }
`;

// Encabezado en dos columnas, como la Orden de Compra: a la izquierda el ejecutivo de HLS y a la derecha el cliente con su contacto y,
// si la cotización está asociada a una OT, el equipo de esa OT (solo lectura: GET /api/cotizaciones/:id lo trae de la OT como ot_equipo,
// ot_marca, ot_modelo y ot_serie, y no se copia a la cotización, así siempre sale actualizado). Una persona no tiene contacto.
function columnasEjecutivoCliente(cot) {
  const esPersona = cot.cliente_tipo === "PERSONA";
  const marcaModelo = unir([cot.ot_marca, cot.ot_modelo], " ");
  const numero = String(cot.orden_numero || "").split("-").pop();
  const hayEquipo = !!cot.orden_id && [cot.ot_equipo, marcaModelo, cot.ot_serie].some((v) => String(v || "").trim());
  return `
  <div class="dos">
    <section class="sec">
      ${h2("Ejecutivo")}
      <div class="grid grid-1">
        ${campo("Nombre", cot.ejecutivo)}
        ${campo("Dirección", EMPRESA.direccion)}
        ${campo("Fono", cot.ejecutivo_fono, true)}
        ${campo("Email", cot.ejecutivo_email)}
      </div>
    </section>
    <section class="sec">
      ${h2("Cliente")}
      <div class="grid grid-1">
        <div class="grid" style="grid-template-columns: 1fr 30mm; column-gap: 4mm">
          ${campo("Razón social", cot.cliente)}
          ${campo("RUT", cot.rut, true)}
        </div>
        ${esPersona ? "" : campo("Contacto", unir([cot.contacto, cot.cargo_contacto], " · "))}
        ${campo("Dirección", unir([cot.direccion, unir([cot.ciudad, cot.comuna], " - ")], ", "))}
        <div class="grid" style="grid-template-columns: 1fr 1.7fr; column-gap: 4mm">
          ${campo("Fono", cot.fono_contacto || cot.fono_principal, true)}
          ${campo("Email", cot.email_contacto || cot.email)}
        </div>${hayEquipo ? `
        <div class="grid" style="grid-template-columns: 1fr 1fr; column-gap: 4mm">
          ${campo("Equipo", cot.ot_equipo)}
          ${numero ? campo("OT relacionada", `N° ${numero}`, true) : "<div></div>"}
          ${campo("Marca / Modelo", marcaModelo)}
          ${campo("Serie", cot.ot_serie, true)}
        </div>` : ""}
      </div>
    </section>
  </div>`;
}

// cot: la cotización completa del servidor (GET /api/cotizaciones/:id): sus columnas, los montos guardados
// (neto, iva, total) y `items`, la lista de filas de cotizacion_items.
export function generarHtmlCotizacion(cot) {
  const items = Array.isArray(cot.items) ? cot.items : [];

  const cuerpo = `${cabeceraEmpresa(cajaTitulo("COTIZACIÓN", cot.folio))}

  ${columnasEjecutivoCliente(cot)}
  ${String(cot.glosa || "").trim() ? `<section class="sec">${filaTexto("Glosa", cot.glosa)}</section>` : ""}

  <section class="sec">
    ${h2("Detalle")}
    ${tablaItems(items)}
    <div class="pie-tabla">
      <div class="legales">
        ${CONDICIONES_COTIZACION.map((t) => `<p>${esc(t)}</p>`).join("")}
        <div class="grid cond-pie">
          ${campo("Condición", cot.condicion)}
          ${campo("Emisión", fecha(cot.fecha_emision), true)}
          ${campo("Válido hasta", fecha(cot.fecha_valido_hasta), true)}
        </div>
      </div>
      ${bloqueTotales(cot)}
    </div>
  </section>

  <section class="sec bancarios">
    ${h2("Datos Bancarios")}
    ${esc(DATOS_BANCARIOS.tipoCuenta)} del ${esc(DATOS_BANCARIOS.banco)}, N° ${esc(DATOS_BANCARIOS.numero)}
    a nombre de ${esc(DATOS_BANCARIOS.titular)}<br>Email: ${esc(EMPRESA.email)}; RUT ${esc(EMPRESA_RUT)}
  </section>`;

  return documentoHtml({ titulo: tituloDocumentoCotizacion(cot), estilos: ESTILOS, cuerpo });
}

export function tituloDocumentoCotizacion(cot) {
  const cliente = String(cot.cliente || "").trim();
  return `COTIZACIÓN ${cot.folio ?? "SIN-FOLIO"}${cliente ? " - " + cliente : ""}`;
}
