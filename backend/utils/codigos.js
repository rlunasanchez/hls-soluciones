// Códigos autogenerados de los catálogos (CL-0001, CO-0001, DI-0001, EQ-0001): máximo existente + 1, nunca por id de base.
// `db` es el pool o una conexión; `tabla` y `prefijo` son siempre constantes del código, nunca datos del usuario.
export async function siguienteCodigo(db, tabla, prefijo) {
  const [rows] = await db.query(
    `SELECT MAX(CAST(SUBSTRING(codigo, 4) AS UNSIGNED)) AS num FROM ${tabla} WHERE codigo LIKE '${prefijo}-%'`
  );
  return `${prefijo}-${String((rows[0].num || 0) + 1).padStart(4, "0")}`;
}
