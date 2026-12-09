import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { filtroListado, filtroBusqueda, ordenBusqueda, limiteSugerencias } from "../utils/catalogoConsulta.js";
import { leerPaginacion, paginacion, numerarMarcadores } from "../utils/filtrosOrdenes.js";
import { LIMITE_SIN_FILTROS } from "../utils/limites.js";
import { errorServidor } from "../utils/errores.js";

// GET / de un catálogo (Contactos o Direcciones). Los routers de contactos.js y direcciones.js lo montan
// antes de sus rutas /:id.
//  - ?pagina=&limite=&<filtro>=  -> una página del listado: { [clave], pagination }
//  - ?q=texto                    -> hasta ?limite= (20 por defecto, máximo 50) sugerencias para los buscadores
//  - sin parámetros              -> los 100 más recientes
// `duenos`: clientes a los que está vinculado el registro ("id:codigo,id:codigo"); el buscador de la ficha
// oculta los ajenos. Se calcula solo para las filas que se devuelven.
export default function consultaCatalogo(cfg) {
  const router = express.Router();
  const columnas = `${cfg.tabla}.*,
      (SELECT STRING_AGG(cl.id::text || ':' || cl.codigo, ',') FROM ${cfg.vinculo} v
        JOIN clientes cl ON cl.id = v.cliente_id WHERE v.${cfg.columnaVinculo} = ${cfg.tabla}.id) AS duenos`;

  router.get("/", authMiddleware, async (req, res) => {
    try {
      if (req.query.pagina !== undefined) {
        const { pagina, limite, offset } = leerPaginacion(req.query);
        const { where, params } = filtroListado(cfg, req.query);
        const result = await pool.query(numerarMarcadores(`SELECT ${columnas} FROM ${cfg.tabla} ${where} ORDER BY id DESC LIMIT ? OFFSET ?`), [...params, limite, offset]);
        const total = await pool.query(numerarMarcadores(`SELECT COUNT(*) AS total FROM ${cfg.tabla} ${where}`), params);
        return res.json({ [cfg.tabla]: result.rows, pagination: paginacion(pagina, limite, parseInt(total.rows[0].total)) });
      }
      const q = String(req.query.q || "").trim();
      if (q) {
        const { where, params } = filtroBusqueda(cfg, q);
        const { orderBy, params: paramsOrden } = ordenBusqueda(cfg, q);
        const result = await pool.query(numerarMarcadores(`SELECT ${columnas} FROM ${cfg.tabla} ${where} ${orderBy} LIMIT ?`), [...params, ...paramsOrden, limiteSugerencias(req.query)]);
        return res.json(result.rows);
      }
      const result = await pool.query(`SELECT ${columnas} FROM ${cfg.tabla} ORDER BY id DESC LIMIT ${LIMITE_SIN_FILTROS}`);
      res.json(result.rows);
    } catch (err) {
      errorServidor(res, err);
    }
  });

  return router;
}
