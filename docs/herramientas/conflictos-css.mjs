// Busca reglas CSS con el MISMO selector (y el mismo @media) en más de un archivo de frontend/src/styles: con valores distintos (dependen del orden de carga)
// o con los mismos (duplicado inútil). Uso, desde la carpeta frontend/ (necesita `postcss`, que ya viene con Vite):
//   node ../docs/herramientas/conflictos-css.mjs
// No ve conflictos entre selectores DISTINTOS que apuntan al mismo elemento (esos solo se descubren comparando capturas, ver docs/PLAN_CARGA_POR_PANTALLAS.md).
import postcss from "postcss"; import fs from "fs"; import path from "path";
const dir = "src/styles"; const mapa = new Map();
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".css"))) {
  const raiz = postcss.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  raiz.walkRules((r) => {
    if (r.parent?.type === "atrule" && /keyframes/i.test(r.parent.name)) return;
    const ctx = r.parent?.type === "atrule" ? `@${r.parent.name} ${r.parent.params}` : "";
    const decl = {}; r.walkDecls((d) => { decl[d.prop] = d.value + (d.important ? " !important" : ""); });
    for (const s of r.selectors) { const k = ctx + " | " + s.replace(/\s+/g, " ").trim(); if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push({ f, decl }); }
  });
}
let iguales = 0, distintos = 0; const lineasD = [], lineasI = [];
for (const [k, lista] of mapa) {
  const archivos = [...new Set(lista.map((x) => x.f))]; if (archivos.length < 2) continue;
  const props = new Set(lista.flatMap((x) => Object.keys(x.decl)));
  const conflictivas = [...props].filter((p) => new Set(lista.filter((x) => p in x.decl).map((x) => x.decl[p])).size > 1 && lista.filter((x) => p in x.decl).length > 1);
  const repetidas = [...props].filter((p) => [...new Set(lista.filter((x) => p in x.decl).map((x) => x.f))].length > 1);
  if (conflictivas.length) { distintos++; lineasD.push(`${k}  [${archivos.join(", ")}] valores distintos en: ${conflictivas.join(", ")}`); }
  else if (repetidas.length) { iguales++; lineasI.push(`${k}  [${archivos.join(", ")}] repite: ${repetidas.join(", ")}`); }
}
console.log("selectores repetidos en varios archivos con valores DISTINTOS (dependen del orden):", distintos);
lineasD.forEach((l) => console.log("  D", l.slice(0, 210)));
console.log("\nselectores repetidos con los MISMOS valores (duplicado inútil):", iguales);
lineasI.forEach((l) => console.log("  I", l.slice(0, 210)));
