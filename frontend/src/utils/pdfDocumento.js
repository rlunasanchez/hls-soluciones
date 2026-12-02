// Bloques de PDF comunes a los documentos comerciales (Cotización y Orden de Compra), encima de pdfEstilos.js y pdfHelpers.js:
// encabezado con los datos de HLS, tabla de ítems y totales. Son funciones puras: devuelven HTML en texto.
import { EMPRESA, LOGO_HLS } from "./empresa";
import { esc, slotLogo } from "./pdfHelpers";
import { clp } from "./montosDocumento";

// Estilos de la tabla de ítems (columnas: SKU, Detalle, Cant., Neto, Desc., Total; con unidad se agrega «Uni.» y cada documento
// ajusta los anchos) y de los totales.
export const ESTILOS_ITEMS = `
table.items { width: 100%; table-layout: fixed; border-collapse: collapse; margin-top: 1mm; }
table.items thead th { text-align: left; font-size: 7pt; text-transform: uppercase; letter-spacing: .06em; color: #6B7280; border-bottom: 1pt solid #0C4A8C; padding: 2mm 2mm 1.5mm; }
table.items thead th.num { text-align: right; }
table.items th:nth-child(1), table.items td:nth-child(1) { width: 22mm; }
table.items th:nth-child(3), table.items td:nth-child(3) { width: 12mm; }
table.items th:nth-child(4), table.items td:nth-child(4) { width: 18mm; }
table.items th:nth-child(5), table.items td:nth-child(5) { width: 16mm; }
table.items th:nth-child(6), table.items td:nth-child(6) { width: 20mm; }
table.items td { padding: 2mm; border-bottom: .5pt solid #E2E8F0; vertical-align: top; overflow-wrap: anywhere; }
table.items td.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
table.items td.sku { color: #6B7280; font-size: 7.5pt; word-break: break-all; }
table.items td.detalle { font-weight: 600; color: #111827; white-space: pre-wrap; }
table.items td { text-transform: uppercase; }
table.items td.detalle .descripcion { margin-top: .8mm; font-weight: 400; font-size: 7.5pt; color: #4B5563; }

.pie-tabla { display: flex; gap: 6mm; margin-top: 3mm; }
.totales { flex: 0 0 55mm; }
.totales .fila { display: flex; justify-content: space-between; padding: 1.2mm 0; font-size: 8.5pt; }
.totales .fila.total { border-top: 1pt solid #0C4A8C; margin-top: 1mm; padding-top: 2mm; font-weight: 800; font-size: 10pt; color: #0C4A8C; }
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
function filaItem(item, conUnidad) {
  const cantidad = Number(item.cantidad) || 0;
  const descuentoPct = Number(item.descuento) || 0;
  return `
    <tr>
      <td class="sku">${item.sku ? esc(item.sku) : "-"}</td>
      <td class="detalle">${esc(item.detalle)}${item.descripcion ? `<div class="descripcion">${esc(item.descripcion)}</div>` : ""}</td>
      <td class="num">${cantidad || ""}</td>${conUnidad ? `
      <td class="num">${esc(item.unidad || "")}</td>` : ""}
      <td class="num">${clp(item.neto)}</td>
      <td class="num">${descuentoPct ? descuentoPct + "%" : ""}</td>
      <td class="num">${clp(item.total)}</td>
    </tr>`;
}

export const tablaItems = (items, conUnidad = false) => `
    <table class="items">
      <thead>
        <tr>
          <th>SKU</th>
          <th>Detalle</th>
          <th class="num">Cant.</th>${conUnidad ? `
          <th class="num">Uni.</th>` : ""}
          <th class="num">Neto</th>
          <th class="num">Desc.</th>
          <th class="num">Total</th>
        </tr>
      </thead>
      <tbody>
        ${items.map((i) => filaItem(i, conUnidad)).join("")}
      </tbody>
    </table>`;

// Neto, IVA y Total guardados (los calcula el servidor). Un documento exento guarda IVA 0 %.
export const bloqueTotales = ({ neto, iva, total, iva_porcentaje }) => `
      <div class="totales">
        <div class="fila"><span>Neto:</span><span>${clp(neto)} CLP</span></div>
        <div class="fila"><span>IVA (${esc(iva_porcentaje == null ? 19 : Number(iva_porcentaje))}%):</span><span>${clp(iva)} CLP</span></div>
        <div class="fila total"><span>Total:</span><span>${clp(total)} CLP</span></div>
      </div>`;
