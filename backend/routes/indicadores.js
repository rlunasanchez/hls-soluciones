import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { obtenerUF } from "../utils/valorUF.js";
import { errorServidor } from "../utils/errores.js";

// Indicadores económicos del encabezado del inicio. Exige sesión; no usa la base de datos (mismo archivo en `main` y `deploy/cloud`).
const router = express.Router();

router.get("/uf", authMiddleware, async (req, res) => {
  try {
    const uf = await obtenerUF();
    if (!uf) return res.status(503).json({ msg: "Valor de la UF no disponible" });
    res.json(uf);
  } catch (err) {
    errorServidor(res, err);
  }
});

export default router;
