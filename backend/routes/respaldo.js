import express from "express";
import zlib from "zlib";
import pool from "../config/db.js";
import { authMiddleware, adminOnly } from "../middleware/authMiddleware.js";
import { errorServidor } from "../utils/errores.js";
import { COLUMNAS_SIN_RESPALDO, COLUMNAS_CON_MARCA, CLAVE_DE_LECTURA, FILAS_POR_LOTE, FILAS_POR_INSERT } from "../utils/tablasRespaldo.js";
import { limitadorRespaldo, marcaDeTiempo, ordenarTablas, crearEscritor } from "../utils/respaldoComun.js";

// Respaldo de la base de datos (botón «Respaldar base de datos» de Usuarios, v2.301). Solo administradores. Baja un archivo .sql.gz con los datos
// como sentencias INSERT (versión MySQL; en `deploy/cloud` la de PostgreSQL), SIN contraseñas ni archivos adjuntos (utils/tablasRespaldo.js).
// Se lee por lotes y se escribe comprimido directo a la respuesta, así que la memoria no crece con el tamaño de la base. Nunca se registran datos:
// solo quién lo pidió y cuántas filas salieron por tabla.
const router = express.Router();

let enCurso = false;   // un solo respaldo a la vez (cuida la base y la memoria del servidor)

const ident = (nombre) => "`" + String(nombre).replace(/`/g, "``") + "`";

// Valor de una celda como literal SQL de MySQL. Las fechas ya llegan como texto (dateStrings), así no hay corrimiento de zona horaria.
const literal = (v) => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "object" && !Buffer.isBuffer(v)) return pool.escape(JSON.stringify(v));
  return pool.escape(v);
};

// Qué se va a respaldar: tablas en orden (las de la lista que existen, más las desconocidas) y sus columnas.
async function planDeRespaldo() {
  const [tablasBd] = await pool.query("SELECT table_name AS tabla FROM information_schema.tables WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'");
  const { tablas, desconocidas } = ordenarTablas(tablasBd.map((t) => t.tabla));
  const plan = [];
  for (const tabla of tablas) {
    const [cols] = await pool.query("SELECT column_name AS columna FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? ORDER BY ordinal_position", [tabla]);
    const excluidas = COLUMNAS_SIN_RESPALDO[tabla] || [];
    const marcas = COLUMNAS_CON_MARCA[tabla] || {};
    plan.push({ tabla, columnas: cols.map((c) => c.columna).filter((c) => !excluidas.includes(c)).map((nombre) => ({ nombre, fijo: marcas[nombre] })) });
  }
  return { plan, desconocidas };
}

// Lee una tabla por lotes: por `id` (sin OFFSET, rápido en tablas grandes) o, si no tiene `id`, ordenada por su clave.
async function* filasDe({ tabla, columnas }) {
  const nombres = columnas.map((c) => c.nombre);
  const lista = columnas.filter((c) => c.fijo === undefined).map((c) => ident(c.nombre)).join(", ");   // las columnas con marca no se leen
  if (nombres.includes("id")) {
    let ultimo = 0;
    for (;;) {
      const [filas] = await pool.query({ sql: `SELECT ${lista} FROM ${ident(tabla)} WHERE id > ? ORDER BY id LIMIT ${FILAS_POR_LOTE}`, values: [ultimo], dateStrings: true });
      if (filas.length === 0) return;
      yield filas;
      ultimo = filas[filas.length - 1].id;
      if (filas.length < FILAS_POR_LOTE) return;
    }
  }
  const orden = (CLAVE_DE_LECTURA[tabla] || nombres).map(ident).join(", ");
  for (let desde = 0; ; desde += FILAS_POR_LOTE) {
    const [filas] = await pool.query({ sql: `SELECT ${lista} FROM ${ident(tabla)} ORDER BY ${orden} LIMIT ${FILAS_POR_LOTE} OFFSET ${desde}`, dateStrings: true });
    if (filas.length === 0) return;
    yield filas;
    if (filas.length < FILAS_POR_LOTE) return;
  }
}

router.post("/", authMiddleware, adminOnly, limitadorRespaldo, async (req, res) => {
  if (enCurso) return res.status(429).json({ msg: "Ya hay un respaldo en curso; espere a que termine" });
  enCurso = true;
  let gz = null;
  try {
    const { plan, desconocidas } = await planDeRespaldo();   // si esto falla, todavía se puede responder con un error normal

    const nombre = `respaldo-hls-${marcaDeTiempo()}.sql.gz`;
    res.setHeader("Content-Type", "application/gzip");
    res.setHeader("Content-Disposition", `attachment; filename="${nombre}"`);
    res.setHeader("Cache-Control", "no-store");
    gz = zlib.createGzip();
    gz.pipe(res);
    let cancelado = false;
    res.on("close", () => { if (!res.writableFinished) cancelado = true; });
    const escribir = crearEscritor(gz);

    await escribir(
      `-- Respaldo de la base de datos de HLS Soluciones (MySQL)\n-- Fecha (hora de Chile): ${marcaDeTiempo()}\n` +
      `-- Solo datos: se restaura sobre una base creada con backend/crear_tablas.sql (ver docs/RESPALDO.md).\n` +
      `-- NO incluye las contraseñas de los usuarios (hay que volver a asignarlas) ni los archivos adjuntos de las OT.\n` +
      (desconocidas.length ? `-- Tablas agregadas al final por no estar en utils/tablasRespaldo.js: ${desconocidas.join(", ")}\n` : "") +
      `SET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS = 0;\n\n`
    );
    const conteo = {};
    for (const t of plan) {
      conteo[t.tabla] = 0;
      await escribir(`-- ${t.tabla}\n`);
      const cabecera = `INSERT INTO ${ident(t.tabla)} (${t.columnas.map((c) => ident(c.nombre)).join(", ")}) VALUES\n`;
      for await (const lote of filasDe(t)) {
        if (cancelado) break;
        for (let i = 0; i < lote.length; i += FILAS_POR_INSERT) {
          const trozo = lote.slice(i, i + FILAS_POR_INSERT);
          await escribir(cabecera + trozo.map((f) => "(" + t.columnas.map((c) => (c.fijo !== undefined ? literal(c.fijo) : literal(f[c.nombre]))).join(", ") + ")").join(",\n") + ";\n");
        }
        conteo[t.tabla] += lote.length;
      }
      if (cancelado) break;
      await escribir("\n");
    }
    if (!cancelado) await escribir("SET FOREIGN_KEY_CHECKS = 1;\n");
    gz.end();
    console.log(`[respaldo] usuario=${req.user.usuario} ${cancelado ? "CANCELADO" : "listo"} filas=${JSON.stringify(conteo)}`);
  } catch (err) {
    if (res.headersSent) {
      console.error("[respaldo] error a mitad del archivo:", err.message);   // sin datos en el registro
      if (gz) gz.destroy();
      res.destroy();
    } else {
      errorServidor(res, err);
    }
  } finally {
    enCurso = false;
  }
});

export default router;
