import { PDF_COLOR } from "./pdfColores";
// Estilos de impresión comunes a los PDF de la Orden de Servicio y de la Cotización: una sola fuente
// de verdad para la página, el encabezado, las secciones como tarjetas, la barra de título y los
// campos "etiqueta arriba, valor abajo". Cada documento agrega sus propios estilos encima.
// Un solo acento (${PDF_COLOR.primario}, el --primary de la app).
export const ESTILOS_COMUNES = `
/* IMPORTANTE: el margen de la página debe ser 0. Con un margen mayor, al imprimir el navegador dibuja su propio encabezado y pie
   (fecha y hora, título del documento, dirección y número de página) dentro del margen (v2.229 lo hizo y hubo que revertirlo). */
@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: ${PDF_COLOR.tintaSuave};
  font-size: 9pt;
  line-height: 1.28;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

/* Fondo de página como caja propia (no background-clip) para que se vea
   igual en cualquier visor de PDF, incluidos los de celular. */
/* El relleno de arriba y de abajo se repite en CADA hoja (box-decoration-break: clone): así la hoja 2 y las siguientes no quedan pegadas al
   borde aunque el margen de la página sea 0. Sin esto, solo la primera hoja tenía el relleno de arriba. */
.page { width: 210mm; min-height: 297mm; padding: 9mm 12mm 8mm; background: ${PDF_COLOR.blanco}; display: flex; flex-direction: column; box-decoration-break: clone; -webkit-box-decoration-break: clone; }

.header-card { background: ${PDF_COLOR.blanco}; border: 0; box-shadow: 0 0 0 .4pt ${PDF_COLOR.pizarra}; border-radius: 7pt; padding: 3mm 4mm 2.2mm; break-inside: avoid; }
.enc { display: grid; grid-template-columns: 28mm 1fr auto; align-items: center; gap: 5mm; break-inside: avoid; }
.logo { display: flex; align-items: center; justify-content: center; }
img.logo { max-width: 100%; max-height: 100%; object-fit: contain; }
.logo-hls { width: 28mm; height: 13.1mm; align-self: flex-end; }
.logo--ph { border: .5pt dashed ${PDF_COLOR.bordeFuerte}; border-radius: 6pt; color: ${PDF_COLOR.pizarraClara}; font-size: 6pt; text-align: center; padding: 2pt; }
.emp-datos { text-align: center; }
.emp-datos h1 { margin: 0; font-size: 13pt; font-weight: 800; letter-spacing: -.01em; color: ${PDF_COLOR.primario}; }
.emp-datos p { margin: 1pt 0 0; font-size: 8.5pt; color: ${PDF_COLOR.gris}; }

.filete-1 { margin-top: 4pt; height: 2pt; border-radius: 2pt; background: ${PDF_COLOR.primario}; }
.filete-2 { height: .5pt; background: ${PDF_COLOR.linea}; margin-top: .8mm; }

.titulo-barra { display: flex; justify-content: space-between; align-items: center; margin-top: 4mm; break-inside: avoid; }
.titulo-barra h1 { margin: 0; font-size: 15pt; font-weight: 800; letter-spacing: .015em; color: ${PDF_COLOR.primario}; }
.folio-numero { margin-left: 8pt; display: inline-flex; align-items: baseline; gap: 4pt; border-radius: 4pt; padding: 2pt 11pt; vertical-align: middle; background: ${PDF_COLOR.primario}; }
.folio-numero .l { font-size: 8pt; font-weight: 700; color: ${PDF_COLOR.blanco}; }
.folio-numero .v { font-size: 20pt; font-weight: 800; color: ${PDF_COLOR.blanco}; font-variant-numeric: tabular-nums; line-height: 1; }
.folio { text-align: center; background: ${PDF_COLOR.fondoSuave}; border: .75pt solid ${PDF_COLOR.borde}; border-radius: 7pt; padding: 2pt 12pt; }
.folio .l { display: block; font-size: 6pt; text-transform: uppercase; letter-spacing: .1em; color: ${PDF_COLOR.gris}; }
.folio .v { font-size: 9pt; font-weight: 600; font-variant-numeric: tabular-nums; color: ${PDF_COLOR.tinta}; }

.sec { margin-top: 2.8mm; break-inside: avoid; background: ${PDF_COLOR.blanco}; border: 0; box-shadow: 0 0 0 .4pt ${PDF_COLOR.pizarra}; border-radius: 7pt; padding: 2.2mm 4mm; }
.sec h2 { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 1.8mm; padding-left: 6pt; border-left: 5pt solid ${PDF_COLOR.primario}; border-radius: 2pt; font-size: 7pt; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; color: ${PDF_COLOR.primario}; break-after: avoid; }
.h2-extra { color: ${PDF_COLOR.gris}; font-weight: 600; letter-spacing: 0; text-transform: none; font-size: 7pt; }
.h2-extra b { color: ${PDF_COLOR.tinta}; }

.grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8mm; row-gap: 2mm; }
.grid-3 { grid-template-columns: 1fr 1fr 1fr; }
.f .l { display: block; font-size: 6pt; text-transform: uppercase; letter-spacing: .07em; color: ${PDF_COLOR.gris}; }
.f .v { display: block; padding-bottom: 1mm; border-bottom: .5pt solid ${PDF_COLOR.borde}; font-size: 9pt; font-weight: 600; color: ${PDF_COLOR.tinta}; overflow-wrap: anywhere; }
.f .v.num { font-variant-numeric: tabular-nums; }

.sub { margin-top: 2.5mm; font-size: 6pt; text-transform: uppercase; letter-spacing: .06em; color: ${PDF_COLOR.gris}; }

/* ESTÁNDAR: todo lo que se escribe (datos, textos largos, insumos, SKU, detalle y descripción de los ítems, cantidades y montos) usa la misma
   letra a 9 pt en los tres PDF (Orden de Servicio, Cotización y Orden de Compra); el SKU y la descripción solo se distinguen por el color gris.
   Todo lo que se escribe en el sistema sale en MAYÚSCULAS en el PDF (también lo guardado antes en minúscula), salvo los correos. */
.f .v, .txt, .chip { text-transform: uppercase; }
.f .v.email { text-transform: none; }
`;
