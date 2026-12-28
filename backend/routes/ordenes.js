import express from "express";
import dotenv from "dotenv";
import pool from "../config/db.js";
import { authMiddleware, adminOnly } from "../middleware/authMiddleware.js";
import { filtrosOrdenes, leerPaginacion, numerarMarcadores } from "../utils/filtrosOrdenes.js";
import { armarInsertOrden, armarUpdateOrden } from "../utils/camposOrden.js";
import { resolverVinculos } from "./ordenesVinculos.js";
import { esNumeroRepetido } from "../utils/numeroRepetido.js";
import { crearCola } from "../utils/colaNumeracion.js";
import { anioChile } from "../utils/anioChile.js";
import { errorServidor } from "../utils/errores.js";

dotenv.config();
const router = express.Router();

async function calcularSiguienteNumero() {
  const year = anioChile();
  const result = await pool.query("SELECT numero_orden FROM ordenes_trabajo WHERE numero_orden LIKE $1 ORDER BY numero_orden DESC LIMIT 1", [`OT-${year}-%`]);
  let siguiente = 2800;
  if (result.rows.length > 0) {
    const partes = result.rows[0].numero_orden.split("-");
    if (partes.length === 3) siguiente = Math.max(parseInt(partes[2], 10) + 1, 2800);
  }
  return `OT-${year}-${String(siguiente).padStart(5, "0")}`;
}

// Listado paginado y filtrado en el servidor: ?pagina=&limite=&numero=&cliente=&serie=&estado=&garantia=&desde=&hasta=
router.get("/", authMiddleware, async (req, res) => {
  const { pagina, limite, offset } = leerPaginacion(req.query);
  const { where, params } = filtrosOrdenes(req.query);

  try {
    // Sin "adjunto": es base64 de hasta ~13MB por orden y el listado nunca lo muestra.
    // Se pide completo en GET /:id al abrir una orden puntual (editarOrden/verOrden).
    const ordenesResult = await pool.query(
      numerarMarcadores(`SELECT id, numero_orden, fecha, es_garantia,
        fecha_ingreso, fecha_ingreso_check, fecha_termino, fecha_termino_check,
        fecha_entrega, fecha_entrega_check, fecha_compra, fecha_compra_check,
        cliente, direccion, ciudad, comuna, rut, contacto, fono_contacto, email_contacto, cargo_contacto,
        contactos_extra, direcciones_extra, fono_principal, email, tecnico_asignado, actividad,
        equipo, modelo, marca, serie, contador_pag_out, nivel_tinta,
        insumo1, insumo2, insumo3, insumo4, insumo5, insumo6,
        insumo7, insumo8, insumo9, insumo10, insumo11, insumo12,
        averia, observaciones, info_interna, guia, factura,
        cliente_id, cliente_tipo, fecha_creacion, fecha_actualizacion,
        (SELECT COUNT(*) FROM cotizaciones c WHERE c.orden_id = ordenes_trabajo.id) AS cotizaciones_count,
        (SELECT COUNT(*) FROM ordenes_compra oc WHERE oc.orden_id = ordenes_trabajo.id) AS ordenes_compra_count,
        (SELECT COUNT(*) FROM informes_tecnicos it WHERE it.orden_id = ordenes_trabajo.id) AS informes_count
       FROM ordenes_trabajo ${where} ORDER BY id DESC LIMIT ? OFFSET ?`),
      [...params, limite, offset]
    );
    const totalResult = await pool.query(numerarMarcadores(`SELECT COUNT(*) as total FROM ordenes_trabajo ${where}`), params);
    const total = parseInt(totalResult.rows[0].total);
    res.json({ ordenes: ordenesResult.rows, pagination: { currentPage: pagina, totalPages: Math.ceil(total / limite), totalItems: total, itemsPerPage: limite } });
  } catch (err) {
    errorServidor(res, err);
  }
});

router.get("/siguiente-numero", authMiddleware, async (req, res) => {
  try {
    res.json({ numeroOrden: await calcularSiguienteNumero() });
  } catch (err) {
    errorServidor(res, err);
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM ordenes_trabajo WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ msg: "Orden no encontrada" });
    res.json(result.rows[0]);
  } catch (err) {
    errorServidor(res, err);
  }
});

// El número es "último + 1". Dos guardados simultáneos calculaban el mismo y el segundo fallaba con error
// del servidor. Ahora los guardados se numeran de a uno (cola en este servidor) y, por si hubiera otro
// proceso, si la base rechaza un número repetido se reintenta con el siguiente.
const INTENTOS_NUMERO = 5;
const enCola = crearCola();

async function crearOrden(body) {
  for (let intento = 1; ; intento++) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const numeroOrden = await calcularSiguienteNumero();
      const { sql, params } = armarInsertOrden({ ...body, ...(await resolverVinculos(client, body)) }, numeroOrden);
      const resultado = await client.query(numerarMarcadores(`${sql} RETURNING id`), params);

      await client.query("COMMIT");
      return { id: resultado.rows[0].id, numeroOrden };
    } catch (err) {
      await client.query("ROLLBACK");
      if (!esNumeroRepetido(err) || intento >= INTENTOS_NUMERO) throw err;
    } finally {
      client.release();
    }
  }
}

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { id, numeroOrden } = await enCola(() => crearOrden(req.body));
    res.status(201).json({ msg: "Orden creada", id, numeroOrden });
  } catch (err) {
    errorServidor(res, err);
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { sql, params } = armarUpdateOrden({ ...req.body, ...(await resolverVinculos(client, req.body)) }, id);
    await client.query(numerarMarcadores(sql), params);

    await client.query("COMMIT");
    res.json({ msg: "Orden actualizada" });
  } catch (err) {
    await client.query("ROLLBACK");
    errorServidor(res, err);
  } finally {
    client.release();
  }
});

// Cuántos documentos (cotizaciones, órdenes de compra e informes) tiene asociados la OT: para ofrecer pasarlos al tomarla.
const TABLAS_DOCUMENTOS = ["cotizaciones", "ordenes_compra", "informes_tecnicos"];
router.get("/:id/documentos", authMiddleware, async (req, res) => {
  try {
    const [cotizaciones, ordenesCompra, informes] = await Promise.all(
      TABLAS_DOCUMENTOS.map(async (tabla) => Number((await pool.query(`SELECT COUNT(*) AS n FROM ${tabla} WHERE orden_id = $1`, [req.params.id])).rows[0].n))
    );
    res.json({ cotizaciones, ordenesCompra, informes });
  } catch (err) {
    errorServidor(res, err);
  }
});

// «Tomar esta OT»: el técnico guardado pasa a ser el usuario de la sesión (cualquiera). El usuario sale del token, nunca del cuerpo.
// El nombre va en mayúsculas (convención del proyecto) y es el único formato que guarda el servidor; el frontend compara con `mismoTecnico()`, que ignora
// cualquier diferencia de formato, así no hay una segunda regla que mantener igual en los dos lados. Con `documentos: true` también pasan a su nombre y
// su email los documentos asociados (cotizaciones, órdenes de compra e informes), cuyo ejecutivo se guardó al crearlos.
router.patch("/:id/tomar", authMiddleware, async (req, res) => {
  try {
    const usuarios = await pool.query("SELECT nombre, email FROM usuarios WHERE usuario = $1 AND activo = true", [req.user.usuario]);
    const nombreEjecutivo = String(usuarios.rows[0]?.nombre || req.user.nombre || req.user.usuario || "").trim();
    const nombre = nombreEjecutivo.toUpperCase().replace(/\s+/g, " ").trim();
    if (!nombre) return res.status(400).json({ msg: "Su usuario no tiene un nombre válido" });
    const resultado = await pool.query("UPDATE ordenes_trabajo SET tecnico_asignado = $1 WHERE id = $2", [nombre, req.params.id]);
    if (resultado.rowCount === 0) return res.status(404).json({ msg: "Orden no encontrada" });
    let documentos = 0;
    if (req.body?.documentos === true) {
      const email = usuarios.rows[0]?.email || req.user.email || "";
      for (const tabla of TABLAS_DOCUMENTOS) {
        const r = await pool.query(`UPDATE ${tabla} SET ejecutivo = $1, ejecutivo_email = $2 WHERE orden_id = $3`, [nombreEjecutivo, email, req.params.id]);
        documentos += r.rowCount;
      }
    }
    res.json({ msg: "Orden tomada", tecnicoAsignado: nombre, documentos });
  } catch (err) {
    errorServidor(res, err);
  }
});

router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    await pool.query("DELETE FROM ordenes_trabajo WHERE id = $1", [req.params.id]);
    res.json({ msg: "Orden eliminada" });
  } catch (err) {
    errorServidor(res, err);
  }
});

export default router;