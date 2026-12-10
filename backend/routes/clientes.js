import express from "express";
import dotenv from "dotenv";
import pool from "../config/db.js";
import { authMiddleware, adminOnly } from "../middleware/authMiddleware.js";
import { normalizarRut, validarRutChileno, validarEmail } from "../utils/validaciones.js";
import consultaRouter, { enriquecerClientes, buscarDuplicadoRut } from "./clientesConsulta.js";
import { errorServidor } from "../utils/errores.js";
import vinculosRouter, { sincronizarVinculos, idsDeVinculos } from "./clientesVinculos.js";

dotenv.config();
const router = express.Router();

async function generarCodigo() {
  const result = await pool.query("SELECT codigo FROM clientes WHERE codigo LIKE 'CL-%' ORDER BY id DESC LIMIT 1");
  if (result.rows.length === 0) return "CL-0001";
  const num = parseInt(result.rows[0].codigo.split("-")[1], 10) || 0;
  return `CL-${String(num + 1).padStart(4, "0")}`;
}

// Consultas: listado, búsqueda y verificación (ver clientesConsulta.js). Va antes de las rutas con /:id.
router.use("/", consultaRouter);

// Vínculos con Contactos y Direcciones (clientesVinculos.js): lista, alta y baja de vínculos y limpieza de «En la OT».
router.use("/", vinculosRouter);

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM clientes WHERE id = $1`, [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ msg: "Cliente no encontrado" });
    res.json((await enriquecerClientes(result.rows))[0]);
  } catch (err) {
    errorServidor(res, err);
  }
});

router.post("/", authMiddleware, async (req, res) => {
  const { razon_social, giro, rut, direccion, ciudad, comuna, telefono, email } = req.body;
  const tipo = req.body.tipo === "PERSONA" ? "PERSONA" : "EMPRESA";
  try {
    const codigo = await generarCodigo();
    // Datos mínimos obligatorios: Razón Social + RUT
    if (!razon_social || !razon_social.trim()) {
      return res.status(400).json({ msg: "Ingrese la Razón Social" });
    }
    if (!rut || !rut.trim()) {
      return res.status(400).json({ msg: "Ingrese el RUT" });
    }
    // RUT "19" = comodín para clientes sin RUT conocido: se permite repetir sin validación
    if (normalizarRut(rut) !== "19") {
      if (!validarRutChileno(rut)) {
        return res.status(400).json({ msg: "RUT inválido" });
      }
      // RUT único: comparación normalizada (solo dígitos + K, ignora formato guardado)
      const dup = await buscarDuplicadoRut(rut);
      if (dup) {
        return res.status(400).json({ msg: `El cliente ya existe (${dup.codigo || "CL-????"})` });
      }
    }
    if (String(email || "").trim() && !validarEmail(email)) {
      return res.status(400).json({ msg: "Email inválido" });
    }
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        `INSERT INTO clientes (codigo, tipo, razon_social, giro, rut, direccion, ciudad, comuna, telefono, email)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
        [codigo, tipo, razon_social, giro || '', rut, direccion || '', ciudad || '', comuna || '', telefono || '', email || '']
      );
      const nuevoId = result.rows[0].id;
      const vinc = await idsDeVinculos(client, req.body);
      if (vinc.contactos) await sincronizarVinculos(client, nuevoId, "contactos", vinc.contactos, vinc.contactoAOt);
      if (vinc.direcciones) await sincronizarVinculos(client, nuevoId, "direcciones", vinc.direcciones, vinc.direccionAOt);
      await client.query("COMMIT");
      res.status(201).json({ msg: "Cliente creado", codigo, id: nuevoId });
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  } catch (err) {
    errorServidor(res, err);
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { razon_social, giro, rut, direccion, ciudad, comuna, telefono, email } = req.body;
  // Si el llamado no envía el tipo, se conserva el que ya tiene el cliente
  const tipoNuevo = req.body.tipo === "PERSONA" ? "PERSONA" : req.body.tipo === "EMPRESA" ? "EMPRESA" : null;
  try {
    // Datos mínimos obligatorios: Razón Social + RUT
    if (!razon_social || !razon_social.trim()) {
      return res.status(400).json({ msg: "Ingrese la Razón Social" });
    }
    if (!rut || !rut.trim()) {
      return res.status(400).json({ msg: "Ingrese el RUT" });
    }
    // RUT "19" = comodín para clientes sin RUT conocido: se permite repetir sin validación
    if (normalizarRut(rut) !== "19") {
      if (!validarRutChileno(rut)) {
        return res.status(400).json({ msg: "RUT inválido" });
      }
      // RUT único: comparación normalizada (excluyendo este cliente)
      const dup = await buscarDuplicadoRut(rut, Number(id));
      if (dup) {
        return res.status(400).json({ msg: `El RUT ya existe (${dup.codigo || "CL-????"})` });
      }
    }
    if (String(email || "").trim() && !validarEmail(email)) {
      return res.status(400).json({ msg: "Email inválido" });
    }
    const existing = await pool.query("SELECT codigo, rut, telefono, email FROM clientes WHERE id = $1", [id]);
    const antes = existing.rows[0] || {};
    let codigo = existing.rows[0]?.codigo;
    if (!codigo) codigo = await generarCodigo();

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `UPDATE clientes SET codigo=$1, tipo=COALESCE($2::varchar, tipo), razon_social=$3, giro=$4, rut=$5, direccion=$6, ciudad=$7, comuna=$8, telefono=$9, email=$10 WHERE id=$11`,
        [codigo, tipoNuevo, razon_social, giro || '', rut, direccion || '', ciudad || '', comuna || '', telefono || '', email || '', id]
      );
      // Sincroniza en las OT de este cliente solo sus datos propios (Contacto
      // ya no se deriva de Cliente — vive aparte en el catálogo de Contactos
      // y se administra por OT, no se pisa acá).
      // RUT, fono y email solo se pisan en la OT si cambiaron en el cliente: así editar otro dato
      // (o un cliente con el fono vacío) no borra lo que cada OT ya tenía.
      const cambio = (nuevo, viejo) => (nuevo || '') !== (viejo || '');
      const params = [razon_social, id];
      const sets = ["cliente = $1", "cliente_tipo = (SELECT tipo FROM clientes WHERE id = $2)"];
      const agregar = (col, valor) => { params.push(valor || null); sets.push(`${col} = $${params.length}`); };
      if (cambio(rut, antes.rut)) agregar("rut", rut);
      if (cambio(telefono, antes.telefono)) agregar("fono_principal", telefono);
      if (cambio(email, antes.email)) agregar("email", email);
      params.push(id);
      // La OT y la cotización guardan el cliente con las mismas columnas: las dos se sincronizan igual.
      for (const tabla of ["ordenes_trabajo", "cotizaciones", "ordenes_compra", "informes_tecnicos"]) {
        await client.query(`UPDATE ${tabla} SET ${sets.join(", ")} WHERE cliente_id = $${params.length}`, params);
      }
      // Vínculos: solo si el formulario los envía (así otros llamados al PUT no los borran)
      const vinc = await idsDeVinculos(client, req.body);
      if (vinc.contactos) await sincronizarVinculos(client, id, "contactos", vinc.contactos, vinc.contactoAOt);
      if (vinc.direcciones) await sincronizarVinculos(client, id, "direcciones", vinc.direcciones, vinc.direccionAOt);
      await client.query("COMMIT");
      res.json({ msg: "Cliente actualizado", codigo });
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  } catch (err) {
    if (err.http) return res.status(err.http).json({ msg: err.message });
    errorServidor(res, err);
  }
});

router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM clientes WHERE id = $1", [id]);
    res.json({ msg: "Cliente eliminado" });
  } catch (err) {
    errorServidor(res, err);
  }
});

export default router;
