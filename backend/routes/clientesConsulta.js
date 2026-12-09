import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { normalizarRut } from "../utils/validaciones.js";
import { buscarClientesSql, filtrosListadoClientes, leerLimiteBusqueda, MIN_BUSQUEDA, RUT_NORMALIZADO } from "../utils/busquedaClientes.js";
import { leerPaginacion, paginacion, numerarMarcadores } from "../utils/filtrosOrdenes.js";
import { LIMITE_SIN_FILTROS } from "../utils/limites.js";
import { errorServidor } from "../utils/errores.js";

// Consultas de Clientes: listado (con paginación en el servidor), buscador de la OT, verificación de
// RUT o razón social repetidos y armado de cada cliente con su contacto y dirección de la OT.
// Las altas, ediciones y vínculos están en clientes.js, que monta este router antes de sus rutas /:id.
const router = express.Router();

// Busca otro cliente con el mismo RUT normalizado (sin puntos, guion ni espacios, en mayúscula). La
// comparación la hace la base y devuelve a lo más una fila: ya no se leen todos los clientes en cada alta.
export async function buscarDuplicadoRut(rut, excluirId = null) {
  const objetivo = normalizarRut(rut);
  if (!objetivo) return null;
  const result = await pool.query(`SELECT id, codigo, rut FROM clientes WHERE ${RUT_NORMALIZADO} = $1 AND id <> $2 LIMIT 1`, [objetivo, excluirId ?? 0]);
  return result.rows[0] || null;
}

// Con ?pagina=&limite=&nombre=&rut=: una página del listado de Clientes, filtrada en el servidor ({ clientes, pagination }).
// Con ?q=texto (2+ caracteres): solo los que coinciden, hasta ?limite= (por defecto 10), ya con su contacto y
// dirección de la OT (buscador de la OT). Sin parámetros: los 100 clientes más recientes.
router.get("/", authMiddleware, async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (q.length >= MIN_BUSQUEDA) {
      const { where, params } = buscarClientesSql(q, req.query.tipo);
      const result = await pool.query(numerarMarcadores(`SELECT * FROM clientes ${where} ORDER BY id DESC LIMIT ?`), [...params, leerLimiteBusqueda(req.query)]);
      return res.json(await enriquecerClientes(result.rows));
    }
    if (req.query.q !== undefined) return res.json([]);
    if (req.query.pagina !== undefined) {
      const { pagina, limite, offset } = leerPaginacion(req.query);
      const { where, params } = filtrosListadoClientes(req.query);
      const result = await pool.query(numerarMarcadores(`SELECT * FROM clientes ${where} ORDER BY id DESC LIMIT ? OFFSET ?`), [...params, limite, offset]);
      const total = await pool.query(numerarMarcadores(`SELECT COUNT(*) AS total FROM clientes ${where}`), params);
      return res.json({ clientes: await enriquecerClientes(result.rows), pagination: paginacion(pagina, limite, parseInt(total.rows[0].total)) });
    }
    const result = await pool.query(`SELECT * FROM clientes ORDER BY id DESC LIMIT ${LIMITE_SIN_FILTROS}`);
    res.json(await enriquecerClientes(result.rows));
  } catch (err) {
    errorServidor(res, err);
  }
});

// ¿Ya existe un cliente con este RUT (normalizado) o esta razón social (sin distinguir mayúsculas)?
// Devuelve { porRut, porNombre }, cada uno con { id, codigo, razon_social, rut } o null.
router.get("/verificar", authMiddleware, async (req, res) => {
  try {
    const campos = "id, codigo, razon_social, rut";
    const unico = async (sql, params) => (await pool.query(sql, params)).rows[0] || null;
    const dup = await buscarDuplicadoRut(req.query.rut);
    const porRut = dup ? await unico(`SELECT ${campos} FROM clientes WHERE id = $1`, [dup.id]) : null;
    const nombre = String(req.query.razon_social || "").trim().toUpperCase();
    const porNombre = nombre ? await unico(`SELECT ${campos} FROM clientes WHERE UPPER(TRIM(razon_social)) = $1 LIMIT 1`, [nombre]) : null;
    res.json({ porRut, porNombre });
  } catch (err) {
    errorServidor(res, err);
  }
});

// --- Compatibilidad con la OT/Cotización (diseño de la nube) ---
// Esas pantallas leen del cliente: contacto_nombre/email/fono/cargo (principal),
// "contactos" y "direcciones" como texto separado por ";;" con campos por "|".
// Acá se arman a partir de los contactos/direcciones VINCULADOS (mantenedores),
// y al escribir se aceptan esas mismas listas, que se convierten en
// altas/reutilizaciones sobre los mantenedores + vínculos.
const SEP_REG = ";;";
const limpiarCampo = (v) => String(v ?? "").replace(/[|;]/g, " ").trim();

export async function enriquecerClientes(rows) {
  if (rows.length === 0) return rows;
  const ids = rows.map((r) => r.id);
  const cos = (await pool.query(
    `SELECT v.cliente_id, v.a_ot, c.* FROM cliente_contactos v JOIN contactos c ON c.id = v.contacto_id
     WHERE v.cliente_id = ANY($1::int[]) ORDER BY v.cliente_id, v.orden, c.id`, [ids])).rows;
  const dis = (await pool.query(
    `SELECT v.cliente_id, v.a_ot, d.* FROM cliente_direcciones v JOIN direcciones d ON d.id = v.direccion_id
     WHERE v.cliente_id = ANY($1::int[]) ORDER BY v.cliente_id, v.orden, d.id`, [ids])).rows;
  const porCliente = (lista) => {
    const m = new Map();
    for (const r of lista) { if (!m.has(r.cliente_id)) m.set(r.cliente_id, []); m.get(r.cliente_id).push(r); }
    return m;
  };
  const mc = porCliente(cos), md = porCliente(dis);
  return rows.map((r) => {
    // Solo viaja a la OT el contacto/dirección marcado "En la OT" (a_ot). Sin marca no
    // viaja nada: el cliente no tiene contacto ni dirección por defecto.
    const listaC = mc.get(r.id) || [];
    const listaD = md.get(r.id) || [];
    const principal = listaC.find((c) => c.a_ot);
    const resto = listaC.filter((c) => c !== principal);
    const dirPrincipal = listaD.find((d) => d.a_ot);
    const esPersona = r.tipo === "PERSONA";
    // Persona: su dirección es la que tiene vinculada (la marcada "En la OT" o, si no hay marca
    // porque ya se usó, la primera). Empresa: solo la marcada.
    const dirOT = esPersona ? (dirPrincipal || listaD[0]) : dirPrincipal;
    return {
      ...r,
      // direccion / ciudad / comuna son los datos propios del cliente (no se tocan). La dirección
      // que viaja a la OT es la marcada "En la OT" y sale aparte, en ot_*.
      ot_direccion: dirOT?.direccion || "",
      ot_ciudad: dirOT?.ciudad || "",
      ot_comuna: dirOT?.comuna || "",
      // La persona no tiene contacto: sus datos (nombre, fono, email) ya van en Datos del cliente
      contacto_nombre: esPersona ? "" : (principal?.nombre || ""),
      contacto_email: esPersona ? "" : (principal?.email || ""),
      contacto_fono: esPersona ? "" : (principal?.fono || ""),
      contacto_cargo: esPersona ? "" : (principal?.cargo || ""),
      contacto_direccion: "",
      contactos: resto.map((c) => [c.nombre, c.email, c.fono, c.cargo, "", "", ""].map(limpiarCampo).join("|")).join(SEP_REG),
      direcciones: (md.get(r.id) || []).map((d) => ["", d.direccion, "", d.ciudad, d.comuna].map(limpiarCampo).join("|")).join(SEP_REG),
    };
  });
}


export default router;
