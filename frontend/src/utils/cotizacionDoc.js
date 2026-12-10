// Generador del documento "Cotización" (HTML listo para imprimir/guardar como PDF).
// Función pura: no toca el DOM ni React. La impresión la dispara utils/imprimir.js.
// Mismo estilo que la Orden de Servicio (ordenServicioDoc.js): comparten pdfEstilos.js y pdfHelpers.js.
import { EMPRESA, EMPRESA_RUT, DATOS_BANCARIOS, CONDICIONES_COTIZACION } from "./empresa";
import { ESTILOS_COMUNES } from "./pdfEstilos";
import { esc, fecha, campo, h2, unir } from "./pdfHelpers";
import { ESTILOS_ITEMS, ESTILOS_CAJA_TITULO, documentoHtml, cabeceraEmpresa, cajaTitulo, filaTexto, tablaItems, bloqueTotales } from "./pdfDocumento";
import { PDF_COLOR } from "./pdfColores";

// Lo propio de la cotización, encima de los estilos comunes: las fechas de emisión y validez,
// tabla de ítems, condiciones, totales y datos bancarios.
const ESTILOS = `${ESTILOS_COMUNES}${ESTILOS_ITEMS}${ESTILOS_CAJA_TITULO}
/* El encabezado lleva a la derecha el recuadro con «COTIZACIÓN», su folio y los datos de HLS (el mismo de la Orden de Compra, v2.279); debajo van solo las fechas. */
.titulo-barra { justify-content: flex-end; }
.folios { display: flex; gap: 4mm; }

.legales { flex: 1 1 auto; font-size: 6.5pt; color: ${PDF_COLOR.gris}; }
.legales p { margin: 0; }
.cond-pie { margin-top: 4mm; grid-template-columns: 1fr 1fr 1fr; }

.bancarios { font-size: 9pt; color: ${PDF_COLOR.grisMuyOscuro}; }
.bancarios b { color: ${PDF_COLOR.tinta}; }
`;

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
    <div class="grid grid-3">
      ${campo("Contacto", cot.contacto)}
      ${campo("Cargo Contacto", cot.cargo_contacto)}
      ${campo("Email Contacto", cot.email_contacto)}
      ${campo("Fono Contacto", cot.fono_contacto, true)}${camposDireccion}
    </div>
  </section>`;

  return `
  <section class="sec">
    ${h2("Datos de Cliente")}
    <div class="grid grid-3">
      ${campo("Cliente", cot.cliente)}
      ${campo("RUT", cot.rut, true)}${esPersona ? camposDireccion : ""}
      ${campo("Teléfono", cot.fono_principal, true)}
      ${campo("Email Cliente", cot.email)}
    </div>
  </section>${seccionContacto}`;
}

// cot: la cotización completa del servidor (GET /api/cotizaciones/:id): sus columnas, los montos guardados
// (neto, iva, total) y `items`, la lista de filas de cotizacion_items.
export function generarHtmlCotizacion(cot) {
  const items = Array.isArray(cot.items) ? cot.items : [];

  const cuerpo = `${cabeceraEmpresa(cajaTitulo("COTIZACIÓN", cot.folio))}

  <div class="titulo-barra">
    <div class="folios">
      <div class="folio">
        <span class="l">Emisión</span>
        <span class="v">${esc(fecha(cot.fecha_emision))}</span>
      </div>
      ${fecha(cot.fecha_valido_hasta) ? `<div class="folio">
        <span class="l">Válido hasta</span>
        <span class="v">${esc(fecha(cot.fecha_valido_hasta))}</span>
      </div>` : ""}
    </div>
  </div>
  ${seccionesCliente(cot)}

  <section class="sec">
    ${h2("Ejecutivo")}
    <div class="grid grid-3">
      ${campo("Ejecutivo", cot.ejecutivo)}
      ${campo("Fono Ejecutivo", cot.ejecutivo_fono, true)}
      ${campo("Email Ejecutivo", cot.ejecutivo_email)}
    </div>
    ${filaTexto("Glosa", cot.glosa)}
  </section>

  <section class="sec">
    ${h2("Detalle")}
    ${tablaItems(items)}
    <div class="pie-tabla">
      <div class="legales">
        ${CONDICIONES_COTIZACION.map((t) => `<p>${esc(t)}</p>`).join("")}
        <div class="grid cond-pie">
          ${campo("Condición", cot.condicion)}
          ${campo("Guía", cot.guia, true)}
          ${campo("Factura", cot.factura, true)}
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
