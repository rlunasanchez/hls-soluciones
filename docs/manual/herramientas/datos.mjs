// Datos FICTICIOS para las capturas del manual (se siembran por la API en una base de PRUEBA; nunca se usan datos reales).
// uso: node datos.mjs  (con el backend de prueba en el puerto 5099; ver README.md)
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const B = path.join(RAIZ, "backend");
export const API = process.env.API_URL || "http://localhost:5099";
const jwt = createRequire(B + "/package.json")("jsonwebtoken");
const secret = fs.readFileSync(B + "/.env", "utf8").match(/^JWT_SECRET=(.*)$/m)[1].trim();
export const token = (usuario, nombre, rol = "tecnico") => jwt.sign({ usuario, nombre, email: `${usuario}@hls.cl`, rol }, secret, { expiresIn: "6h" });
export const ADMIN = token("admin", "Administrador HLS", "admin");
export const TOMAS = token("treyes", "Tomás Reyes");
export const CAMILA = token("csoto", "Camila Soto");
const api = async (m, r, b, t = ADMIN) => { const x = await fetch(`${API}/api${r}`, { method: m, headers: { "x-auth-token": t, "content-type": "application/json" }, body: b ? JSON.stringify(b) : undefined }); const j = await x.json().catch(() => ({})); if (x.status >= 400) console.log("  aviso", m, r, x.status, j.msg || ""); return j; };

// RUT chileno válido a partir de su número base
const rut = (n) => { let s = 1, m = n, suma = 0, f = 2; for (const d of String(n).split("").reverse()) { suma += Number(d) * f; f = f === 7 ? 2 : f + 1; } const r = 11 - (suma % 11); return `${n}-${r === 11 ? "0" : r === 10 ? "K" : r}`; };
const hoy = new Date();
const dia = (n) => { const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

if (process.argv[1].endsWith("datos.mjs")) {
  // ---- Contactos, direcciones y equipos del catálogo
  const contactos = {};
  for (const [clave, nombre, email, fono, cargo] of [
    ["maria", "MARÍA GONZÁLEZ ROJAS", "mgonzalez@comercialandes.cl", "+56987654321", "JEFA DE COMPRAS"],
    ["pedro", "PEDRO NÚÑEZ VERA", "pnunez@comercialandes.cl", "+56976543210", "CONTABILIDAD"],
    ["luis", "LUIS ARAYA MORA", "laraya@importadorasur.cl", "+56965432109", "GERENTE DE OPERACIONES"],
    ["sofia", "SOFÍA CAMPOS LEIVA", "scampos@serviciosmarino.cl", "+56954321098", "ADMINISTRACIÓN"],
  ]) contactos[clave] = (await api("POST", "/contactos", { nombre, email, fono, cargo }, TOMAS)).id;
  const direcciones = {};
  for (const [clave, direccion, ciudad, comuna] of [
    ["prov", "AV. PROVIDENCIA 1234 OF. 501", "SANTIAGO", "PROVIDENCIA"], ["leones", "LOS LEONES 450", "SANTIAGO", "PROVIDENCIA"],
    ["sur", "CAMINO LONQUÉN 8820 BODEGA 12", "SANTIAGO", "SAN BERNARDO"], ["mar", "AV. LIBERTAD 780", "VIÑA DEL MAR", "VIÑA DEL MAR"],
    ["casa1", "PASAJE LOS ALAMOS 125", "SANTIAGO", "ÑUÑOA"], ["casa2", "CALLE ROBLE 3340 DEPTO 22", "SANTIAGO", "MAIPÚ"],
  ]) direcciones[clave] = (await api("POST", "/direcciones", { direccion, ciudad, comuna }, TOMAS)).id;
  for (const [equipo, marca, modelo, serie] of [
    ["IMPRESORA MULTIFUNCIONAL", "BROTHER", "MFC-L6915DW", ""], ["IMPRESORA LÁSER", "BROTHER", "HL-L5200DW", ""], ["IMPRESORA DE ETIQUETAS", "BROTHER", "QL-820NWB", ""],
    ["ESCÁNER", "BROTHER", "ADS-2800W", ""], ["IMPRESORA MULTIFUNCIONAL", "EPSON", "L3250", ""], ["PLOTTER", "HP", "DESIGNJET T230", ""],
  ]) await api("POST", "/equipos", { equipo, marca, modelo, serie }, CAMILA);

  // ---- Clientes (3 empresas y 2 personas)
  const cl = {};
  const crear = async (clave, d, t) => { const r = await api("POST", "/clientes", d, t); cl[clave] = { id: r.id, ...d }; };
  await crear("andes", { razon_social: "COMERCIAL ANDES SPA", rut: rut(76123456), giro: "VENTA DE INSUMOS COMPUTACIONALES", direccion: "AV. PROVIDENCIA 1234 OF. 501", ciudad: "SANTIAGO", comuna: "PROVIDENCIA", telefono: "+56229876543", email: "contacto@comercialandes.cl", contacto_ids: [contactos.maria, contactos.pedro], direccion_ids: [direcciones.prov, direcciones.leones] }, TOMAS);
  await crear("sur", { razon_social: "IMPORTADORA DEL SUR LTDA", rut: rut(77654321), giro: "IMPORTACIÓN Y DISTRIBUCIÓN", direccion: "CAMINO LONQUÉN 8820", ciudad: "SANTIAGO", comuna: "SAN BERNARDO", telefono: "+56227654321", email: "ventas@importadorasur.cl", contacto_ids: [contactos.luis], direccion_ids: [direcciones.sur] }, CAMILA);
  await crear("marino", { razon_social: "SERVICIOS MARINO SPA", rut: rut(76987654), giro: "SERVICIOS PORTUARIOS", direccion: "AV. LIBERTAD 780", ciudad: "VIÑA DEL MAR", comuna: "VIÑA DEL MAR", telefono: "+56322123456", email: "info@serviciosmarino.cl", contacto_ids: [contactos.sofia], direccion_ids: [direcciones.mar] }, TOMAS);
  await crear("juan", { tipo: "PERSONA", razon_social: "JUAN PÉREZ SOTO", rut: rut(12345678), telefono: "+56912345678", email: "juan.perez@correo.cl", direccion_ids: [direcciones.casa1] }, CAMILA);
  await crear("andrea", { tipo: "PERSONA", razon_social: "ANDREA MUÑOZ DÍAZ", rut: rut(15678901), telefono: "+56998765432", email: "andrea.munoz@correo.cl", direccion_ids: [direcciones.casa2] }, TOMAS);

  // ---- Órdenes de trabajo (distintos estados y usuarios; así la lista muestra estados y técnicos distintos)
  const ots = [];
  const baseOT = (c, contacto, dir, extra) => ({
    cliente: c.razon_social, clienteId: c.id, rut: c.rut, clienteTipo: c.tipo || "EMPRESA", fonoPrincipal: c.telefono, email: c.email,
    contacto: contacto?.nombre || "", fonoContacto: contacto?.fono || "", emailContacto: contacto?.email || "", cargoContacto: contacto?.cargo || "",
    direccion: dir?.direccion || "", ciudad: dir?.ciudad || "", comuna: dir?.comuna || "", ...extra,
  });
  const ct = { maria: { nombre: "MARÍA GONZÁLEZ ROJAS", fono: "+56987654321", email: "mgonzalez@comercialandes.cl", cargo: "JEFA DE COMPRAS" }, luis: { nombre: "LUIS ARAYA MORA", fono: "+56965432109", email: "laraya@importadorasur.cl", cargo: "GERENTE DE OPERACIONES" }, sofia: { nombre: "SOFÍA CAMPOS LEIVA", fono: "+56954321098", email: "scampos@serviciosmarino.cl", cargo: "ADMINISTRACIÓN" } };
  const dr = { prov: { direccion: "AV. PROVIDENCIA 1234 OF. 501", ciudad: "SANTIAGO", comuna: "PROVIDENCIA" }, sur: { direccion: "CAMINO LONQUÉN 8820 BODEGA 12", ciudad: "SANTIAGO", comuna: "SAN BERNARDO" }, mar: { direccion: "AV. LIBERTAD 780", ciudad: "VIÑA DEL MAR", comuna: "VIÑA DEL MAR" }, casa1: { direccion: "PASAJE LOS ALAMOS 125", ciudad: "SANTIAGO", comuna: "ÑUÑOA" } };
  const defs = [
    [cl.andes, ct.maria, dr.prov, { equipo: "IMPRESORA MULTIFUNCIONAL", marca: "BROTHER", modelo: "MFC-L6915DW", serie: "U66655K5N537146", contadorPagOut: "48210", nivelTinta: "MEDIO", averia: "NO ESCANEA DESDE EL VIDRIO PLANO. APARECE ERROR DE LÁMPARA.", insumo1: "TONER TN-900BK", fecha: dia(-14), fechaIngreso: dia(-14), fechaIngresoCheck: true }, "ent"],
    [cl.sur, ct.luis, dr.sur, { equipo: "IMPRESORA LÁSER", marca: "BROTHER", modelo: "HL-L5200DW", serie: "E78342L9N120553", contadorPagOut: "103400", nivelTinta: "BAJO", averia: "ATASCO DE PAPEL FRECUENTE EN LA BANDEJA 2.", fecha: dia(-9), fechaIngreso: dia(-9), fechaIngresoCheck: true }, "term"],
    [cl.marino, ct.sofia, dr.mar, { equipo: "IMPRESORA DE ETIQUETAS", marca: "BROTHER", modelo: "QL-820NWB", serie: "K10553B2N994410", contadorPagOut: "9800", nivelTinta: "", averia: "NO RECONOCE LOS ROLLOS DE ETIQUETA.", fecha: dia(-6), fechaIngreso: dia(-6), fechaIngresoCheck: true, esGarantia: true }, "ing"],
    [cl.juan, null, dr.casa1, { equipo: "IMPRESORA MULTIFUNCIONAL", marca: "EPSON", modelo: "L3250", serie: "X7QK012345", contadorPagOut: "3120", nivelTinta: "BAJO", averia: "FRANJAS BLANCAS EN LAS IMPRESIONES A COLOR.", fecha: dia(-4), fechaIngreso: dia(-4), fechaIngresoCheck: true }, "term"],
    [cl.andes, ct.maria, dr.prov, { equipo: "ESCÁNER", marca: "BROTHER", modelo: "ADS-2800W", serie: "L55120T3N008821", contadorPagOut: "27600", nivelTinta: "", averia: "LA ALIMENTACIÓN AUTOMÁTICA TOMA VARIAS HOJAS A LA VEZ.", fecha: dia(-3), fechaIngreso: dia(-3), fechaIngresoCheck: true }, "ing"],
    [cl.sur, ct.luis, dr.sur, { equipo: "PLOTTER", marca: "HP", modelo: "DESIGNJET T230", serie: "CN8X45S012", contadorPagOut: "1520", nivelTinta: "ALTO", averia: "LÍNEAS DESALINEADAS. REQUIERE CALIBRACIÓN DE CABEZALES.", fecha: dia(-2), fechaIngreso: dia(-2), fechaIngresoCheck: true }, "ing"],
    [cl.marino, ct.sofia, dr.mar, { equipo: "IMPRESORA LÁSER", marca: "BROTHER", modelo: "HL-L5200DW", serie: "E78342L9N120999", contadorPagOut: "60110", nivelTinta: "MEDIO", averia: "MENSAJE «CAMBIAR TAMBOR» AUNQUE ES NUEVO.", fecha: dia(-1), fechaIngreso: dia(-1), fechaIngresoCheck: true }, null],
    [cl.andrea, null, { direccion: "CALLE ROBLE 3340 DEPTO 22", ciudad: "SANTIAGO", comuna: "MAIPÚ" }, { equipo: "IMPRESORA MULTIFUNCIONAL", marca: "EPSON", modelo: "L3250", serie: "X7QK067890", contadorPagOut: "800", nivelTinta: "ALTO", averia: "NO CONECTA POR WI-FI.", fecha: dia(0), fechaIngreso: dia(0), fechaIngresoCheck: true }, null],
  ];
  const usuarios = [TOMAS, CAMILA, ADMIN];
  for (let i = 0; i < defs.length; i++) {
    const [c, contacto, dir, extra, estado] = defs[i];
    const payload = { tecnicoAsignado: ["TOMÁS REYES", "CAMILA SOTO"][i % 2], ...baseOT(c, contacto, dir, extra) };
    const creada = await api("POST", "/ordenes", payload, usuarios[i % 2]);
    ots.push({ id: creada.id, numero: creada.numeroOrden, payload, estado });
  }
  // avances: quién registró el término y quién entregó
  const termino = (i, u) => api("PUT", `/ordenes/${ots[i].id}`, { ...ots[i].payload, fechaTermino: dia(-8 + i), fechaTerminoCheck: true, actividad: "SE LIMPIÓ Y CALIBRÓ EL EQUIPO. SE REEMPLAZÓ EL SENSOR. PRUEBAS OK.", nivelTinta: ots[i].payload.nivelTinta || "MEDIO" }, u);
  await termino(0, CAMILA); await termino(1, TOMAS); await termino(3, CAMILA);
  ots[0].payload = { ...ots[0].payload, fechaTermino: dia(-8), fechaTerminoCheck: true, actividad: "SE LIMPIÓ Y CALIBRÓ EL EQUIPO. SE REEMPLAZÓ EL SENSOR. PRUEBAS OK." };
  await api("PUT", `/ordenes/${ots[0].id}`, { ...ots[0].payload, fechaEntrega: dia(-6), fechaEntregaCheck: true, guia: "GD-4521", factura: "FAC-1830", observaciones: "SE ENTREGA CON CABLE USB NUEVO." }, ADMIN);

  // ---- Cotizaciones, órdenes de compra e informes asociados a las OT
  const cot = async (i, items, u, cond = "Contado - CLP") => api("POST", "/cotizaciones", { fechaEmision: dia(-7), fechaValidoHasta: dia(8), condicion: cond, glosa: "VALORES NO INCLUYEN DESPACHO.", ...baseOT(ots[i].payload.clienteId === cl.andes.id ? cl.andes : cl.sur, ct.maria, dr.prov, {}), ordenId: ots[i].id, ordenNumero: ots[i].numero, items }, u);
  await cot(0, [{ sku: "TN-900BK", detalle: "TÓNER NEGRO ALTO RENDIMIENTO", cantidad: 2, neto: 89990 }, { sku: "SERV-01", detalle: "SERVICIO TÉCNICO Y CALIBRACIÓN", cantidad: 1, neto: 35000 }], TOMAS);
  await cot(1, [{ sku: "DR-3400", detalle: "UNIDAD DE TAMBOR", cantidad: 1, neto: 124990 }], CAMILA, "30 días");
  await api("POST", "/cotizaciones", { fechaEmision: dia(-1), fechaValidoHasta: dia(5), condicion: "Transferencia", ...baseOT(cl.marino, ct.sofia, dr.mar, {}), items: [{ sku: "PQ-01", detalle: "ROLLO DE ETIQUETAS DK-11201 (X10)", cantidad: 3, neto: 18990 }] }, CAMILA);
  await api("POST", "/ordenes-compra", { fechaEmision: dia(-5), fechaValidoHasta: dia(10), tipoCompra: "AFECTA", estado: "PENDIENTE", ...baseOT(cl.andes, ct.maria, dr.prov, {}), glosa: "REPUESTOS PARA LA OT.", ordenId: ots[0].id, ordenNumero: ots[0].numero, items: [{ sku: "LAMP-01", detalle: "MÓDULO DE ESCANEO", cantidad: 1, neto: 45000 }] }, TOMAS);
  await api("POST", "/informes", { fechaEmision: dia(-5), atencion: "SRA. MARÍA GONZÁLEZ", ...baseOT(cl.andes, ct.maria, dr.prov, {}), equipo: "IMPRESORA MULTIFUNCIONAL", marca: "BROTHER", modelo: "MFC-L6915DW", serie: "U66655K5N537146", nivelTinta: "MEDIO", contadorPaginas: "48210", fechaIngreso: dia(-14), falla: "NO ESCANEA DESDE EL VIDRIO PLANO", conclusion: "En la evaluación realizada se comprueba el desgaste del módulo de escaneo. Se recomienda su reemplazo.", ordenId: ots[0].id, ordenNumero: ots[0].numero, guia: "GD-4521", factura: "FAC-1830" }, CAMILA);

  // ---- Un usuario más y notas de la agenda
  await api("POST", "/auth/registrar", { usuario: "treyes", nombre: "Tomás Reyes", password: "Manual#2026", rol: "tecnico", email: "treyes@hls.cl" });
  await api("POST", "/auth/registrar", { usuario: "csoto", nombre: "Camila Soto", password: "Manual#2026", rol: "tecnico", email: "csoto@hls.cl" });
  // [días desde hoy, hora, título, detalle, hecha]
  for (const [n, hora, titulo, texto, hecha] of [
    [0, "09:30", "LLAMAR A MARÍA GONZÁLEZ POR LA COTIZACIÓN", "PREGUNTAR SI NECESITA EL TÓNER TN-900BK Y CONFIRMAR LA FECHA DE ENTREGA DE LA IMPRESORA.", false],
    [0, "11:00", "PEDIR TÓNER TN-900BK AL PROVEEDOR", "", true],
    [0, "", "REVISAR GARANTÍA DEL PLOTTER", "", false],
    [2, "15:00", "CONFIRMAR LA GARANTÍA CON BROTHER", "", false],
    [5, "10:00", "VISITA A IMPORTADORA DEL SUR", "LLEVAR EL EQUIPO DE REEMPLAZO.", false],
    [-1, "17:30", "ENTREGAR PLOTTER AL CLIENTE", "", true],
  ]) {
    const nota = await api("POST", "/apuntes", { fecha: dia(n), hora, titulo, texto }, ADMIN);
    if (hecha) await api("PATCH", `/apuntes/${nota.id}/hecho`, { hecho: 1 }, ADMIN);
  }
  // notas compartidas con todos por otro usuario (v2.296) y más notas propias de hoy: así la agenda muestra el ícono de «compartida» y la paginación
  for (const [hora, titulo, texto] of [["08:30", "REUNIÓN DE COORDINACIÓN DEL EQUIPO", "REVISAR LAS OT PENDIENTES DE LA SEMANA."], ["14:00", "INVENTARIO DE TÓNER EN BODEGA", ""]]) {
    await api("POST", "/apuntes", { fecha: dia(0), hora, titulo, texto, compartida: true }, TOMAS);
  }
  for (const titulo of ["ENVIAR COTIZACIÓN A COMERCIAL ANDES", "CERRAR LA CAJA DEL DÍA"]) {
    await api("POST", "/apuntes", { fecha: dia(0), hora: "", titulo, texto: "" }, ADMIN);
  }
  // fechas de término/entrega previstas en dos OT (para que la lista de OT muestre estados distintos)
  await api("PUT", `/ordenes/${ots[2].id}`, { ...ots[2].payload, fechaTermino: dia(2), fechaTerminoCheck: true }, CAMILA);
  await api("PUT", `/ordenes/${ots[4].id}`, { ...ots[4].payload, fechaTermino: dia(4), fechaTerminoCheck: true, fechaEntrega: dia(6), fechaEntregaCheck: true }, TOMAS);
  console.log("datos del manual sembrados:", ots.map((o) => o.numero).join(", "));
}
