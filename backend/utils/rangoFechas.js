// Validaciones de fechas para el calendario y los apuntes. Mismo archivo en `main` (MySQL) y `deploy/cloud` (PostgreSQL).

// ¿Es una fecha real con formato AAAA-MM-DD? (rechaza "2026-02-31" y cualquier otro texto)
export const esFechaIso = (valor) => {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
};

const MS_DIA = 24 * 60 * 60 * 1000;

// Lee ?desde=&hasta= del pedido. Devuelve { desde, hasta } o null si falta alguna, no son fechas reales, el rango está
// al revés o es más largo que `maxDias` (el calendario pide un mes; el tope evita consultas enormes).
export function leerRango(query, maxDias = 62) {
  const { desde, hasta } = query;
  if (!esFechaIso(desde) || !esFechaIso(hasta) || desde > hasta) return null;
  const dias = (new Date(`${hasta}T00:00:00Z`) - new Date(`${desde}T00:00:00Z`)) / MS_DIA;
  return dias <= maxDias ? { desde, hasta } : null;
}
