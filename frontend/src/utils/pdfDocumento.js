// Bloques de PDF comunes a los documentos comerciales (Cotización y Orden de Compra), encima de pdfEstilos.js y pdfHelpers.js:
// encabezado con los datos de HLS, tabla de ítems y totales. Son funciones puras: devuelven HTML en texto.
import { EMPRESA, EMPRESA_RUT, EMPRESA_RAZON_SOCIAL, LOGO_HLS } from "./empresa";
import { esc, slotLogo } from "./pdfHelpers";
import { clp } from "./montosDocumento";
import { PDF_COLOR } from "./pdfColores";

// Estilos de la tabla de ítems (columnas: SKU, Detalle, Cant., Neto, Desc., Total) y de los totales.
export const ESTILOS_ITEMS = `
table.items { width: 100%; table-layout: fixed; border-collapse: collapse; margin-top: 1mm; }
table.items thead th { text-align: left; font-size: 7pt; text-transform: uppercase; letter-spacing: .06em; color: ${PDF_COLOR.gris}; border-bottom: 1pt solid ${PDF_COLOR.primario}; padding: 2mm 2mm 1.5mm; }
table.items thead th.num { text-align: right; }
table.items th:nth-child(1), table.items td:nth-child(1) { width: 30mm; }   /* SKU: caben 12 caracteres */
table.items th:nth-child(3), table.items td:nth-child(3) { width: 12mm; }
table.items th:nth-child(4), table.items td:nth-child(4) { width: 18mm; }
table.items th:nth-child(5), table.items td:nth-child(5) { width: 16mm; }
table.items th:nth-child(6), table.items td:nth-child(6) { width: 20mm; }
table.items td { padding: 2mm; border-bottom: .5pt solid ${PDF_COLOR.borde}; vertical-align: top; overflow-wrap: anywhere; }
table.items td.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
table.items td.sku { color: ${PDF_COLOR.gris}; word-break: break-all; }
table.items td.detalle { font-weight: 600; color: ${PDF_COLOR.tinta}; white-space: pre-wrap; }
table.items td { text-transform: uppercase; }
table.items td.detalle .descripcion { margin-top: .8mm; font-weight: 400; color: ${PDF_COLOR.grisOscuro}; }

.pie-tabla { display: flex; gap: 6mm; margin-top: 3mm; }
.totales { flex: 0 0 55mm; }
.totales .fila { display: flex; justify-content: space-between; padding: 1.2mm 0; font-size: 8.5pt; }
.totales .fila.total { border-top: 1pt solid ${PDF_COLOR.primario}; margin-top: 1mm; padding-top: 2mm; font-weight: 800; font-size: 10pt; color: ${PDF_COLOR.primario}; }
.totales .fila span:last-child { font-variant-numeric: tabular-nums; }
`;

// Esqueleto del documento: <html> con sus estilos y la hoja (.page). `cuerpo` es el HTML de todo lo que va dentro de la hoja.
export const documentoHtml = ({ titulo, estilos, cuerpo }) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>${esc(titulo)}</title>
<style>${estilos}</style>
</head>
<body>
  <div class="page">
  ${cuerpo}
  </div>
</body>
</html>`;

// Recuadro de ancho completo con una etiqueta y un texto (Glosa, Comentario / Solicitud). Vacío si no hay texto.
export const filaTexto = (etiqueta, texto) => (
  texto ? `<div class="grid" style="margin-top:2mm"><div class="f" style="grid-column: 1 / -1"><span class="l">${esc(etiqueta)}</span><span class="v">${esc(texto)}</span></div></div>` : ""
);

/* Dos columnas del encabezado de la Orden de Compra y la Cotización (ejecutivo de HLS a la izquierda, proveedor o cliente a la derecha). La división va 2 cm más a la izquierda que el centro: la derecha gana ese ancho. */
/* Más aire entre las tarjetas de la Cotización y la Orden de Compra: la separación común de 2,8 mm (pdfEstilos.js) se veía pegada. La OT y el Informe siguen con la común. */
export const ESTILOS_TARJETAS_CON_AIRE = `
.sec { margin-top: 4.5mm; }
`;

export const ESTILOS_DOS_COLUMNAS = `
.dos { display: grid; grid-template-columns: calc(50% - 22mm) 1fr; column-gap: 4mm; }
.grid-1 { grid-template-columns: 1fr; }
/* La separación con la tarjeta de abajo se da con el margen de la propia fila (y no con el de la tarjeta siguiente): así no depende de cómo el navegador trate ese margen al imprimir. */
.dos { margin-bottom: 4.5mm; }
.dos + .sec { margin-top: 0; }
`;

// Recuadro de la derecha del encabezado (Orden de Compra e Informe Técnico): título del documento, su folio y el RUT y la razón social de
// HLS. Va como `derecha` de cabeceraEmpresa; ESTILOS_CAJA_TITULO le da la tercera columna al encabezado y el estilo al recuadro.
export const ESTILOS_CAJA_TITULO = `
/* Encabezado: logo y datos de HLS a la izquierda y el recuadro con el título y el folio del documento a la derecha. */
.enc { grid-template-columns: 28mm 1fr 50mm; }
.logo-hls { align-self: center; }   /* el logo de HLS sube y queda centrado con los datos de la empresa (en la OT y la cotización va abajo) */
.caja-oc { border: .75pt solid ${PDF_COLOR.primario}; border-radius: 6pt; padding: 2mm 3mm; text-align: center; }
.caja-oc .t { font-size: 10pt; font-weight: 800; letter-spacing: .04em; color: ${PDF_COLOR.primario}; }
.caja-oc .n { font-size: 11pt; font-weight: 800; color: ${PDF_COLOR.tinta}; font-variant-numeric: tabular-nums; }
.caja-oc .r { font-size: 7.5pt; color: ${PDF_COLOR.gris}; margin-top: .6mm; }
`;

export const cajaTitulo = (titulo, folio, etiqueta = "Folio N°") => `
      <div class="caja-oc">
        <div class="t">${esc(titulo)}</div>
        <div class="n">${esc(etiqueta)} ${esc(folio)}</div>
        <div class="r">${esc(EMPRESA_RUT)}</div>
        <div class="r">${esc(EMPRESA_RAZON_SOCIAL)}</div>
      </div>`;

// Sello automático de la empresa (timbre circular dibujado con SVG, sin imágenes) y marca de agua con el logo. Los usan los documentos que se
// entregan al cliente (Informe Técnico). El sello va dentro de un contenedor con position: relative (ver .firma en informeDoc.js).
export const ESTILOS_SELLO = `
.sello { width: 30mm; height: 30mm; opacity: .85; transform: rotate(-8deg); }
.marca-agua { position: fixed; top: 50%; left: 50%; width: 120mm; transform: translate(-50%, -50%); opacity: .05; z-index: 0; pointer-events: none; }
`;

export const selloSvg = (fechaTexto) => `<svg class="sello" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><path id="arco-sello" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"/></defs>
  <circle cx="60" cy="60" r="57" fill="none" stroke="${PDF_COLOR.primario}" stroke-width="2.2"/>
  <circle cx="60" cy="60" r="52" fill="none" stroke="${PDF_COLOR.primario}" stroke-width=".8"/>
  <circle cx="60" cy="60" r="31" fill="none" stroke="${PDF_COLOR.primario}" stroke-width=".8"/>
  <text font-size="8.6" font-weight="700" fill="${PDF_COLOR.primario}" font-family="Arial, sans-serif"><textPath href="#arco-sello" textLength="276" lengthAdjust="spacing">${esc(EMPRESA_RAZON_SOCIAL.toUpperCase())} · RUT ${esc(EMPRESA_RUT)} ·</textPath></text>
  <text x="60" y="52" text-anchor="middle" font-size="9" font-weight="800" fill="${PDF_COLOR.primario}" font-family="Arial, sans-serif">SERVICIO</text>
  <text x="60" y="63" text-anchor="middle" font-size="9" font-weight="800" fill="${PDF_COLOR.primario}" font-family="Arial, sans-serif">TÉCNICO</text>
  <text x="60" y="76" text-anchor="middle" font-size="6.5" fill="${PDF_COLOR.primario}" font-family="Arial, sans-serif">${esc(fechaTexto)}</text>
</svg>`;

export const marcaAgua = () => `<img class="marca-agua" src="${LOGO_HLS}" alt="">`;

// Tarjeta del encabezado: logo y datos de HLS. `derecha` es el HTML opcional de la columna derecha (la OC pone ahí su recuadro).
export const cabeceraEmpresa = (derecha = "") => `
  <div class="header-card">
    <div class="enc">
      ${slotLogo(LOGO_HLS, "HLS", "logo-hls")}
      <div class="emp-datos">
        <h1>${esc(EMPRESA.nombre)}</h1>
        <p>${esc(EMPRESA.direccion)}</p>
        <p>Fono: ${esc(EMPRESA.fono)} · ${esc(EMPRESA.email)} · ${esc(EMPRESA.web)}</p>
      </div>${derecha}
    </div>
    <div class="filete-1"></div>
    <div class="filete-2"></div>
  </div>`;

// Una fila de la tabla de ítems: lee el total guardado de cada ítem.
function filaItem(item) {
  const cantidad = Number(item.cantidad) || 0;
  const descuentoPct = Number(item.descuento) || 0;
  return `
    <tr>
      <td class="sku">${item.sku ? esc(item.sku) : "-"}</td>
      <td class="detalle">${esc(item.detalle)}${item.descripcion ? `<div class="descripcion">${esc(item.descripcion)}</div>` : ""}</td>
      <td class="num">${cantidad || ""}</td>
      <td class="num">${clp(item.neto)}</td>
      <td class="num">${descuentoPct ? descuentoPct + "%" : ""}</td>
      <td class="num">${clp(item.total)}</td>
    </tr>`;
}

export const tablaItems = (items) => `
    <table class="items">
      <thead>
        <tr>
          <th>SKU</th>
          <th>Detalle</th>
          <th class="num">Cant.</th>
          <th class="num">Neto</th>
          <th class="num">Desc.</th>
          <th class="num">Total</th>
        </tr>
      </thead>
      <tbody>
        ${items.map(filaItem).join("")}
      </tbody>
    </table>`;

// Neto, IVA y Total guardados (los calcula el servidor). Un documento exento guarda IVA 0 %.
export const bloqueTotales = ({ neto, iva, total, iva_porcentaje }) => `
      <div class="totales">
        <div class="fila"><span>Neto:</span><span>${clp(neto)} CLP</span></div>
        <div class="fila"><span>IVA (${esc(iva_porcentaje == null ? 19 : Number(iva_porcentaje))}%):</span><span>${clp(iva)} CLP</span></div>
        <div class="fila total"><span>Total:</span><span>${clp(total)} CLP</span></div>
      </div>`;
