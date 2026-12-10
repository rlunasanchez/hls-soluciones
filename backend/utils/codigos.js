// Códigos autogenerados de los catálogos (CL-0001, CO-0001, DI-0001, EQ-0001): máximo existente + 1, nunca por id de base.
// `db` es el pool o un cliente; `tabla` y `prefijo` son siempre constantes del código, nunca datos del usuario.
export async function siguienteCodigo(db, tabla, prefijo) {
  const result = await db.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(codigo FROM 4) AS INTEGER)), 0) AS num FROM ${tabla} WHERE codigo ~ '^${prefijo}-[0-9]+$'`
  );
  return `${prefijo}-${String(Number(result.rows[0].num) + 1).padStart(4, "0")}`;
}
