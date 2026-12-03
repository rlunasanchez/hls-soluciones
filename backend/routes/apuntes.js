import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { esFechaIso, leerRango } from "../utils/rangoFechas.js";

// Apuntes personales del calendario del inicio. Cada usuario ve, edita y borra SOLO los suyos: todas las consultas filtran por
// el usuario del token. Versión PostgreSQL (la de `main` es MySQL): $1…, RETURNING id, TO_CHAR.
const router = express.Router();
const MAX_TEXTO = 1000;
const LIMITE = 500;

const idValido = (v) => /^\d+$/.test(String(v));
const textoValido = (v) => typeof v === "string" && v.trim().length > 0 && v.length <= MAX_TEXTO;

// Apuntes de un rango de fechas: GET /api/apuntes?desde=AAAA-MM-DD&hasta=AAAA-MM-DD
router.get("/", authMiddleware, async (req, res) => {
  const rango = leerRango(req.query);
  if (!rango) return res.status(400).json({ msg: "Rango de fechas no válido" });
  try {
    const result = await pool.query(
      `SELECT id, TO_CHAR(fecha, 'YYYY-MM-DD') AS fecha, texto FROM apuntes
       WHERE usuario = $1 AND fecha BETWEEN $2 AND $3 ORDER BY fecha, id LIMIT ${LIMITE}`,
      [req.user.usuario, rango.desde, rango.hasta]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error del servidor" });
  }
});

// Crea un apunte: { fecha, texto }
router.post("/", authMiddleware, async (req, res) => {
  const { fecha, texto } = req.body;
  if (!esFechaIso(fecha)) return res.status(400).json({ msg: "Fecha no válida" });
  if (!textoValido(texto)) return res.status(400).json({ msg: `El apunte debe tener entre 1 y ${MAX_TEXTO} caracteres` });
  try {
    const result = await pool.query("INSERT INTO apuntes (usuario, fecha, texto) VALUES ($1, $2, $3) RETURNING id", [req.user.usuario, fecha, texto.trim()]);
    res.status(201).json({ id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error del servidor" });
  }
});

// Cambia el texto de un apunte propio: { texto }
router.put("/:id", authMiddleware, async (req, res) => {
  if (!idValido(req.params.id)) return res.status(404).json({ msg: "Apunte no encontrado" });
  if (!textoValido(req.body.texto)) return res.status(400).json({ msg: `El apunte debe tener entre 1 y ${MAX_TEXTO} caracteres` });
  try {
    const result = await pool.query("UPDATE apuntes SET texto = $1, fecha_actualizacion = NOW() WHERE id = $2 AND usuario = $3", [req.body.texto.trim(), req.params.id, req.user.usuario]);
    if (result.rowCount === 0) return res.status(404).json({ msg: "Apunte no encontrado" });
    res.json({ msg: "Apunte actualizado" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error del servidor" });
  }
});

// Elimina un apunte propio
router.delete("/:id", authMiddleware, async (req, res) => {
  if (!idValido(req.params.id)) return res.status(404).json({ msg: "Apunte no encontrado" });
  try {
    const result = await pool.query("DELETE FROM apuntes WHERE id = $1 AND usuario = $2", [req.params.id, req.user.usuario]);
    if (result.rowCount === 0) return res.status(404).json({ msg: "Apunte no encontrado" });
    res.json({ msg: "Apunte eliminado" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error del servidor" });
  }
});

export default router;
