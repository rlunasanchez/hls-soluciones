// Generador del documento "Cotización" (HTML listo para imprimir/guardar como PDF).
// Función pura: no toca el DOM ni React. La impresión la dispara utils/imprimir.js.
// Mismo estilo que la Orden de Trabajo (ordenTrabajoDoc.js): comparten pdfEstilos.js y pdfHelpers.js.
import { EMPRESA, EMPRESA_RUT, DATOS_BANCARIOS, CONDICIONES_COTIZACION } from "./empresa";
import { ESTILOS_COMUNES } from "./pdfEstilos";
import { esc, fecha, campo, h2, unir } from "./pdfHelpers";
import { ESTILOS_ITEMS, ESTILOS_CAJA_TITULO, ESTILOS_DOS_COLUMNAS, ESTILOS_TARJETAS_CON_AIRE, documentoHtml, cabeceraEmpresa, cajaTitulo, filaTexto, tablaItems, bloqueTotales } from "./pdfDocumento";
import { PDF_COLOR } from "./pdfColores";

// Lo propio de la cotización, encima de los estilos comunes: las fechas de emisión y validez,
// tabla de ítems, condiciones, totales y datos bancarios.
const ESTILOS = `${ESTILOS_COMUNES}${ESTILOS_ITEMS}${ESTILOS_CAJA_TITULO}${ESTILOS_DOS_COLUMNAS}${ESTILOS_TARJETAS_CON_AIRE}
/* «Cant.» y su valor centrados (solo en la cotización; la tabla común los alinea a la derecha) */
table.items thead th:nth-child(3), table.items td:nth-child(3) { text-align: center; }
/* El encabezado lleva a la derecha el recuadro con «COTIZACIÓN», su folio y los datos de HLS (el mismo de la Orden de Compra, v2.279); las fechas de emisión y de validez van junto a la Condición, al pie del detalle (v2.291). */



.legales { flex: 1 1 auto; font-size: 6.5pt; color: ${PDF_COLOR.gris}; }
.legales p { margin: 0; }
.cond-pie { margin-top: 4mm; grid-template-columns: 1fr 1fr 1fr; }

.bancarios { font-size: 9pt; color: ${PDF_COLOR.grisMuyOscuro}; }
.bancarios b { color: ${PDF_COLOR.tinta}; }
`;

const DOS_CAMPOS = "grid-template-columns: 1fr 1fr; column-gap: 4mm";

// Una sola tarjeta con los datos del cliente y de su contacto (columna derecha del encabezado). Una empresa lleva su contacto; una persona
// no tiene contacto y solo lleva su dirección. La dirección es la elegida en el mantenedor de Direcciones (como en la OT); la dirección propia
// de la ficha del cliente no se guarda ni se toma.
function seccionCliente(cot) {
  const esPersona = cot.cliente_tipo === "PERSONA";
  // Empresa: sin el teléfono de la empresa (se llama al contacto); la dirección y «Ciudad - Comuna» van lado a lado, en una sola línea.
  const campos = esPersona ? `
      ${campo("Teléfono", cot.fono_principal, true)}
      ${campo("Email Cliente", cot.email)}
      ${campo("Dirección", cot.direccion)}
      ${campo("Ciudad - Comuna", unir([cot.ciudad, cot.comuna], " - "))}` : `
      <div style="grid-column: 1 / -1">${campo("Contacto", cot.contacto)}</div>
      ${campo("Fono Contacto", cot.fono_contacto, true)}
      ${campo("Email Cliente", cot.email)}
      ${campo("Cargo Contacto", cot.cargo_contacto)}
      ${campo("Email Contacto", cot.email_contacto)}
      ${campo("Dirección", cot.direccion)}
      ${campo("Ciudad - Comuna", unir([cot.ciudad, cot.comuna], " - "))}`;
  return `
  <section class="sec">
    ${h2("Cliente")}
    <div class="grid" style="${DOS_CAMPOS}">
      <div class="grid" style="grid-column: 1 / -1; grid-template-columns: 1fr 30mm; column-gap: 4mm">
        ${campo("Cliente", cot.cliente)}
        ${campo("RUT", cot.rut, true)}
      </div>${campos}
    </div>
  </section>`;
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
    ${h2("Datos de Equipo", numero ? `OT N° <b style="font-size: 12pt">${esc(numero)}</b>` : "")}
    <div class="grid grid-3">
      ${campo("Equipo", cot.ot_equipo)}
      ${campo("Marca / Modelo", marcaModelo)}
      ${campo("Serie", cot.ot_serie, true)}
    </div>
  </section>`;
}

// Encabezado en dos columnas, como la Orden de Compra: a la izquierda el ejecutivo y la empresa (HLS, con la glosa) y a la derecha, uno bajo
// otro, los datos del cliente y el contacto (en una sola tarjeta); después, a todo el ancho, el equipo de la OT (solo si la cotización está asociada a una).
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
      ${String(cot.glosa || "").trim() ? filaTexto("Glosa", cot.glosa) : ""}
    </section>${seccionCliente(cot)}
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
