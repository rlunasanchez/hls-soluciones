// Rutas comunes de los documentos comerciales (Cotización y Orden de Compra): listado paginado, leer, crear, editar y eliminar.
// Cada documento solo aporta su configuración (tabla, columnas, filtros, textos); ver cotizaciones.js.
// Versión PostgreSQL (rama `deploy/cloud`): $1…, RETURNING id y pool.connect(). En `main` hay una versión MySQL con el mismo contrato.
import express from "express";
import pool from "../config/db.js";
import { authMiddleware, adminOnly } from "../middleware/authMiddleware.js";
import { armarInsert, armarUpdate, texto, tal } from "../utils/documentoComercial.js";
import { calcularMontos } from "../utils/cotizacionTotales.js";
import { leerPaginacion, paginacion, numerarMarcadores } from "../utils/filtrosOrdenes.js";
import { esNumeroRepetido } from "../utils/numeroRepetido.js";
import { crearCola } from "../utils/colaNumeracion.js";
import { resolverVinculos } from "./ordenesVinculos.js";
import { errorServidor } from "../utils/errores.js";

// Columnas de cada ítem, con su conversión (vacío -> NULL en los textos). La FK y el orden se agregan solos.
// Veces que se reintenta al repetirse el folio por un guardado simultáneo.
const INTENTOS_FOLIO = 5;

export const ITEM_BASE = [["sku", texto], ["detalle", texto], ["descripcion", texto], ["cantidad", tal], ["neto", tal], ["descuento", tal], ["total", tal]];

// Un documento SIN ítems ni montos (el informe técnico) no define `tablaItems`: no se leen, guardan ni calculan.
// cfg = { uneOrden (opcional: GET /:id trae también el equipo de la OT asociada, ot_equipo/marca/modelo/serie, solo lectura), ivaPorcentaje(body) (opcional: IVA según los datos; la OC exenta usa 0), tabla, tablaItems, fkItems, folioInicial, clave (nombre de la lista en la respuesta; por defecto la tabla), columnasLista, columnasItems, campos, filtros, textos: { creada, noEncontrada, actualizada, eliminada } }
export function crearRutasDocumento(cfg) {
  const router = express.Router();
  const { ivaPorcentaje, tabla, tablaItems, fkItems, folioInicial, uneOrden = false, clave = tabla, columnasLista, columnasItems = ITEM_BASE, campos, filtros, textos } = cfg;
  const nombresItems = columnasItems.map(([columna]) => columna);
  const conItems = !!tablaItems;
  // Solo lectura: el equipo de la OT asociada (no se copia al documento, así siempre sale actualizado). Sin OT, los campos vienen null.
  const columnasDetalle = uneOrden ? "t.*, o.equipo AS ot_equipo, o.marca AS ot_marca, o.modelo AS ot_modelo, o.serie AS ot_serie" : "t.*";
  const unionOrden = uneOrden ? "LEFT JOIN ordenes_trabajo o ON o.id = t.orden_id" : "";
  const enCola = crearCola(); // los folios se asignan de a uno (ver crearDocumento)

  async function calcularSiguienteFolio(db) {
    const result = await db.query(`SELECT MAX(folio) AS maximo FROM ${tabla}`);
    const maximo = result.rows[0]?.maximo || 0;
    return Math.max(maximo + 1, folioInicial);
  }

  // Si el cliente se borró y se registró de nuevo, su id viejo ya no existe y el documento no se podría guardar
  // (clave foránea): en ese caso se guarda sin vínculo al cliente.
  async function clienteIdExistente(db, clienteId) {
    if (!clienteId) return null;
    const result = await db.query("SELECT id FROM clientes WHERE id = $1", [clienteId]);
    return result.rows.length > 0 ? clienteId : null;
  }

  // Datos que se guardan: lo que manda el formulario + los vínculos con el mantenedor (como la OT) + los
  // montos, que calcula el servidor a partir de los ítems.
  async function datosAGuardar(db, body) {
    const montos = conItems ? calcularMontos(body.items, ivaPorcentaje?.(body)) : { items: [] };
    const vinculos = await resolverVinculos(db, { contacto: body.contacto, direccion: body.direccion });
    return {
      montos,
      datos: {
        ...body,
        clienteId: await clienteIdExistente(db, body.clienteId),
        contactoId: vinculos.contactoId,
        direccionId: vinculos.direccionId,
        ...(conItems ? { neto: montos.neto, iva: montos.iva, total: montos.total, ivaPorcentaje: montos.ivaPorcentaje } : {}),
      },
    };
  }

  // Reemplaza los ítems del documento por los que llegan (una fila por ítem, en una sola consulta).
  async function guardarItems(db, documentoId, items) {
    if (!conItems) return;
    await db.query(`DELETE FROM ${tablaItems} WHERE ${fkItems} = $1`, [documentoId]);
    if (!items.length) return;
    const columnas = nombresItems.length + 2;   // la FK, el orden y las columnas de cada ítem
    const marcadores = items.map((_, i) => `(${Array.from({ length: columnas }, (_, c) => `$${i * columnas + c + 1}`).join(", ")})`).join(", ");
    await db.query(
      `INSERT INTO ${tablaItems} (${fkItems}, orden, ${nombresItems.join(", ")}) VALUES ${marcadores}`,
      items.flatMap((it, i) => [documentoId, i, ...columnasItems.map(([columna, convertir]) => convertir(it[columna]))])
    );
  }

  router.get("/", authMiddleware, async (req, res) => {
    const { pagina, limite, offset } = leerPaginacion(req.query);
    const { where, params } = filtros(req.query);
    try {
      const filas = await pool.query(
        numerarMarcadores(`SELECT ${columnasLista} FROM ${tabla} ${where} ORDER BY id DESC LIMIT ? OFFSET ?`),
        [...params, limite, offset]
      );
      const total = await pool.query(numerarMarcadores(`SELECT COUNT(*) as total FROM ${tabla} ${where}`), params);
      res.json({ [clave]: filas.rows, pagination: paginacion(pagina, limite, parseInt(total.rows[0].total)) });
    } catch (err) {
      errorServidor(res, err);
    }
  });

  // Folio que recibiría el próximo documento (solo para informarlo en pantalla; el folio real lo asigna el servidor al guardar). Va antes de /:id.
  router.get("/siguiente-folio", authMiddleware, async (req, res) => {
    try {
      res.json({ folio: await calcularSiguienteFolio(pool) });
    } catch (err) {
      errorServidor(res, err);
    }
  });

  router.get("/:id", authMiddleware, async (req, res) => {
    try {
      const result = await pool.query(`SELECT ${columnasDetalle} FROM ${tabla} t ${unionOrden} WHERE t.id = $1`, [req.params.id]);
      if (result.rows.length === 0) return res.status(404).json({ msg: textos.noEncontrada });
      if (!conItems) return res.json(result.rows[0]);
      const items = await pool.query(
        `SELECT ${nombresItems.join(", ")} FROM ${tablaItems} WHERE ${fkItems} = $1 ORDER BY orden, id`,
        [req.params.id]
      );
      res.json({ ...result.rows[0], items: items.rows });
    } catch (err) {
      errorServidor(res, err);
    }
  });

  // Crea el documento con el siguiente folio. Los guardados se numeran de a uno (cola) y, por si hubiera otro
  // proceso, si la base rechaza un folio repetido (es único) se rehace la transacción con el siguiente, igual
  // que la OT, en vez de dar error 500.
  async function crearDocumento(body, ejecutivo) {
    for (let intento = 1; ; intento++) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");

        const folio = await calcularSiguienteFolio(client);
        const { montos, datos } = await datosAGuardar(client, { ...body, ejecutivo });
        const { sql, params } = armarInsert(tabla, campos, datos, folio);
        const resultado = await client.query(numerarMarcadores(`${sql} RETURNING id`), params);
        const id = resultado.rows[0].id;
        await guardarItems(client, id, montos.items);

        await client.query("COMMIT");
        return { id, folio };
      } catch (err) {
        await client.query("ROLLBACK");
        if (!esNumeroRepetido(err, "folio") || intento >= INTENTOS_FOLIO) throw err;
      } finally {
        client.release();
      }
    }
  }

  router.post("/", authMiddleware, async (req, res) => {
    try {
      // El ejecutivo se toma del usuario autenticado, no de lo que mande el cliente HTTP: es quien está
      // usando la app en ese momento (evita que alguien se atribuya el documento de otro). Se prioriza el
      // Nombre cargado en Usuarios; si todavía no lo tiene, el usuario de login (nunca queda vacío).
      const { id, folio } = await enCola(() => crearDocumento(req.body, req.user.nombre || req.user.usuario));
      res.status(201).json({ msg: textos.creada, id, folio });
    } catch (err) {
      errorServidor(res, err);
    }
  });

  router.put("/:id", authMiddleware, async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const { montos, datos } = await datosAGuardar(client, req.body);
      const { sql, params } = armarUpdate(tabla, campos, datos, id);
      await client.query(numerarMarcadores(sql), params);
      await guardarItems(client, id, montos.items);

      await client.query("COMMIT");
      res.json({ msg: textos.actualizada });
    } catch (err) {
      await client.query("ROLLBACK");
      errorServidor(res, err);
    } finally {
      client.release();
    }
  });

  router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
    try {
      // Los ítems se borran solos (ON DELETE CASCADE)
      await pool.query(`DELETE FROM ${tabla} WHERE id = $1`, [req.params.id]);
      res.json({ msg: textos.eliminada });
    } catch (err) {
      errorServidor(res, err);
    }
  });

  return router;
}
