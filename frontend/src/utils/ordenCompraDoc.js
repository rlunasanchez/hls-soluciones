// Generador del documento "Orden de Compra" (HTML listo para imprimir/guardar como PDF). Función pura: no toca el DOM ni React.
// Mismo estilo que la Cotización (cotizacionDoc.js): comparten pdfEstilos.js, pdfHelpers.js y los bloques de pdfDocumento.js.
// El comprador (HLS) es siempre el mismo (utils/empresa.js); el proveedor es el «cliente» de la orden (siempre una empresa).
import { EMPRESA, EMPRESA_RUT, EMPRESA_RAZON_SOCIAL, EMPRESA_GIRO, EMPRESA_CIUDAD } from "./empresa";
import { ESTILOS_COMUNES } from "./pdfEstilos";
import { esc, fecha, campo, h2, unir } from "./pdfHelpers";
import { ESTILOS_ITEMS, documentoHtml, cabeceraEmpresa, filaTexto, tablaItems, bloqueTotales } from "./pdfDocumento";

const ESTILOS = `${ESTILOS_COMUNES}${ESTILOS_ITEMS}
/* Encabezado: logo y datos de HLS a la izquierda y el recuadro «ORDEN DE COMPRA / Folio» a la derecha. */
.enc { grid-template-columns: 28mm 1fr 50mm; }
.caja-oc { border: .75pt solid #0C4A8C; border-radius: 6pt; padding: 2mm 3mm; text-align: center; }
.caja-oc .t { font-size: 10pt; font-weight: 800; letter-spacing: .04em; color: #0C4A8C; }
.caja-oc .n { font-size: 11pt; font-weight: 800; color: #111827; font-variant-numeric: tabular-nums; }
.caja-oc .r { font-size: 7.5pt; color: #6B7280; margin-top: .6mm; }
/* La división entre «Ejecutivo comprador» y «Proveedor» va 2 cm más a la izquierda que el centro: el proveedor gana ese ancho. */
.dos { display: grid; grid-template-columns: calc(50% - 22mm) 1fr; column-gap: 4mm; }
.grid-1 { grid-template-columns: 1fr; }
/* Con la columna «Uni.» (7 columnas): SKU, Detalle, Cant., Uni., Neto, Desc., Total. */
table.items th:nth-child(4), table.items td:nth-child(4) { width: 14mm; }
table.items th:nth-child(5), table.items td:nth-child(5) { width: 18mm; }
table.items th:nth-child(6), table.items td:nth-child(6) { width: 14mm; }
table.items th:nth-child(7), table.items td:nth-child(7) { width: 20mm; }
/* «Otros datos» sin la línea bajo cada valor. */
.sin-linea .f .v { border-bottom: 0; padding-bottom: 0; }
/* «Favor facturar a» dentro de un recuadro cerrado, con el mismo borde y esquinas de las demás tarjetas. */
.facturar { flex: 1 1 auto; box-shadow: 0 0 0 .4pt #64748B; border-radius: 7pt; padding: 2.2mm 4mm; break-inside: avoid; }
/* Sin líneas. Orden: RUT con la razón social al lado; Giro; Dirección con la Ciudad al lado; Email con el teléfono al lado. */
.facturar .grid { grid-template-columns: 1fr; row-gap: 1.2mm; margin-bottom: 1.2mm; }
.facturar .grid.fac-2, .facturar .grid.fac-dir { grid-template-columns: 1.2fr 1.8fr; column-gap: 4mm; }
.facturar .f .v { border-bottom: 0; padding-bottom: 0; }
.facturar .sub { margin: 0 0 1.5mm; font-weight: 700; color: #0C4A8C; }
`;

const mayusculaInicial = (t) => String(t || "").charAt(0).toUpperCase() + String(t || "").slice(1).toLowerCase();

const cajaOC = (oc) => `
      <div class="caja-oc">
        <div class="t">ORDEN DE COMPRA</div>
        <div class="n">Folio N° ${esc(oc.folio)}</div>
        <div class="r">${esc(EMPRESA_RUT)}</div>
        <div class="r">${esc(EMPRESA_RAZON_SOCIAL)}</div>
      </div>`;

// oc: la orden de compra completa del servidor (GET /api/ordenes-compra/:id): sus columnas, los montos guardados
// (neto, iva, total) y `items`, la lista de filas de ordenes_compra_items.
export function generarHtmlOrdenCompra(oc) {
  const items = Array.isArray(oc.items) ? oc.items : [];

  const cuerpo = `${cabeceraEmpresa(cajaOC(oc))}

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
        ${campo("Razón social", unir([oc.cliente, oc.rut], " · "))}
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
    </div>
    ${filaTexto("Comentario / Solicitud", oc.glosa)}
  </section>

  <section class="sec">
    ${h2("Detalle")}
    ${tablaItems(items, true)}
    <div class="pie-tabla">
      <div class="facturar">
        <div class="sub">Favor facturar a:</div>
        <div class="grid fac-2">
          ${campo("RUT", EMPRESA_RUT, true)}
          ${campo("Razón social", EMPRESA_RAZON_SOCIAL)}
        </div>
        <div class="grid">
          ${campo("Giro", EMPRESA_GIRO)}
        </div>
        <div class="grid fac-dir">
          ${campo("Dirección", EMPRESA.direccion.split(",")[0].trim())}
          ${campo("Ciudad", EMPRESA_CIUDAD)}
        </div>
        <div class="grid fac-2">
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
