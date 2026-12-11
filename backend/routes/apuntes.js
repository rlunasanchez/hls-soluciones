import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { esFechaIso, leerRango } from "../utils/rangoFechas.js";
import { validarApunte } from "../utils/validarApunte.js";
import { LIMITE_APUNTES } from "../utils/limites.js";
import { errorServidor } from "../utils/errores.js";

// Agenda del inicio: notas por día (título, detalle, hora, casilla «hecha» y casilla «compartida»). Cada usuario ve las suyas y las que
// están compartidas con todos (v2.296); una nota compartida la puede editar, marcar y borrar cualquiera, pero solo su autor cambia la
// casilla «compartida»; una nota NO compartida de otro usuario nunca se ve ni se toca (404). El usuario sale siempre del token. Versión MySQL; en `deploy/cloud` se porta a PostgreSQL a mano
// ($1…, RETURNING id, TO_CHAR).
const router = express.Router();

const idValido = (v) => /^\d+$/.test(String(v));
const noEncontrado = (res) => res.status(404).json({ msg: "Apunte no encontrado" });

// Notas de un rango de fechas: GET /api/apuntes?desde=AAAA-MM-DD&hasta=AAAA-MM-DD (en el día, por hora y las sin hora al final)
router.get("/", authMiddleware, async (req, res) => {
  const rango = leerRango(req.query);
  if (!rango) return res.status(400).json({ msg: "Rango de fechas no válido" });
  try {
    const [rows] = await pool.query(
      `SELECT id, DATE_FORMAT(fecha, '%Y-%m-%d') AS fecha, TIME_FORMAT(hora, '%H:%i') AS hora, titulo, texto, hecho, compartida, (usuario = ?) AS propia
       FROM apuntes WHERE (usuario = ? OR compartida = 1) AND fecha BETWEEN ? AND ? ORDER BY fecha, hora IS NULL, hora, id LIMIT ${LIMITE_APUNTES}`,
      [req.user.usuario, req.user.usuario, rango.desde, rango.hasta]
    );
    res.json(rows);
  } catch (err) { errorServidor(res, err); }
});

// Crea una nota: { fecha, titulo, texto?, hora?, compartida? }
router.post("/", authMiddleware, async (req, res) => {
  if (!esFechaIso(req.body.fecha)) return res.status(400).json({ msg: "Fecha no válida" });
  const { datos, error } = validarApunte(req.body);
  if (error) return res.status(400).json({ msg: error });
  try {
    const [resultado] = await pool.query(
      "INSERT INTO apuntes (usuario, fecha, titulo, texto, hora, compartida) VALUES (?, ?, ?, ?, ?, ?)",
      [req.user.usuario, req.body.fecha, datos.titulo, datos.texto, datos.hora, datos.compartida]
    );
    res.status(201).json({ id: resultado.insertId });
  } catch (err) { errorServidor(res, err); }
});

// Cambia título, detalle y hora de una nota propia o compartida: { titulo, texto?, hora?, compartida? } (`compartida` solo la cambia el autor)
router.put("/:id", authMiddleware, async (req, res) => {
  if (!idValido(req.params.id)) return noEncontrado(res);
  const { datos, error } = validarApunte(req.body);
  if (error) return res.status(400).json({ msg: error });
  try {
    const [resultado] = await pool.query(
      "UPDATE apuntes SET titulo = ?, texto = ?, hora = ?, compartida = IF(usuario = ?, ?, compartida) WHERE id = ? AND (usuario = ? OR compartida = 1)",
      [datos.titulo, datos.texto, datos.hora, req.user.usuario, datos.compartida, req.params.id, req.user.usuario]
    );
    if (resultado.affectedRows === 0) return noEncontrado(res);
    res.json({ msg: "Apunte actualizado" });
  } catch (err) { errorServidor(res, err); }
});

// Marca o desmarca una nota propia o compartida como hecha: { hecho: 0 | 1 }
router.patch("/:id/hecho", authMiddleware, async (req, res) => {
  if (!idValido(req.params.id)) return noEncontrado(res);
  const hecho = req.body.hecho === true || req.body.hecho === 1 || req.body.hecho === "1" ? 1 : req.body.hecho === false || req.body.hecho === 0 || req.body.hecho === "0" ? 0 : null;
  if (hecho === null) return res.status(400).json({ msg: "Valor no válido" });
  try {
    const [resultado] = await pool.query("UPDATE apuntes SET hecho = ? WHERE id = ? AND (usuario = ? OR compartida = 1)", [hecho, req.params.id, req.user.usuario]);
    if (resultado.affectedRows === 0) return noEncontrado(res);
    res.json({ msg: "Apunte actualizado" });
  } catch (err) { errorServidor(res, err); }
});

// Elimina una nota propia o compartida
router.delete("/:id", authMiddleware, async (req, res) => {
  if (!idValido(req.params.id)) return noEncontrado(res);
  try {
    const [resultado] = await pool.query("DELETE FROM apuntes WHERE id = ? AND (usuario = ? OR compartida = 1)", [req.params.id, req.user.usuario]);
    if (resultado.affectedRows === 0) return noEncontrado(res);
    res.json({ msg: "Apunte eliminado" });
  } catch (err) { errorServidor(res, err); }
});

export default router;
