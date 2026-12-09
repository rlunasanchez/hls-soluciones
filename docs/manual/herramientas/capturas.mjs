// Saca las capturas del manual (docs/manual/img). Requiere el backend y el frontend de PRUEBA con los datos ficticios sembrados (datos.mjs).
// uso: node capturas.mjs [id ...]    (sin ids saca todas)   ·   variables: APP_URL (frontend, por defecto :5174), API_URL (por defecto :5099)
import { createRequire } from "module";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { CAPTURAS } from "./definicion.mjs";
import { ADMIN, TOMAS, API } from "./datos.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "../../..");
const SALIDA = path.join(AQUI, "..", "img");
const APP = process.env.APP_URL || "http://localhost:5174";
// puppeteer-core no es del programa: se instala aparte (ver README.md) y se busca en PUPPETEER_DIR o en esta carpeta
const puppeteer = createRequire(path.join(process.env.PUPPETEER_DIR || AQUI, "package.json"))("puppeteer-core");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Números sobre la imagen: un recuadro rojo alrededor del elemento y un círculo con su número
async function marcar(page, marcas) {
  return page.evaluate((marcas) => {
    const resolver = (spec) => {
      if (typeof spec === "string") return [...document.querySelectorAll(spec)].find((e) => e.offsetParent !== null || getComputedStyle(e).position === "fixed") || null;
      if (spec.label) { const l = [...document.querySelectorAll("label")].find((x) => x.textContent.trim().toLowerCase().startsWith(spec.label.toLowerCase())); return l ? l.parentElement : null; }
      let lista = [...document.querySelectorAll(spec.sel)].filter((e) => e.offsetParent !== null || getComputedStyle(e).position === "fixed");
      if (spec.texto) lista = lista.filter((e) => e.textContent.toLowerCase().includes(spec.texto.toLowerCase()));
      return (spec.ultimo ? lista[lista.length - 1] : lista[spec.idx || 0]) || null;
    };
    const faltan = [];
    for (const [numero, spec] of marcas) {
      const el = resolver(spec);
      if (!el) { faltan.push(numero); continue; }
      const r = el.getBoundingClientRect();
      const m = spec.margen || 0;   // margen extra para que el recuadro no tape el texto del borde
      const caja = document.createElement("div");
      caja.className = "__marca";
      Object.assign(caja.style, { position: "absolute", left: `${r.left + scrollX - 2 - m}px`, top: `${r.top + scrollY - 2 - m}px`, width: `${r.width + 4 + 2 * m}px`, height: `${r.height + 4 + 2 * m}px`, border: "2px solid #E11D48", borderRadius: "6px", pointerEvents: "none", zIndex: 99998, boxSizing: "border-box" });
      const n = document.createElement("span");
      n.textContent = numero;
      Object.assign(n.style, { position: "absolute", left: "-11px", top: "-11px", width: "22px", height: "22px", borderRadius: "50%", background: "#E11D48", color: "#fff", font: "700 13px/22px Arial, sans-serif", textAlign: "center", boxShadow: "0 1px 3px rgba(0,0,0,.4)" });
      caja.appendChild(n);
      document.body.appendChild(caja);
    }
    return faltan;
  }, marcas);
}
const quitarMarcas = (page) => page.evaluate(() => document.querySelectorAll(".__marca").forEach((e) => e.remove()));

// --- PDF: se dibujan desde los datos reales de la API con los mismos generadores del programa
async function htmlDePDF(tipo, token) {
  const { build } = createRequire(path.join(RAIZ, "frontend", "package.json"))("esbuild");
  const get = async (ruta) => (await fetch(`${API}/api${ruta}`, { headers: { "x-auth-token": token } })).json();
  const config = {
    ot: { modulo: "ordenServicioDoc", lista: "/ordenes?numero=02800", clave: "ordenes", ruta: "/ordenes", fn: "generarHtmlOrdenServicio", opciones: { averia: true, actividad: true, observaciones: true, firma: true, insumos: true, contacto: true } },
    cot: { modulo: "cotizacionDoc", lista: "/cotizaciones?limite=1", clave: "cotizaciones", ruta: "/cotizaciones", fn: "generarHtmlCotizacion" },
    oc: { modulo: "ordenCompraDoc", lista: "/ordenes-compra?limite=1", clave: "ordenes_compra", ruta: "/ordenes-compra", fn: "generarHtmlOrdenCompra" },
    inf: { modulo: "informeDoc", lista: "/informes?limite=1", clave: "informes_tecnicos", ruta: "/informes", fn: "generarHtmlInforme" },
  }[tipo];
  const salida = path.join(os.tmpdir(), `manual-pdf-${tipo}.mjs`);
  await build({ entryPoints: [path.join(RAIZ, "frontend/src/utils", `${config.modulo}.js`)], bundle: true, format: "esm", platform: "node", outfile: salida, logLevel: "error" });
  const fila = (await get(config.lista))[config.clave][0];
  const dato = await get(`${config.ruta}/${fila.id}`);
  const modulo = await import(pathToFileURL(salida).href + `?v=${Date.now()}`);
  return modulo[config.fn](dato, config.opciones);
}

async function main() {
  fs.mkdirSync(SALIDA, { recursive: true });
  const pedidas = process.argv.slice(2);
  const lista = CAPTURAS.map((c, i) => ({ ...c, numero: String(i + 1).padStart(2, "0") })).filter((c) => !pedidas.length || pedidas.includes(c.id));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000);
  page.on("dialog", (d) => d.accept());
  const errores = [];
  page.on("pageerror", (e) => errores.push(e.message));
  const ctx = {
    esperar,
    ir: async (ruta, ms = 3500) => { await page.goto(APP + ruta, { waitUntil: "domcontentloaded" }); await esperar(ms); },
    clic: async (sel, texto) => page.evaluate((s, t) => { const e = [...document.querySelectorAll(s)].filter((x) => x.offsetParent !== null).find((x) => !t || x.textContent.toLowerCase().includes(t.toLowerCase())); if (e) e.click(); return !!e; }, sel, texto),
    acciones: async (idx = 0, clase) => {
      await page.evaluate((i) => [...document.querySelectorAll(".acciones-menu-btn")].filter((x) => x.offsetParent !== null)[i]?.click(), idx); await esperar(450);
      if (clase) { await page.evaluate((k) => document.querySelector(`.acciones-item.${k}`)?.click(), clase); await esperar(1200); }
    },
    filtrar: async (sel, valor) => { const el = await page.$(sel); if (!el) return; await el.focus(); await page.$eval(sel, (e) => e.select()); await page.keyboard.type(valor); await esperar(1600); },
  };
  let anterior = null;
  for (const c of lista) {
    const archivo = path.join(SALIDA, `${c.numero}-${c.id}.jpg`);
    if (c.pdf) {
      const token = ADMIN;
      const html = await htmlDePDF(c.pdf, token);
      const tmp = path.join(os.tmpdir(), `manual-${c.id}.html`);
      fs.writeFileSync(tmp, html);
      await page.setViewport({ width: 794, height: 1123 });
      await page.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
      await esperar(700);
      await page.screenshot({ path: archivo, type: "jpeg", quality: 85 });
      console.log("ok", c.numero, c.id);
      anterior = null;
      continue;
    }
    await page.setViewport(c.movil ? { width: 390, height: 844, deviceScaleFactor: 1 } : { width: 1366, height: 860 });
    const token = c.token === "tecnico" ? TOMAS : ADMIN;
    if (anterior !== (c.sinSesion ? "sin" : token)) {
      await page.goto(APP + "/login", { waitUntil: "domcontentloaded" });
      await page.evaluate((t) => { if (t) localStorage.setItem("token", t); else localStorage.removeItem("token"); }, c.sinSesion ? null : token);
      anterior = c.sinSesion ? "sin" : token;
    }
    await ctx.ir(c.ruta);
    if (c.preparar) await c.preparar(ctx);
    const faltan = c.marcas ? await marcar(page, c.marcas) : [];
    if (faltan.length) console.log("  AVISO", c.id, "no encontró las marcas", faltan.join(","));
    // Recorte automático: hasta donde llega el contenido (sin el espacio en blanco de abajo); si la pantalla es más alta que la ventana se captura entera
    const opciones = { path: archivo, type: "jpeg", quality: 85, fullPage: false, captureBeyondViewport: true };
    if (!c.clip) {
      const alto = await page.evaluate(() => {
        const bajos = [...document.querySelectorAll(".container > *, .acciones-dropdown")].map((e) => e.getBoundingClientRect().bottom + scrollY);
        return Math.min(Math.max(...bajos, 0) + 28, document.documentElement.scrollHeight);
      });
      const ancho = c.movil ? 390 : 1366;
      Object.assign(opciones, { clip: { x: 0, y: 0, width: ancho, height: Math.max(alto, 300) } });
    }
    if (c.clip) {
      const r = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.max(b.left + scrollX - 14, 0), y: Math.max(b.top + scrollY - 14, 0), width: b.width + 28, height: b.height + 28 }; }, c.clip);
      if (r) Object.assign(opciones, { clip: r, fullPage: false, captureBeyondViewport: true });
    }
    await page.screenshot(opciones);
    await quitarMarcas(page);
    console.log("ok", c.numero, c.id);
  }
  await browser.close();
  if (errores.length) console.log("errores de JavaScript durante las capturas:", [...new Set(errores)].join(" | "));
}
main().catch((e) => { console.error(e); process.exit(1); });
