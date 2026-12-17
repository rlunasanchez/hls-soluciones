// Importa el script T-SQL del sistema antiguo (respaldo `08-09-26.sql`, base 'ods') a una base MySQL NUEVA del proyecto.
// Solo LEE el archivo; CREA la base indicada (si existe, la borra y la vuelve a crear), nunca la de DB_NAME del .env.
// Uso (desde la raiz del proyecto): node scripts/importar-sistema-antiguo.cjs RUTA/08-09-26.sql [nombre_base] [--solo-analizar]
// Reglas: clientes sin RUT (o RUT invalido) = "19"; se unen clientes repetidos por RUT (o por nombre si no tienen), contactos,
// direcciones y equipos repetidos; contactos de clientes Persona se omiten; OT eliminadas no se importan. Detalle en CAMBIOS.md v2.308.
const path = require("path");
const { createRequire } = require("module");
const RAIZ = path.resolve(__dirname, "..");
const req = createRequire(path.join(RAIZ, "backend", "package.json"));
const mysql = req("mysql2/promise"); req("dotenv").config({ path: path.join(RAIZ, "backend", ".env") });
const fs = require("fs");

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const ARCHIVO = args[0];
if (!ARCHIVO || !fs.existsSync(ARCHIVO)) { console.error("Indique la ruta del archivo 08-09-26.sql"); process.exit(1); }
const BASE = args[1] || "hls_importacion";
const SOLO_ANALIZAR = process.argv.includes("--solo-analizar");
if (BASE === process.env.DB_NAME) { console.error("Esa es la base de trabajo del .env: no se toca."); process.exit(1); }

// ---------- 1. lectura del script T-SQL ----------
const QUERIDAS = new Set(["empresa", "individuo", "contactos", "direcciones", "equipo", "marca", "tipo_equipo", "comuna", "ciudad", "tecnico", "orden_de_servicio"]);
function leerTablas() {
  const txt = fs.readFileSync(ARCHIVO, "utf8");
  const tablas = {}; QUERIDAS.forEach((t) => (tablas[t] = []));
  const re = /^INSERT INTO \[dbo\]\.\[(\w+)\] \(([^)]*)\) VALUES \(/gm;
  let m;
  while ((m = re.exec(txt))) {
    if (!QUERIDAS.has(m[1])) continue;
    const cols = m[2].split(",").map((c) => c.trim().replace(/[\[\]]/g, ""));
    let i = re.lastIndex; const vals = [];
    for (;;) {
      while (txt[i] === " ") i++;
      if (txt[i] === "N" && txt[i + 1] === "'") i++;
      if (txt[i] === "'") {
        let s = ""; i++;
        for (;;) { if (txt[i] === "'") { if (txt[i + 1] === "'") { s += "'"; i += 2; continue; } i++; break; } s += txt[i++]; }
        vals.push(s);
      } else {
        let j = i; while (txt[j] !== "," && txt[j] !== ")") j++;
        const tk = txt.slice(i, j).trim(); vals.push(tk === "NULL" ? null : Number(tk)); i = j;
      }
      while (txt[i] === " ") i++;
      if (txt[i] === ",") { i++; continue; }
      if (txt[i] === ")") { i++; break; }
      throw new Error("formato inesperado en " + m[1] + " cerca de " + txt.slice(i, i + 40));
    }
    const o = {}; cols.forEach((c, k) => (o[c] = vals[k]));
    tablas[m[1]].push(o); re.lastIndex = i;
  }
  return tablas;
}

// ---------- 2. limpieza ----------
const limpio = (v, max) => { let s = v == null ? "" : String(v).replace(/\s+/g, " ").trim(); return max ? s.slice(0, max) : s; };
const mayus = (v, max) => limpio(v, max).toUpperCase();
const textoLargo = (v) => (v == null ? "" : String(v).replace(/\r/g, "").trim().toUpperCase());
const fono = (v, max) => limpio(v).replace(/[^0-9+]/g, "").slice(0, max);
const emailOk = (v) => { const e = limpio(v, 100).toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : ""; };
const norm = (v) => limpio(v).toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z0-9]/g, "");
const fechaSQL = (v) => { const s = limpio(v); const m = s.match(/^(\d{4})(\d{2})(\d{2})/); return m ? `${m[1]}-${m[2]}-${m[3]}` : null; };
const fechaHora = (v) => { const s = limpio(v); const m = s.match(/^(\d{4})(\d{2})(\d{2}) (\d{2}):(\d{2}):(\d{2})/); return m ? `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6]}` : fechaSQL(v); };
const fechaDMA = (v) => { const m = limpio(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null; };
const normRut = (v) => String(v || "").toUpperCase().replace(/[^0-9K]/g, "");
function rutValido(rut) {
  const m = normRut(rut).match(/^(\d{6,8})([0-9K])$/); if (!m || parseInt(m[1], 10) < 100000) return false;
  let s = 0, mul = 2; for (const d of m[1].split("").reverse()) { s += d * mul; mul = mul === 7 ? 2 : mul + 1; }
  const r = 11 - (s % 11); return m[2] === (r === 11 ? "0" : r === 10 ? "K" : String(r));
}
const rutFormato = (rut) => { const n = normRut(rut); return n.slice(0, -1).replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.") + "-" + n.slice(-1); };

// ---------- 3. transformación ----------
function transformar(T) {
  const st = {}; const cuenta = (k, n = 1) => (st[k] = (st[k] || 0) + n);
  const comuna = new Map(T.comuna.map((c) => [c.id, c])); const ciudad = new Map(T.ciudad.map((c) => [c.id, c.descripcion]));
  const tipos = new Map(T.tipo_equipo.map((t) => [t.id, mayus(t.descripcion, 100)]));
  const marca = new Map(T.marca.map((m) => [m.id, mayus(m.descripcion, 100)]));
  const ubic = (idc) => { const c = comuna.get(idc); return c ? { comuna: mayus(c.descripcion, 100), ciudad: mayus(ciudad.get(c.id_ciudad), 100) } : { comuna: "", ciudad: "" }; };
  const tecnicos = new Map(); const indiv = new Map(T.individuo.map((x) => [x.id, x]));
  T.tecnico.forEach((t) => tecnicos.set(t.id, indiv.get(t.id_individuo)));
  const idsTecnicoPersona = new Set(T.tecnico.map((t) => t.id_individuo));

  const ots = T.orden_de_servicio.filter((o) => { const e = limpio(o.estado).toUpperCase(); if (e === "ELIMINADO") { cuenta("OT eliminadas (no se importan)"); return false; } return true; });
  const personasConOT = new Set(ots.filter((o) => limpio(o.tipo_entidad) === "PERSONA").map((o) => o.id_entidad));
  const empresasConOT = new Set(ots.filter((o) => limpio(o.tipo_entidad) === "EMPRESA").map((o) => o.id_entidad));

  // --- clientes: candidatos
  const cand = [];
  T.empresa.forEach((e) => {
    const est = limpio(e.estado).toUpperCase();
    if (est === "ELIMINADO" && !empresasConOT.has(e.id)) { cuenta("empresas eliminadas sin OT (no se importan)"); return; }
    const u = ubic(e.id_comuna);
    cand.push({ tipo: "EMPRESA", vid: e.id, nombre: mayus(e.razon_social, 255), giro: mayus(e.giro, 100), rut: limpio(e.rut), direccion: mayus(e.direccion, 255), ...u, telefono: fono(e.fono, 20), email: "", activo: est.startsWith("INACT") ? 0 : 1 });
  });
  T.individuo.forEach((p) => {
    const esCliente = limpio(p.cliente).toUpperCase() === "SI" || personasConOT.has(p.id);
    if (!esCliente) return;
    if (idsTecnicoPersona.has(p.id) && !personasConOT.has(p.id)) return;
    const est = limpio(p.estado).toUpperCase(); const u = ubic(p.id_comuna);
    cand.push({ tipo: "PERSONA", vid: p.id, nombre: mayus(p.nombre, 255), giro: "", rut: limpio(p.rut), direccion: mayus(p.direccion, 255), ...u, telefono: fono(p.fono, 20), email: emailOk(p.email), activo: est.startsWith("INACT") ? 0 : 1 });
  });
  cuenta("clientes en el sistema antiguo (candidatos)", cand.length);

  // --- clientes: RUT (vacío o inválido = "19") y deduplicación
  const clientes = []; const porKey = new Map(); const mapa = { EMPRESA: new Map(), PERSONA: new Map() };
  cand.forEach((c) => {
    if (!c.nombre) { cuenta("clientes sin nombre (no se importan)"); return; }
    let rut = "19";
    if (rutValido(c.rut)) rut = rutFormato(c.rut); else if (limpio(c.rut)) cuenta("RUT inválido reemplazado por 19");
    else cuenta("sin RUT → 19");
    c.rutFinal = rut;
    const key = rut !== "19" ? "R" + normRut(rut) : "N" + norm(c.nombre);
    if (porKey.has(key)) { const k = porKey.get(key); mapa[c.tipo].set(c.vid, k); cuenta(rut !== "19" ? "clientes repetidos por RUT (unidos)" : "clientes repetidos por nombre sin RUT (unidos)");
      if (!k.email && c.email) k.email = c.email; if (!k.telefono && c.telefono) k.telefono = c.telefono; if (!k.direccion && c.direccion) { k.direccion = c.direccion; k.ciudad = c.ciudad; k.comuna = c.comuna; } return; }
    c.id = clientes.length + 1; c.codigo = "CL-" + String(c.id).padStart(4, "0"); clientes.push(c); porKey.set(key, c); mapa[c.tipo].set(c.vid, c);
  });
  cuenta("clientes a importar", clientes.length); cuenta("  de ellos EMPRESA", clientes.filter((c) => c.tipo === "EMPRESA").length); cuenta("  de ellos PERSONA", clientes.filter((c) => c.tipo === "PERSONA").length);

  // --- direcciones (catálogo) + vínculos
  const direcciones = []; const dirKey = new Map(); const dirVieja = new Map(); const vincDir = new Map();
  const agregarDir = (texto, u) => {
    const t = mayus(texto, 255); if (!t || t === "POR DEFECTO") return null;
    const k = norm(t) + "|" + norm(u.comuna); if (dirKey.has(k)) { cuenta("direcciones repetidas (unidas)"); return dirKey.get(k); }
    const d = { id: direcciones.length + 1, codigo: "DI-" + String(direcciones.length + 1).padStart(4, "0"), direccion: t, ciudad: u.ciudad, comuna: u.comuna };
    direcciones.push(d); dirKey.set(k, d); return d;
  };
  const vincular = (cliente, d) => { if (!cliente || !d) return; const k = cliente.id + "|" + d.id; if (vincDir.has(k)) return; vincDir.set(k, { cliente_id: cliente.id, direccion_id: d.id, orden: [...vincDir.values()].filter((v) => v.cliente_id === cliente.id).length }); };
  T.direcciones.forEach((d) => {
    if (!d.id_entidad) return;
    const cl = mapa[limpio(d.tipo_entidad)]?.get(d.id_entidad);
    if (!cl) { cuenta("direcciones de un cliente que no se importó (omitidas)"); return; }
    const nd = agregarDir(d.direccion, ubic(d.id_comuna)); if (!nd) return;
    dirVieja.set(d.id, nd); vincular(cl, nd);
  });
  clientes.filter((c) => c.tipo === "PERSONA" && c.direccion).forEach((c) => vincular(c, agregarDir(c.direccion, { ciudad: c.ciudad, comuna: c.comuna })));
  cuenta("direcciones a importar", direcciones.length);

  // --- contactos (catálogo) + vínculos (solo de clientes Empresa)
  const contactos = []; const ctoKey = new Map(); const ctoViejo = new Map(); const vincCto = new Map();
  T.contactos.forEach((c) => {
    const tipo = limpio(c.tipo_entidad_contacto);
    const cl = mapa[tipo]?.get(c.id_entidad_contacto);
    if (!cl) { cuenta("contactos de un cliente que no se importó (omitidos)"); return; }
    if (cl.tipo === "PERSONA") { cuenta("contactos de clientes Persona (omitidos: la persona no tiene contacto)"); return; }
    const p = indiv.get(c.id_individuo); if (!p) { cuenta("contactos sin persona (omitidos)"); return; }
    const nombre = mayus(p.nombre, 100); if (!nombre) return;
    const email = emailOk(c.email) || emailOk(p.email); const tel = fono(c.fono, 20) || fono(p.fono, 20);
    const k = norm(nombre) + "|" + email;
    let ct = ctoKey.get(k);
    if (ct) cuenta("contactos repetidos (unidos)");
    else { ct = { id: contactos.length + 1, codigo: "CO-" + String(contactos.length + 1).padStart(4, "0"), nombre, email, fono: tel, cargo: mayus(c.cargo || p.ocupacion, 100) }; contactos.push(ct); ctoKey.set(k, ct); }
    ctoViejo.set(c.id, ct);
    const kv = cl.id + "|" + ct.id;
    if (!vincCto.has(kv)) vincCto.set(kv, { cliente_id: cl.id, contacto_id: ct.id, orden: [...vincCto.values()].filter((v) => v.cliente_id === cl.id).length });
  });
  cuenta("contactos a importar", contactos.length);

  // --- equipos (catálogo)
  const equipos = []; const eqKey = new Map(); const eqViejo = new Map();
  T.equipo.forEach((e) => {
    const modelo = mayus(e.modelo, 100), mar = marca.get(e.id_marca) || "";
    // la descripción casi siempre está vacía en el sistema antiguo: se usa el tipo de equipo (IMPRESORA, MULTIFUNCIONAL…)
    const nombre = mayus(e.descripcion, 100) || tipos.get(e.id_tipo_equipo) || "";
    if (nombre.length < 2 || (!modelo && !mar && !limpio(e.descripcion))) { cuenta("equipos sin datos (omitidos)"); return; }
    const k = norm(nombre) + "|" + norm(modelo) + "|" + norm(mar);
    let q = eqKey.get(k);
    if (q) cuenta("equipos repetidos (unidos)");
    else { q = { id: equipos.length + 1, codigo: "EQ-" + String(equipos.length + 1).padStart(4, "0"), equipo: nombre, modelo, marca: mar }; equipos.push(q); eqKey.set(k, q); }
    eqViejo.set(e.id, q);
  });
  cuenta("equipos a importar", equipos.length);

  // --- órdenes de trabajo
  const ordenes = []; const usados = new Set(); const maxPorAnio = {};
  const aOrden = ots.map((o) => ({ o, anio: (fechaSQL(o.fecha_creacion) || fechaSQL(o.fingreso) || "2000").slice(0, 4) }));
  aOrden.forEach(({ o, anio }) => { const n = parseInt(limpio(o.folio) || limpio(o.numero), 10); if (n) maxPorAnio[anio] = Math.max(maxPorAnio[anio] || 0, n); });
  aOrden.sort((a, b) => a.o.id - b.o.id).forEach(({ o, anio }) => {
    const cl = mapa[limpio(o.tipo_entidad)]?.get(o.id_entidad);
    if (!cl) cuenta("OT sin cliente en el mantenedor (queda con cliente vacío y sin vínculo)");
    let n = parseInt(limpio(o.folio) || limpio(o.numero), 10); let num = n ? `OT-${anio}-${String(n).padStart(5, "0")}` : "";
    if (!num || usados.has(num)) { if (num) cuenta("N.º de OT repetido (se le asignó uno libre)"); else cuenta("OT sin folio (se le asignó número)"); maxPorAnio[anio] = (maxPorAnio[anio] || 0) + 1; num = `OT-${anio}-${String(maxPorAnio[anio]).padStart(5, "0")}`; }
    usados.add(num);
    const eq = eqViejo.get(o.id_equipo); const cto = ctoViejo.get(o.id_contacto); const dir = dirVieja.get(o.id_direccion);
    const tec = tecnicos.get(o.id_tecnico);
    if (o.id_contacto && !cto) cuenta("OT cuyo contacto ya no existe (contacto vacío)");
    const est = limpio(o.estado).toUpperCase();
    const fCre = fechaHora(o.fecha_creacion) || fechaHora(o.fecha_modificacion) || fechaHora(o.fingreso);
    if (!fCre) cuenta("OT sin ninguna fecha (se usa 2000-01-01)");
    const fing = fechaSQL(o.fingreso), fter = fechaSQL(o.ftermino) || fechaDMA(o.fecha_termino), fent = fechaSQL(o.fentrega), fcom = fechaSQL(o.fcompra);
    const gar = ["SI", "S", "1"].includes(limpio(o.garantia).toUpperCase()) ? 1 : 0;
    ordenes.push({
      numero_orden: num, fecha: (fCre || "2000-01-01").slice(0, 10), es_garantia: gar,
      fecha_ingreso: fing, fecha_ingreso_check: fing ? 1 : 0, fecha_termino: fter, fecha_termino_check: fter ? 1 : 0,
      fecha_entrega: fent, fecha_entrega_check: fent ? 1 : 0, fecha_compra: fcom, fecha_compra_check: fcom ? 1 : 0,
      cliente: cl ? cl.nombre : "(SIN CLIENTE)", direccion: dir ? dir.direccion : cl ? cl.direccion : "", ciudad: dir ? dir.ciudad : cl ? cl.ciudad : "", comuna: dir ? dir.comuna : cl ? cl.comuna : "",
      rut: cl ? cl.rutFinal : "", contacto: cto ? cto.nombre : "", fono_contacto: cto ? cto.fono : "", email_contacto: cto ? cto.email : "", cargo_contacto: cto ? cto.cargo : "",
      fono_principal: cl ? cl.telefono : "", email: cl ? cl.email : "",
      tecnico_asignado: tec ? mayus(tec.nombre, 200) : "SIN TECNICO", actividad: textoLargo(o.actividad_tecnico),
      equipo: eq ? eq.equipo : "", modelo: eq ? eq.modelo : "", marca: eq ? eq.marca : "", serie: mayus(o.serie, 100),
      contador_pag_out: mayus(o.contador_paginas, 50), nivel_tinta: mayus(o.nivel_tintas, 100), insumo1: mayus(o.insumo1, 100), insumo2: mayus(o.insumo2, 100),
      averia: textoLargo(o.falla), observaciones: (est === "ANULADO" ? "ORDEN ANULADA EN EL SISTEMA ANTIGUO. " : "") + textoLargo(o.observaciones),
      cliente_id: cl ? cl.id : null, cliente_tipo: cl ? cl.tipo : "EMPRESA", equipo_id: eq ? eq.id : null, contacto_id: cto ? cto.id : null, direccion_id: dir ? dir.id : null,
      fecha_creacion: fCre ? (fCre.length === 10 ? fCre + " 00:00:00" : fCre) : "2000-01-01 00:00:00",
    });
    if (est === "ANULADO") cuenta("OT anuladas (importadas con aviso en observaciones)");
  });
  cuenta("órdenes de trabajo a importar", ordenes.length);
  return { st, clientes, direcciones, contactos, equipos, ordenes, vincDir: [...vincDir.values()], vincCto: [...vincCto.values()] };
}

// ---------- 4. carga en MySQL ----------
async function insertar(c, tabla, filas, cols) {
  for (let i = 0; i < filas.length; i += 400) {
    const lote = filas.slice(i, i + 400).map((f) => cols.map((k) => (f[k] === undefined ? null : f[k])));
    await c.query(`INSERT INTO ${tabla} (${cols.join(",")}) VALUES ?`, [lote]);
  }
}
(async () => {
  console.log("Leyendo", ARCHIVO, "…"); const T = leerTablas();
  console.log("Filas leídas:", Object.entries(T).map(([k, v]) => `${k} ${v.length}`).join(", "));
  const R = transformar(T);
  console.log("\n== RESUMEN ==", "\n" + Object.entries(R.st).map(([k, v]) => `  ${k}: ${v}`).join("\n"));
  console.log(`  vínculos cliente-contacto: ${R.vincCto.length}, cliente-dirección: ${R.vincDir.length}`);
  if (SOLO_ANALIZAR) return;
  const c = await mysql.createConnection({ host: process.env.DB_HOST, port: process.env.DB_PORT, user: process.env.DB_USER, password: process.env.DB_PASSWORD, multipleStatements: true });
  await c.query(`DROP DATABASE IF EXISTS \`${BASE}\`; CREATE DATABASE \`${BASE}\` CHARACTER SET utf8mb4; USE \`${BASE}\`;`);
  await c.query(fs.readFileSync(path.join(RAIZ, "backend", "crear_tablas.sql"), "utf8"));
  await c.query("SET FOREIGN_KEY_CHECKS=0");
  const cl = R.clientes.map((x) => ({ ...x, razon_social: x.nombre, rut: x.rutFinal }));
  await insertar(c, "clientes", cl, ["id", "codigo", "tipo", "razon_social", "giro", "rut", "direccion", "ciudad", "comuna", "telefono", "email", "activo"]);
  await insertar(c, "contactos", R.contactos, ["id", "codigo", "nombre", "email", "fono", "cargo"]);
  await insertar(c, "direcciones", R.direcciones, ["id", "codigo", "direccion", "ciudad", "comuna"]);
  await insertar(c, "equipos", R.equipos, ["id", "codigo", "equipo", "modelo", "marca"]);
  await insertar(c, "cliente_contactos", R.vincCto, ["cliente_id", "contacto_id", "orden"]);
  await insertar(c, "cliente_direcciones", R.vincDir, ["cliente_id", "direccion_id", "orden"]);
  const colsOT = Object.keys(R.ordenes[0]);
  await insertar(c, "ordenes_trabajo", R.ordenes, colsOT);
  await c.query("SET FOREIGN_KEY_CHECKS=1");
  const cuentas = {}; for (const t of ["clientes", "contactos", "direcciones", "equipos", "cliente_contactos", "cliente_direcciones", "ordenes_trabajo"]) { const [r] = await c.query(`SELECT COUNT(*) n FROM ${t}`); cuentas[t] = r[0].n; }
  console.log("CARGADO en la base", BASE, cuentas);
  await c.end();
})().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
