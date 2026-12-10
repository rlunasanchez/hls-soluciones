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
  const [rows] = await pool.query(
    "SELECT MAX(CAST(SUBSTRING(codigo, 4) AS UNSIGNED)) AS num FROM clientes WHERE codigo LIKE 'CL-%'"
  );
  const num = rows[0].num || 0;
  return `CL-${String(num + 1).padStart(4, "0")}`;
}

// Consultas: listado, búsqueda y verificación (ver clientesConsulta.js). Va antes de las rutas con /:id.
router.use("/", consultaRouter);

// Vínculos con Contactos y Direcciones (clientesVinculos.js): lista, alta y baja de vínculos y limpieza de «En la OT».
router.use("/", vinculosRouter);

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * FROM clientes WHERE id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ msg: "Cliente no encontrado" });
    res.json((await enriquecerClientes(rows))[0]);
  } catch (err) {
    errorServidor(res, err);
  }
});

router.post("/", authMiddleware, async (req, res) => {
  const { razon_social, giro, rut, direccion, ciudad, comuna, telefono, email } = req.body;
  const tipo = req.body.tipo === "PERSONA" ? "PERSONA" : "EMPRESA";
  const codigo = await generarCodigo();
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
      // RUT único: comparación normalizada (solo dígitos + K, ignora formato guardado)
      const dup = await buscarDuplicadoRut(rut);
      if (dup) {
        return res.status(400).json({ msg: `El cliente ya existe (${dup.codigo || "CL-????"})` });
      }
    }
    if (String(email || "").trim() && !validarEmail(email)) {
      return res.status(400).json({ msg: "Email inválido" });
    }
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [result] = await connection.query(
        `INSERT INTO clientes (codigo, tipo, razon_social, giro, rut, direccion, ciudad, comuna, telefono, email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [codigo, tipo, razon_social, giro || '', rut, direccion || '', ciudad || '', comuna || '', telefono || '', email || '']
      );
      const vinc = await idsDeVinculos(connection, req.body);
      if (vinc.contactos) await sincronizarVinculos(connection, result.insertId, "contactos", vinc.contactos, vinc.contactoAOt);
      if (vinc.direcciones) await sincronizarVinculos(connection, result.insertId, "direcciones", vinc.direcciones, vinc.direccionAOt);
      await connection.commit();
      res.status(201).json({ msg: "Cliente creado", codigo, id: result.insertId });
    } catch (e) {
      await connection.rollback();
      throw e;
    } finally {
      connection.release();
    }
  } catch (err) {
    if (err.http) return res.status(err.http).json({ msg: err.message });
    errorServidor(res, err);
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { razon_social, giro, rut, direccion, ciudad, comuna, telefono, email } = req.body;
  // Si el llamado no envía el tipo, se conserva el que ya tiene el cliente
  const tipoNuevo = req.body.tipo === "PERSONA" ? "PERSONA" : req.body.tipo === "EMPRESA" ? "EMPRESA" : null;
  const connection = await pool.getConnection();
  try {
    // Datos mínimos obligatorios: Razón Social + RUT
    if (!razon_social || !razon_social.trim()) {
      connection.release();
      return res.status(400).json({ msg: "Ingrese la Razón Social" });
    }
    if (!rut || !rut.trim()) {
      connection.release();
      return res.status(400).json({ msg: "Ingrese el RUT" });
    }
    // RUT "19" = comodín para clientes sin RUT conocido: se permite repetir sin validación
    if (normalizarRut(rut) !== "19") {
      if (!validarRutChileno(rut)) {
        connection.release();
        return res.status(400).json({ msg: "RUT inválido" });
      }
      // RUT único: comparación normalizada (excluyendo este cliente)
      const dup = await buscarDuplicadoRut(rut, Number(id));
      if (dup) {
        connection.release();
        return res.status(400).json({ msg: `El RUT ya existe (${dup.codigo || "CL-????"})` });
      }
    }
    if (String(email || "").trim() && !validarEmail(email)) {
      connection.release();
      return res.status(400).json({ msg: "Email inválido" });
    }
    const [existing] = await connection.query("SELECT codigo, rut, telefono, email FROM clientes WHERE id = ?", [id]);
    const antes = existing[0] || {};
    let codigo = existing[0]?.codigo;
    if (!codigo) codigo = await generarCodigo();

    await connection.beginTransaction();
    await connection.query(
      `UPDATE clientes SET codigo=?, tipo=COALESCE(?, tipo), razon_social=?, giro=?, rut=?, direccion=?, ciudad=?, comuna=?, telefono=?, email=? WHERE id=?`,
      [codigo, tipoNuevo, razon_social, giro || '', rut, direccion || '', ciudad || '', comuna || '', telefono || '', email || '', id]
    );
    // Sincroniza en las OT de este cliente solo sus datos propios (Contacto
    // ya no se deriva de Cliente — vive aparte en el catálogo de Contactos
    // y se administra por OT, no se pisa acá).
    // RUT, fono y email solo se pisan en la OT si cambiaron en el cliente: así editar otro dato
    // (o un cliente con el fono vacío) no borra lo que cada OT ya tenía.
    const cambio = (nuevo, viejo) => (nuevo || '') !== (viejo || '');
    const sets = ["cliente = ?", "cliente_tipo = (SELECT tipo FROM clientes WHERE id = ?)"];
    const params = [razon_social, id];
    if (cambio(rut, antes.rut)) { sets.push("rut = ?"); params.push(rut || null); }
    if (cambio(telefono, antes.telefono)) { sets.push("fono_principal = ?"); params.push(telefono || null); }
    if (cambio(email, antes.email)) { sets.push("email = ?"); params.push(email || null); }
    // La OT, la cotización y la orden de compra (donde el cliente es el proveedor) y el informe técnico guardan el cliente con las mismas columnas: se sincronizan igual.
    for (const tabla of ["ordenes_trabajo", "cotizaciones", "ordenes_compra", "informes_tecnicos"]) {
      await connection.query(`UPDATE ${tabla} SET ${sets.join(", ")} WHERE cliente_id = ?`, [...params, id]);
    }
    // Vínculos: solo si el formulario los envía (así otros llamados al PUT no los borran)
    const vinc = await idsDeVinculos(connection, req.body);
    if (vinc.contactos) await sincronizarVinculos(connection, id, "contactos", vinc.contactos, vinc.contactoAOt);
    if (vinc.direcciones) await sincronizarVinculos(connection, id, "direcciones", vinc.direcciones, vinc.direccionAOt);
    await connection.commit();
    res.json({ msg: "Cliente actualizado", codigo });
  } catch (err) {
    await connection.rollback();
    if (err.http) return res.status(err.http).json({ msg: err.message });
    errorServidor(res, err);
  } finally {
    connection.release();
  }
});

router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM clientes WHERE id = ?", [id]);
    res.json({ msg: "Cliente eliminado" });
  } catch (err) {
    errorServidor(res, err);
  }
});

export default router;
