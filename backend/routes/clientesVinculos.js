import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { errorServidor } from "../utils/errores.js";

const router = express.Router();

// Vínculos Cliente <-> Contactos / Direcciones (muchos a muchos). Contactos y
// Direcciones siguen siendo catálogos globales; acá solo se relacionan.
const VINCULOS = {
  contactos: { tabla: "cliente_contactos", columna: "contacto_id", catalogo: "contactos" },
  direcciones: { tabla: "cliente_direcciones", columna: "direccion_id", catalogo: "direcciones" },
};

function idsValidos(v) {
  return [...new Set((Array.isArray(v) ? v : []).map(Number).filter((n) => Number.isInteger(n) && n > 0))];
}

// Reemplaza el conjunto de vínculos de un cliente (ids = lista final, en orden;
// el primero es el principal)
// aOtId = el contacto/dirección marcado "En la OT": un id lo marca, null deja
// ninguno, undefined conserva el que ya estaba marcado (si sigue vinculado).
// `conn` es un cliente de pg (dentro de una transacción) o el pool.
export async function sincronizarVinculos(conn, clienteId, tipo, ids, aOtId) {
  const { tabla, columna } = VINCULOS[tipo];
  if (aOtId === undefined) {
    const prev = await conn.query(`SELECT ${columna} AS ref FROM ${tabla} WHERE cliente_id = $1 AND a_ot = 1`, [clienteId]);
    aOtId = prev.rows[0]?.ref;
  }
  await conn.query(`DELETE FROM ${tabla} WHERE cliente_id = $1`, [clienteId]);
  for (let i = 0; i < ids.length; i++) {
    await conn.query(
      `INSERT INTO ${tabla} (cliente_id, ${columna}, orden, a_ot) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      [clienteId, ids[i], i, Number(ids[i]) === Number(aOtId) ? 1 : 0]
    );
  }
}

async function siguienteCodigo(conn, tabla, prefijo) {
  const result = await conn.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(codigo FROM 4) AS INTEGER)), 0) AS num FROM ${tabla} WHERE codigo ~ '^${prefijo}-[0-9]+$'`);
  return `${prefijo}-${String(Number(result.rows[0].num) + 1).padStart(4, "0")}`;
}

// Busca por nombre (o crea) un contacto del catálogo. No pisa uno existente.
async function contactoDeCatalogo(conn, c) {
  const nombre = String(c?.nombre || "").trim();
  if (nombre.length < 3) return null;
  const ex = await conn.query("SELECT id FROM contactos WHERE LOWER(TRIM(nombre)) = LOWER($1) LIMIT 1", [nombre]);
  if (ex.rows.length > 0) return ex.rows[0].id;
  const ins = await conn.query(
    "INSERT INTO contactos (codigo, nombre, email, fono, cargo) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [await siguienteCodigo(conn, "contactos", "CO"), nombre, c.email || null, c.fono || null, c.cargo || null]);
  return ins.rows[0].id;
}

// Busca por texto (o crea) una dirección del catálogo. No pisa una existente.
async function direccionDeCatalogo(conn, d) {
  const direccion = String(d?.direccion || "").trim();
  if (direccion.length < 5) return null;
  const ex = await conn.query("SELECT id FROM direcciones WHERE LOWER(TRIM(direccion)) = LOWER($1) LIMIT 1", [direccion]);
  if (ex.rows.length > 0) return ex.rows[0].id;
  const ins = await conn.query(
    "INSERT INTO direcciones (codigo, direccion, ciudad, comuna) VALUES ($1, $2, $3, $4) RETURNING id",
    [await siguienteCodigo(conn, "direcciones", "DI"), direccion, d.ciudad || null, d.comuna || null]);
  return ins.rows[0].id;
}

// Resuelve qué ids vincular según lo que mande el formulario:
//  - contacto_ids / direccion_ids  -> formulario nuevo (ids del catálogo)
//  - contacto_nombre + contactos[] / direcciones[] -> listas del diseño de la nube
//  - nada de lo anterior -> undefined (no se tocan los vínculos)
export async function idsDeVinculos(conn, body) {
  const out = {};
  // contactoAOt / direccionAOt: id marcado "En la OT"; null = ninguno; undefined = no cambiar
  if (Array.isArray(body.contacto_ids)) {
    out.contactos = idsValidos(body.contacto_ids);
    if ("contacto_a_ot_id" in body) out.contactoAOt = Number(body.contacto_a_ot_id) > 0 ? Number(body.contacto_a_ot_id) : null;
  } else if (Array.isArray(body.contactos) || body.contacto_nombre !== undefined) {
    const lista = [];
    if (String(body.contacto_nombre || "").trim()) {
      lista.push({ nombre: body.contacto_nombre, email: body.contacto_email, fono: body.contacto_fono, cargo: body.contacto_cargo });
    }
    for (const c of Array.isArray(body.contactos) ? body.contactos : []) lista.push(c);
    const ids = [];
    for (const c of lista) { const id = await contactoDeCatalogo(conn, c); if (id && !ids.includes(id)) ids.push(id); }
    out.contactos = ids;
    // Formato de la nube: el contacto_nombre es el que viaja a la OT
    if (String(body.contacto_nombre || "").trim() && ids.length > 0) out.contactoAOt = ids[0];
  }
  if (Array.isArray(body.direccion_ids)) {
    out.direcciones = idsValidos(body.direccion_ids);
    if ("direccion_a_ot_id" in body) out.direccionAOt = Number(body.direccion_a_ot_id) > 0 ? Number(body.direccion_a_ot_id) : null;
  } else if (Array.isArray(body.direcciones)) {
    const ids = [];
    for (const d of body.direcciones) { const id = await direccionDeCatalogo(conn, d); if (id && !ids.includes(id)) ids.push(id); }
    out.direcciones = ids;
  }
  return out;
}

// Los checks "En la OT" son de un solo uso: una vez que los datos se enviaron a la OT
// se desmarcan (contacto y dirección). No borra ningún contacto ni dirección.
router.post("/:id/limpiar-a-ot", authMiddleware, async (req, res) => {
  try {
    await pool.query("UPDATE cliente_contactos SET a_ot = 0 WHERE cliente_id = $1", [req.params.id]);
    await pool.query("UPDATE cliente_direcciones SET a_ot = 0 WHERE cliente_id = $1", [req.params.id]);
    res.json({ msg: "Marcas limpiadas" });
  } catch (err) {
    errorServidor(res, err);
  }
});

router.get("/:id/:tipo(contactos|direcciones)", authMiddleware, async (req, res) => {
  try {
    const { tabla, columna, catalogo } = VINCULOS[req.params.tipo];
    const result = await pool.query(
      `SELECT c.*, v.a_ot FROM ${catalogo} c JOIN ${tabla} v ON v.${columna} = c.id WHERE v.cliente_id = $1 ORDER BY v.orden, c.id`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    errorServidor(res, err);
  }
});

router.post("/:id/:tipo(contactos|direcciones)", authMiddleware, async (req, res) => {
  try {
    const { tabla, columna } = VINCULOS[req.params.tipo];
    const refId = Number(req.body[columna]);
    if (!Number.isInteger(refId) || refId <= 0) return res.status(400).json({ msg: "Registro inválido" });
    await pool.query(
      `INSERT INTO ${tabla} (cliente_id, ${columna}, orden)
       SELECT $1::int, $2::int, COALESCE(MAX(orden) + 1, 0) FROM ${tabla} WHERE cliente_id = $1::int
       ON CONFLICT DO NOTHING`,
      [req.params.id, refId]
    );
    res.status(201).json({ msg: "Vinculado" });
  } catch (err) {
    errorServidor(res, err);
  }
});

router.delete("/:id/:tipo(contactos|direcciones)/:refId", authMiddleware, async (req, res) => {
  try {
    const { tabla, columna } = VINCULOS[req.params.tipo];
    await pool.query(`DELETE FROM ${tabla} WHERE cliente_id = $1 AND ${columna} = $2`, [req.params.id, req.params.refId]);
    res.json({ msg: "Vínculo eliminado" });
  } catch (err) {
    errorServidor(res, err);
  }
});

export default router;
