import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { leerRango } from "../utils/rangoFechas.js";
import { numerarMarcadores } from "../utils/filtrosOrdenes.js";

// Fechas del sistema que muestra el calendario del inicio, de un rango: GET /api/calendario?desde=AAAA-MM-DD&hasta=AAAA-MM-DD
//  - OT: ingreso, término y entrega, solo si su casilla está marcada y la fecha existe (en la OT la fecha solo se ve con la casilla).
//  - Cotización y Orden de Compra: «válido hasta».
// Cada evento trae lo mínimo: tipo, id, número (N° de OT o folio), cliente y la fecha ya como texto AAAA-MM-DD (sin desfase de zona
// horaria). Los rangos usan los índices de fecha de cada tabla. Versión PostgreSQL (la de `main` es MySQL): TO_CHAR, CAST … AS TEXT,
// casillas booleanas y marcadores $1… (numerarMarcadores).
const router = express.Router();
const LIMITE = 2000;

const FECHA = (columna) => `TO_CHAR(${columna}, 'YYYY-MM-DD')`;
const otFecha = (tipo, columna) =>
  `SELECT '${tipo}' AS tipo, id, CAST(numero_orden AS TEXT) AS numero, cliente, ${FECHA(columna)} AS fecha
   FROM ordenes_trabajo WHERE ${columna}_check = TRUE AND ${columna} BETWEEN ? AND ?`;
const docVence = (tipo, tabla) =>
  `SELECT '${tipo}' AS tipo, id, CAST(folio AS TEXT) AS numero, cliente, ${FECHA("fecha_valido_hasta")} AS fecha
   FROM ${tabla} WHERE fecha_valido_hasta BETWEEN ? AND ?`;

const CONSULTA = [
  otFecha("ot_ingreso", "fecha_ingreso"),
  otFecha("ot_termino", "fecha_termino"),
  otFecha("ot_entrega", "fecha_entrega"),
  docVence("cotizacion", "cotizaciones"),
  docVence("orden_compra", "ordenes_compra"),
].join("\n UNION ALL\n ");
const ORDEN = `ORDER BY fecha, tipo, numero LIMIT ${LIMITE}`;

router.get("/", authMiddleware, async (req, res) => {
  const rango = leerRango(req.query);
  if (!rango) return res.status(400).json({ msg: "Rango de fechas no válido" });
  try {
    const params = Array(5).fill([rango.desde, rango.hasta]).flat();
    const result = await pool.query(numerarMarcadores(`${CONSULTA} ${ORDEN}`), params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error del servidor" });
  }
});

export default router;
