// Arma el manual a partir de contenido.mjs y las capturas de docs/manual/img: genera MANUAL_DE_USO.html (con las imágenes en img/) y MANUAL_DE_USO.pdf.
// uso: node construir.mjs      (antes: node capturas.mjs)       ·      variable: VERSION_MANUAL (por defecto la de abajo)
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { CAPTURAS } from "./definicion.mjs";
import { PORTADA, SECCIONES } from "./contenido.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MANUAL = path.join(AQUI, "..");
const RAIZ = path.resolve(AQUI, "../../..");
const VERSION = process.env.VERSION_MANUAL || "v2.303 · 14 de diciembre de 2026";
const puppeteer = createRequire(path.join(process.env.PUPPETEER_DIR || AQUI, "package.json"))("puppeteer-core");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const texto = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
const logo = (fs.readFileSync(path.join(RAIZ, "frontend/src/utils/empresa.js"), "utf8").match(/LOGO_HLS\s*=\s*"(data:image[^"]+)"/) || [])[1] || "";
const capturas = new Map(CAPTURAS.map((c, i) => [c.id, { ...c, archivo: `img/${String(i + 1).padStart(2, "0")}-${c.id}.jpg` }]));

// Tamaño en pantalla proporcional al de la captura (ancho de 1366 px = todo el ancho de la hoja): las capturas angostas no se estiran
function anchoJpeg(archivo) {
  const b = fs.readFileSync(archivo);
  for (let i = 2; i < b.length; ) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { alto: b.readUInt16BE(i + 5), ancho: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return { ancho: 1366, alto: 800 };
}

let numeroFigura = 0;
function estiloImagen(c) {
  if (c.pdf) return "";
  if (c.movil) return "width:26%;margin:0 auto";   // todas las de celular del mismo ancho
  const { ancho } = anchoJpeg(path.join(MANUAL, c.archivo));
  const pct = Math.min(100, Math.round((ancho / 1366) * 100 * 1.15));   // las angostas un poco más grandes para que se lean
  return `width:${pct}%;max-height:150mm;object-fit:contain;margin:0 auto`;
}

function figura(id) {
  const c = capturas.get(id);
  if (!c) throw new Error(`Falta la captura «${id}» en definicion.mjs`);
  if (!fs.existsSync(path.join(MANUAL, c.archivo))) throw new Error(`Falta la imagen ${c.archivo}: ejecute capturas.mjs`);
  numeroFigura++;
  const marcas = (c.leyenda || []).map((l, i) => `<li><span class="num">${i + 1}</span><span>${texto(l)}</span></li>`).join("");
  return `<figure class="${c.pdf ? "pdf" : c.movil ? "movil" : ""}"><img src="${c.archivo}" alt="${esc(c.titulo)}" style="${estiloImagen(c)}"><figcaption>Figura ${numeroFigura}. ${esc(c.titulo)}</figcaption>${marcas ? `<ol class="leyenda">${marcas}</ol>` : ""}</figure>`;
}

const bloque = (b) => {
  if (b.p) return `<p>${texto(b.p)}</p>`;
  if (b.pasos) return `<ol class="pasos">${b.pasos.map((x) => `<li>${texto(x)}</li>`).join("")}</ol>`;
  if (b.lista) return `<ul>${b.lista.map((x) => `<li>${texto(x)}</li>`).join("")}</ul>`;
  if (b.consejo) return `<div class="caja consejo"><b>Consejo.</b> ${texto(b.consejo)}</div>`;
  if (b.atencion) return `<div class="caja atencion"><b>Importante.</b> ${texto(b.atencion)}</div>`;
  if (b.fig) return figura(b.fig);
  if (b.tabla) { const [cab, ...filas] = b.tabla; return `<table><thead><tr>${cab.map((h) => `<th>${texto(h)}</th>`).join("")}</tr></thead><tbody>${filas.map((f) => `<tr>${f.map((c) => `<td>${texto(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }
  throw new Error("Bloque desconocido: " + JSON.stringify(b).slice(0, 60));
};

const cuerpo = SECCIONES.map((s) => `<section id="${s.id}"><h1>${texto(s.titulo)}</h1>${s.bloques.map(bloque).join("\n")}</section>`).join("\n");
const indice = SECCIONES.map((s) => `<li><a href="#${s.id}">${texto(s.titulo.replace(/^\d+\.\s*/, ""))}</a></li>`).join("");

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(PORTADA.titulo)} · HLS Soluciones</title>
<style>
:root { --primary: #0C4A8C; --marca: #E11D48; --texto: #1F2937; --suave: #6B7280; --borde: #D1D9E6; }
* { box-sizing: border-box; }
body { margin: 0; font: 11pt/1.5 "Segoe UI", Arial, sans-serif; color: var(--texto); }
.pagina { max-width: 900px; margin: 0 auto; padding: 24px; }
.portada { min-height: 245mm; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; gap: 10px; break-after: page; }
.portada img { width: 260px; margin-bottom: 18px; }
.portada h1 { font-size: 40pt; margin: 0; color: var(--primary); letter-spacing: -.01em; }
.portada .sub { font-size: 15pt; color: var(--texto); }
.portada .nota { max-width: 440px; margin-top: 36px; font-size: 10pt; color: var(--suave); border-top: 2px solid var(--primary); padding-top: 12px; }
.portada .ver { color: var(--suave); font-size: 10pt; }
h1 { font-size: 20pt; color: var(--primary); border-bottom: 3px solid var(--primary); padding-bottom: 6px; margin: 30px 0 14px; break-after: avoid; }
section { break-before: auto; }
.indice h1 { margin-top: 0; }
.indice ol { columns: 2; font-size: 11.5pt; line-height: 2; padding-left: 22px; }
.indice a { color: var(--texto); text-decoration: none; }
.indice { break-after: page; }
p { margin: 8px 0; }
ul, ol { margin: 8px 0; padding-left: 24px; } li { margin: 3px 0; }
ol.pasos { counter-reset: paso; list-style: none; padding-left: 0; }
ol.pasos li { counter-increment: paso; position: relative; padding-left: 34px; margin: 7px 0; break-inside: avoid; }
ol.pasos li::before { content: counter(paso); position: absolute; left: 0; top: 1px; width: 24px; height: 24px; border-radius: 50%; background: var(--primary); color: #fff; font: 700 11pt/24px Arial, sans-serif; text-align: center; }
figure { margin: 14px 0; padding: 10px; border: 1px solid var(--borde); border-radius: 8px; break-inside: avoid; background: #fff; }
figure img { width: 100%; height: auto; display: block; border: 1px solid var(--borde); border-radius: 4px; }
figure.pdf img { width: 62%; margin: 0 auto; }
figcaption { font-size: 9.5pt; font-weight: 700; color: var(--primary); margin: 8px 0 4px; }
ol.leyenda { list-style: none; padding: 0; margin: 4px 0 0; font-size: 10pt; }
ol.leyenda li { display: flex; gap: 8px; align-items: flex-start; margin: 3px 0; }
.num { flex: 0 0 20px; height: 20px; border-radius: 50%; background: var(--marca); color: #fff; font: 700 10pt/20px Arial, sans-serif; text-align: center; margin-top: 1px; }
.caja { margin: 12px 0; padding: 10px 14px; border-radius: 8px; border-left: 5px solid; font-size: 10.5pt; break-inside: avoid; }
.consejo { background: #EFF6FF; border-color: #3B82F6; } .atencion { background: #FEF3C7; border-color: #F59E0B; }
table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 10pt; break-inside: avoid; }
th { background: var(--primary); color: #fff; text-align: left; padding: 6px 9px; } td { border: 1px solid var(--borde); padding: 6px 9px; vertical-align: top; } tr:nth-child(even) td { background: #F6F8FB; }
@media print { .pagina { padding: 0; max-width: none; } }
</style></head><body><div class="pagina">
<div class="portada">${logo ? `<img src="${logo}" alt="HLS">` : ""}<h1>${esc(PORTADA.titulo)}</h1><div class="sub">${esc(PORTADA.subtitulo)}</div><div class="ver">Versión del sistema ${esc(VERSION)}</div><div class="nota">${esc(PORTADA.nota)}</div></div>
<div class="indice"><h1>Contenido</h1><ol>${indice}</ol></div>
${cuerpo}
</div></body></html>`;

const archivoHtml = path.join(MANUAL, "MANUAL_DE_USO.html");
fs.writeFileSync(archivoHtml, html);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
const page = await browser.newPage();
await page.goto(pathToFileURL(archivoHtml).href, { waitUntil: "load" });
await page.pdf({
  path: path.join(MANUAL, "MANUAL_DE_USO.pdf"), format: "A4", printBackground: true, margin: { top: "15mm", bottom: "18mm", left: "14mm", right: "14mm" },
  displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: '<div style="width:100%;font:8px Arial;color:#6B7280;text-align:center">Manual de uso · HLS Soluciones · página <span class="pageNumber"></span> de <span class="totalPages"></span></div>',
});
await browser.close();
const tam = (f) => (fs.statSync(path.join(MANUAL, f)).size / 1048576).toFixed(1);
console.log(`manual listo: ${SECCIONES.length} secciones, ${numeroFigura} figuras · HTML ${tam("MANUAL_DE_USO.html")} MB · PDF ${tam("MANUAL_DE_USO.pdf")} MB`);
