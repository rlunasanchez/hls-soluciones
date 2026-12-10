// Generador del documento "Orden de Compra" (HTML listo para imprimir/guardar como PDF). Función pura: no toca el DOM ni React.
// Mismo estilo que la Cotización (cotizacionDoc.js): comparten pdfEstilos.js, pdfHelpers.js y los bloques de pdfDocumento.js.
// El comprador (HLS) es siempre el mismo (utils/empresa.js); el proveedor es el «cliente» de la orden (siempre una empresa).
import { EMPRESA, EMPRESA_RUT, EMPRESA_RAZON_SOCIAL, EMPRESA_GIRO, EMPRESA_CIUDAD } from "./empresa";
import { ESTILOS_COMUNES } from "./pdfEstilos";
import { fecha, campo, h2, unir } from "./pdfHelpers";
import { ESTILOS_ITEMS, ESTILOS_CAJA_TITULO, documentoHtml, cabeceraEmpresa, cajaTitulo, filaTexto, tablaItems, bloqueTotales } from "./pdfDocumento";
import { PDF_COLOR } from "./pdfColores";

const ESTILOS = `${ESTILOS_COMUNES}${ESTILOS_ITEMS}${ESTILOS_CAJA_TITULO}/* La división entre «Ejecutivo comprador» y «Proveedor» va 2 cm más a la izquierda que el centro: el proveedor gana ese ancho. */
.dos { display: grid; grid-template-columns: calc(50% - 22mm) 1fr; column-gap: 4mm; }
.grid-1 { grid-template-columns: 1fr; }
/* «Otros datos» sin la línea bajo cada valor. */
.sin-linea .f .v { border-bottom: 0; padding-bottom: 0; }
/* «Favor facturar a» dentro de un recuadro cerrado, con el mismo borde y esquinas de las demás tarjetas. */
.facturar { flex: 0 0 auto; box-shadow: 0 0 0 .4pt ${PDF_COLOR.pizarra}; border-radius: 7pt; padding: 2.2mm 4mm; break-inside: avoid; }
/* Recuadro del ancho de su contenido (no se estira) y los totales a la derecha. Una sola grilla de 2 columnas, sin líneas: RUT | Razón social, Giro (fila completa), Dirección | Ciudad, Email | Teléfono. */
.pie-tabla .totales { margin-left: auto; }
.facturar .fac-grid { grid-template-columns: auto auto; column-gap: 6mm; row-gap: 1.2mm; justify-content: start; }
.facturar .fac-ancho { grid-column: 1 / -1; }
.facturar .f .v { border-bottom: 0; padding-bottom: 0; font-size: 8pt; }
.facturar .sub { margin: 0 0 1.5mm; font-weight: 700; color: ${PDF_COLOR.primario}; }
`;

const mayusculaInicial = (t) => String(t || "").charAt(0).toUpperCase() + String(t || "").slice(1).toLowerCase();

// oc: la orden de compra completa del servidor (GET /api/ordenes-compra/:id): sus columnas, los montos guardados
// (neto, iva, total) y `items`, la lista de filas de ordenes_compra_items.
export function generarHtmlOrdenCompra(oc) {
  const items = Array.isArray(oc.items) ? oc.items : [];

  const cuerpo = `${cabeceraEmpresa(cajaTitulo("ORDEN DE COMPRA", oc.folio))}

  <div class="dos">
    <section class="sec">
      ${h2("Ejecutivo comprador")}
      <div class="grid grid-1">
        ${campo("Nombre", oc.ejecutivo)}
        ${campo("Dirección", EMPRESA.direccion)}
        ${campo("Fono", oc.ejecutivo_fono, true)}
        ${campo("Email", oc.ejecutivo_email)}
      </div>
    </section>
    <section class="sec">
      ${h2("Proveedor")}
      <div class="grid grid-1">
        <div class="grid" style="grid-template-columns: 1fr 30mm; column-gap: 4mm">
          ${campo("Razón social", oc.cliente)}
          ${campo("RUT", oc.rut, true)}
        </div>
        ${campo("Contacto", unir([oc.contacto, oc.cargo_contacto], " · "))}
        ${campo("Dirección", unir([oc.direccion, unir([oc.ciudad, oc.comuna], " - ")], ", "))}
        <div class="grid" style="grid-template-columns: 1fr 1.7fr; column-gap: 4mm">
          ${campo("Fono", oc.fono_contacto || oc.fono_principal, true)}
          ${campo("Email", oc.email_contacto || oc.email)}
        </div>
      </div>
    </section>
  </div>

  <section class="sec sin-linea">
    ${h2("Otros datos")}
    <div class="grid grid-3">
      ${campo("Estado del documento", mayusculaInicial(oc.estado))}
      ${campo("Fecha de emisión", fecha(oc.fecha_emision))}
      ${campo("Moneda", oc.moneda || "CLP")}
      ${campo("Centro de costo", mayusculaInicial(oc.centro_costo))}
      ${campo("Válido hasta", fecha(oc.fecha_valido_hasta))}
      ${campo("Condición de compra", oc.condicion)}
      ${campo("Guía", oc.guia, true)}
      ${campo("Factura", oc.factura, true)}
    </div>
    ${filaTexto("Comentario / Solicitud", oc.glosa)}
  </section>

  <section class="sec">
    ${h2("Detalle")}
    ${tablaItems(items)}
    <div class="pie-tabla">
      <div class="facturar">
        <div class="sub">Favor facturar a:</div>
        <div class="grid fac-grid">
          ${campo("RUT", EMPRESA_RUT, true)}
          ${campo("Razón social", EMPRESA_RAZON_SOCIAL)}
          <div class="fac-ancho">${campo("Giro", EMPRESA_GIRO)}</div>
          ${campo("Dirección", EMPRESA.direccion.split(",")[0].trim())}
          ${campo("Ciudad", EMPRESA_CIUDAD)}
          ${campo("Email", EMPRESA.email)}
          ${campo("Teléfono", EMPRESA.fono, true)}
        </div>
      </div>
      ${bloqueTotales(oc)}
    </div>
  </section>`;

  return documentoHtml({ titulo: tituloDocumentoOrdenCompra(oc), estilos: ESTILOS, cuerpo });
}

export function tituloDocumentoOrdenCompra(oc) {
  const proveedor = String(oc.cliente || "").trim();
  return `ORDEN DE COMPRA ${oc.folio ?? "SIN-FOLIO"}${proveedor ? " - " + proveedor : ""}`;
}
