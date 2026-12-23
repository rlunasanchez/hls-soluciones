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

const DOS_CAMPOS = "grid-template-columns: 1fr 1fr; column-gap: 4mm";

// Secciones de cliente y contacto como en la OT: una empresa lleva su contacto y la dirección en la sección
// Contacto; una persona no tiene contacto y su dirección va en Datos de Cliente.
function seccionesCliente(cot) {
  const esPersona = cot.cliente_tipo === "PERSONA";
  // La dirección es la elegida en el mantenedor de Direcciones (como en la OT); la dirección propia de la
  // ficha del cliente no se guarda ni se toma.
  const { direccion, ciudad, comuna } = cot;
  const camposDireccion = `
      ${campo("Dirección", direccion)}
      ${campo("Ciudad - Comuna", unir([ciudad, comuna], " - "))}`;

  const hayContacto = [cot.contacto, cot.cargo_contacto, cot.email_contacto, cot.fono_contacto, direccion].some((v) => String(v || "").trim());
  const seccionContacto = (esPersona || !hayContacto) ? "" : `
  <section class="sec">
    ${h2("Contacto")}
    <div class="grid" style="${DOS_CAMPOS}">
      ${campo("Contacto", cot.contacto)}
      ${campo("Cargo Contacto", cot.cargo_contacto)}
      ${campo("Email Contacto", cot.email_contacto)}
      ${campo("Fono Contacto", cot.fono_contacto, true)}${camposDireccion}
    </div>
  </section>`;

  return `
  <section class="sec">
    ${h2("Datos de Cliente")}
    <div class="grid" style="${DOS_CAMPOS}">
      ${campo("Cliente", cot.cliente)}
      ${campo("RUT", cot.rut, true)}${esPersona ? camposDireccion : ""}
      ${campo("Teléfono", cot.fono_principal, true)}
      ${campo("Email Cliente", cot.email)}
    </div>
  </section>${seccionContacto}`;
}

// Equipo de la OT asociada, solo lectura (sección a todo el ancho, bajo las dos columnas): GET /api/cotizaciones/:id lo trae de la OT (ot_equipo, ot_marca, ot_modelo, ot_serie) y no se copia
// a la cotización, así siempre sale actualizado. Sin OT asociada o sin datos, no sale (el PDF queda como siempre).
function seccionEquipoOT(cot) {
  if (!cot.orden_id) return "";
  const marcaModelo = unir([cot.ot_marca, cot.ot_modelo], " ");
  if (![cot.ot_equipo, marcaModelo, cot.ot_serie].some((v) => String(v || "").trim())) return "";
  const numero = String(cot.orden_numero || "").split("-").pop();
  return `
  <section class="sec">
    ${h2("Datos de Equipo", numero ? `OT N° <b>${esc(numero)}</b>` : "")}
    <div class="grid grid-3">
      ${campo("Equipo", cot.ot_equipo)}
      ${campo("Marca / Modelo", marcaModelo)}
      ${campo("Serie", cot.ot_serie, true)}
    </div>
  </section>`;
}

// Encabezado en dos columnas, como la Orden de Compra: a la izquierda el ejecutivo y la empresa (HLS, con la glosa) y a la derecha, uno bajo
// otro, los datos del cliente y el contacto; después, a todo el ancho, el equipo de la OT (solo si la cotización está asociada a una).
function columnasEjecutivoCliente(cot) {
  return `
  <div class="dos">
    <section class="sec">
      ${h2("Ejecutivo")}
      <div class="grid grid-1">
        ${campo("Ejecutivo", cot.ejecutivo)}
        ${campo("Dirección", EMPRESA.direccion)}
        ${campo("Fono Ejecutivo", cot.ejecutivo_fono, true)}
        ${campo("Email Ejecutivo", cot.ejecutivo_email)}
      </div>
      ${filaTexto("Glosa", cot.glosa)}
    </section>
    <div>${seccionesCliente(cot)}
    </div>
  </div>${seccionEquipoOT(cot)}`;
}

// cot: la cotización completa del servidor (GET /api/cotizaciones/:id): sus columnas, los montos guardados
// (neto, iva, total) y `items`, la lista de filas de cotizacion_items.
export function generarHtmlCotizacion(cot) {
  const items = Array.isArray(cot.items) ? cot.items : [];

  const cuerpo = `${cabeceraEmpresa(cajaTitulo("COTIZACIÓN", cot.folio))}

  ${columnasEjecutivoCliente(cot)}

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
