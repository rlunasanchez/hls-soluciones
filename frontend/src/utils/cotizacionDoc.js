// Generador del documento "Cotización" (HTML listo para imprimir/guardar como PDF).
// Función pura: no toca el DOM ni React. La impresión la dispara utils/imprimir.js.
// Mismo estilo que la Orden de Servicio (ordenServicioDoc.js): comparten pdfEstilos.js y pdfHelpers.js.
import { EMPRESA, EMPRESA_RUT, DATOS_BANCARIOS, CONDICIONES_COTIZACION } from "./empresa";
import { ESTILOS_COMUNES } from "./pdfEstilos";
import { esc, fecha, campo, h2, unir } from "./pdfHelpers";
import { ESTILOS_ITEMS, cabeceraEmpresa, tablaItems, bloqueTotales } from "./pdfDocumento";

// Lo propio de la cotización, encima de los estilos comunes: las fechas de emisión y validez,
// tabla de ítems, condiciones, totales y datos bancarios.
const ESTILOS = `${ESTILOS_COMUNES}${ESTILOS_ITEMS}
/* Encabezado simétrico: sin el cuadro de la derecha (v2.226), la columna derecha queda vacía y se reserva del mismo ancho que la del logo para que el nombre de HLS quede centrado en la tarjeta (la Orden de Servicio tiene el logo Brother a la derecha). */
.enc { grid-template-columns: 28mm 1fr 28mm; }
.folios { display: flex; gap: 4mm; }

.legales { flex: 1 1 auto; font-size: 6.5pt; color: #6B7280; }
.legales p { margin: 0; }
.cond-pie { margin-top: 4mm; grid-template-columns: 1fr 1fr 1fr; }

.bancarios { font-size: 9pt; color: #374151; }
.bancarios b { color: #111827; }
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

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>${esc(tituloDocumentoCotizacion(cot))}</title>
<style>${ESTILOS}</style>
</head>
<body>
  <div class="page">
  ${cabeceraEmpresa()}

  <div class="titulo-barra">
    <div>
      <h1>Cotización <span class="folio-numero"><span class="l">N°</span><span class="v">${esc(cot.folio)}</span></span></h1>
    </div>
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
    ${cot.glosa ? `<div class="grid" style="margin-top:2mm"><div class="f" style="grid-column: 1 / -1"><span class="l">Glosa</span><span class="v">${esc(cot.glosa)}</span></div></div>` : ""}
  </section>

  <section class="sec">
    ${h2("Detalle")}
    ${tablaItems(items)}
    <div class="pie-tabla">
      <div class="legales">
        ${CONDICIONES_COTIZACION.map((t) => `<p>${esc(t)}</p>`).join("")}
        <div class="grid cond-pie">
          ${campo("Condición", cot.condicion)}
        </div>
      </div>
      ${bloqueTotales(cot)}
    </div>
  </section>

  <section class="sec bancarios">
    ${h2("Datos Bancarios")}
    ${esc(DATOS_BANCARIOS.tipoCuenta)} del ${esc(DATOS_BANCARIOS.banco)}, N° ${esc(DATOS_BANCARIOS.numero)}
    a nombre de ${esc(DATOS_BANCARIOS.titular)}<br>Email: ${esc(EMPRESA.email)}; RUT ${esc(EMPRESA_RUT)}
  </section>
  </div>
</body>
</html>`;
}

export function tituloDocumentoCotizacion(cot) {
  const cliente = String(cot.cliente || "").trim();
  return `COTIZACIÓN ${cot.folio ?? "SIN-FOLIO"}${cliente ? " - " + cliente : ""}`;
}
