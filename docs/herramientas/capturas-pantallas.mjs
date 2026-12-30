// Captura todas las pantallas del programa (y varios formularios) de una compilación servida con `vite preview`, para compararlas antes y después de un
// cambio de CSS. Ver docs/PLAN_CARGA_POR_PANTALLAS.md (método completo). Uso, desde cualquier carpeta:
//   PUPPETEER_DIR=<carpeta donde se hizo `npm i puppeteer-core`> node docs/herramientas/capturas-pantallas.mjs <etiqueta> [carpeta_de_salida]
// Variables opcionales: CHROME_PATH (por defecto el Chrome de Windows), URL (por defecto http://localhost:5174).
// Requisitos: backend local en marcha con una base de PRUEBA que tenga al menos 1 OT, 1 cotización, 1 OC y 1 cliente (nunca la base del cliente),
// y la compilación a probar servida en el puerto 5174 (`vite preview --port 5174 --outDir <dist>`, compilada con VITE_API_URL apuntando a ese backend).
// Genera capturas `rg-<etiqueta>-<pantalla>.png`; luego se comparan dos etiquetas píxel a píxel (ver el método). No lee ni guarda claves: firma un token de
// prueba con el JWT_SECRET del .env local del backend.
import { createRequire } from "module"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const aqui = path.dirname(fileURLToPath(import.meta.url)); const BACKEND = path.resolve(aqui, "../../backend");
const jwt = createRequire(BACKEND + "/package.json")("jsonwebtoken");
const puppeteer = createRequire((process.env.PUPPETEER_DIR || ".") + "/package.json")("puppeteer-core");
const secret = fs.readFileSync(BACKEND + "/.env", "utf8").match(/^JWT_SECRET=(.*)$/m)[1].trim();
const T = jwt.sign({ usuario: "prueba", nombre: "Usuario Prueba", email: "prueba@hls.cl", rol: "admin" }, secret, { expiresIn: "1h" });
const URL_BASE = process.env.URL || "http://localhost:5174"; const SALIDA = process.argv[3] || ".";
const E = (ms) => new Promise((r) => setTimeout(r, ms));
const et = process.argv[2]; if (!et) { console.error("Falta la etiqueta (antes / despues)"); process.exit(1); }
const br = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" });
const errores = [];
async function ir(ancho, ruta, nombre, pasos) {
  const p = await br.newPage(); await p.setViewport({ width: ancho, height: 900, isMobile: ancho < 800, hasTouch: ancho < 800 });
  p.on("pageerror", (e) => errores.push(`${nombre}: ${e.message}`)); p.on("requestfailed", (r) => errores.push(`${nombre}: falló ${r.url().split("/").pop()}`));
  await p.goto(URL_BASE + "/login", { waitUntil: "domcontentloaded" }); await p.evaluate((t) => localStorage.setItem("token", t), T);
  await p.goto(URL_BASE + ruta, { waitUntil: "networkidle2" }); await E(5000);
  // sin animaciones ni cursor parpadeante: así dos capturas iguales salen idénticas
  await p.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }" });
  if (pasos) { await pasos(p); await E(2500); }
  await p.screenshot({ path: path.join(SALIDA, `rg-${et}-${nombre}.png`), fullPage: true }); await p.close();
}
const abrirEditar = (sel) => async (p) => { await p.evaluate((s) => document.querySelector(s + " button[aria-label='Acciones']")?.click(), sel); await E(500); await p.evaluate(() => [...document.querySelectorAll(".acciones-item")].find((x) => /editar/i.test(x.textContent))?.click()); await E(3500); };
const clic = (re) => async (p) => { await p.evaluate((src) => [...document.querySelectorAll("button")].find((x) => new RegExp(src, "i").test(x.textContent.trim()))?.click(), re); await E(1500); };
for (const [ruta, n] of [["/home", "home"], ["/clientes", "clientes"], ["/contactos", "contactos"], ["/direcciones", "direcciones"], ["/equipos", "equipos"], ["/informes", "informes"], ["/usuarios", "usuarios"], ["/orden-trabajo", "ot"], ["/cotizaciones", "cot"], ["/orden-compra", "oc"]]) await ir(1366, ruta, n);
await ir(1366, "/orden-trabajo", "ot-editar", abrirEditar("tbody tr"));
await ir(1366, "/cotizaciones", "cot-editar", abrirEditar("tbody tr"));
await ir(1366, "/orden-compra", "oc-editar", abrirEditar("tbody tr"));
await ir(1366, "/clientes", "clientes-nuevo", clic("nuevo cliente|nueva"));
await ir(1366, "/contactos", "contactos-nuevo", clic("nuevo|nueva"));
await ir(1366, "/equipos", "equipos-nuevo", clic("nuevo|nueva"));
await ir(1366, "/orden-trabajo", "ot-nueva", clic("nueva orden"));
await ir(375, "/home", "m-home"); await ir(375, "/orden-trabajo", "m-ot"); await ir(375, "/cotizaciones", "m-cot"); await ir(375, "/clientes", "m-clientes");
await ir(375, "/cotizaciones", "m-cot-editar", abrirEditar(".data-card"));
await br.close();
console.log("capturas listas. errores de consola/red:", errores.length ? [...new Set(errores)].join(" | ") : "ninguno");
