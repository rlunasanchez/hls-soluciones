// Piezas comunes de los documentos comerciales (Cotización y Orden de Compra): conversores de los datos del formulario,
// los grupos de columnas que comparten y el armado de su INSERT / UPDATE a partir de una lista de campos
// (como camposOrden.js). Nada se guarda como JSON: los ítems van en su tabla y los montos en columnas.
// Este archivo es idéntico en `main` (MySQL) y en `deploy/cloud` (PostgreSQL): el SQL usa "?" y `numerarMarcadores`
// (de filtrosOrdenes.js) los vuelve $1, $2… solo en PostgreSQL.

export const tal = (v) => v;                                   // obligatorios: se guardan tal cual
export const texto = (v) => v || null;                         // vacío -> NULL
export const obligatorio = (v) => v || "";                     // NOT NULL sin valor -> cadena vacía
export const tipoCliente = (v) => (v === "PERSONA" ? "PERSONA" : "EMPRESA");

// Cada campo es [columna de la base, clave que llega del formulario, conversión]. El orden es el del INSERT.
// Tercero (el cliente en la Cotización, el proveedor en la OC), contacto y dirección: las MISMAS columnas que la OT,
// así se reutilizan los vínculos con los mantenedores (ordenesVinculos.js) y la sincronización con el cliente.
// Los vínculos (cliente_id, contacto_id, direccion_id) los resuelve el servidor al guardar.
export const CAMPOS_TERCERO = [
  ["cliente", "cliente", obligatorio],
  ["rut", "rut", texto],
  ["fono_principal", "fonoPrincipal", texto],
  ["email", "email", texto],
  ["cliente_tipo", "clienteTipo", tipoCliente],
  ["cliente_id", "clienteId", texto],
  ["contacto", "contacto", texto],
  ["fono_contacto", "fonoContacto", texto],
  ["email_contacto", "emailContacto", texto],
  ["cargo_contacto", "cargoContacto", texto],
  ["contacto_id", "contactoId", texto],
  ["direccion", "direccion", texto],
  ["ciudad", "ciudad", texto],
  ["comuna", "comuna", texto],
  ["direccion_id", "direccionId", texto],
];

export const CAMPOS_EJECUTIVO = [
  ["ejecutivo", "ejecutivo", texto],
  ["ejecutivo_fono", "ejecutivoFono", texto],
  ["ejecutivo_email", "ejecutivoEmail", texto],
];

// Guía de despacho y factura: se escriben en la OT y viajan (se copian) al informe; la cotización y la orden de compra ya no las llevan (v2.295).
export const CAMPOS_GUIA_FACTURA = [
  ["guia", "guia", texto],
  ["factura", "factura", texto],
];

// Los montos los calcula el servidor a partir de los ítems (utils/cotizacionTotales.js).
export const CAMPOS_MONTOS = [
  ["neto", "neto", tal],
  ["iva_porcentaje", "ivaPorcentaje", tal],
  ["iva", "iva", tal],
  ["total", "total", tal],
];

const valores = (campos, body) => campos.map(([, clave, convertir]) => convertir(body[clave]));

// INSERT de un documento nuevo (el folio va primero). Devuelve { sql, params }.
export function armarInsert(tabla, campos, body, folio) {
  const columnas = ["folio", ...campos.map(([columna]) => columna)];
  return {
    sql: `INSERT INTO ${tabla} (${columnas.join(", ")}) VALUES (${columnas.map(() => "?").join(", ")})`,
    params: [folio, ...valores(campos, body)],
  };
}

// UPDATE de un documento existente. Devuelve { sql, params }.
export function armarUpdate(tabla, campos, body, id) {
  return {
    sql: `UPDATE ${tabla} SET ${campos.map(([columna]) => `${columna} = ?`).join(", ")} WHERE id = ?`,
    params: [...valores(campos, body), id],
  };
}
