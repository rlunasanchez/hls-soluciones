import { once } from "events";
import rateLimit from "express-rate-limit";
import { TABLAS_RESPALDO, TABLAS_SIN_RESPALDO, RESPALDOS_POR_HORA } from "./tablasRespaldo.js";

// Lo del respaldo que no depende del motor de base de datos (routes/respaldo.js; mismo archivo en `main` y `deploy/cloud`, sin SQL).

// Límite de respaldos por hora (protección: cada uno lee toda la base).
export const limitadorRespaldo = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: RESPALDOS_POR_HORA,
  message: { msg: `Se pueden hacer hasta ${RESPALDOS_POR_HORA} respaldos por hora; intente más tarde` }
});

// Fecha y hora de Chile como AAAA-MM-DD-HHMM (el servidor está en UTC): nombre del archivo y cabecera.
export const marcaDeTiempo = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}-${p.hour}${p.minute}`;
};

// Orden final de tablas a respaldar: las de la lista que existen en la base (en su orden) y, al final, las que existen y nadie listó
// (ni como respaldadas ni como excluidas): una tabla nueva no se olvida en silencio.
export function ordenarTablas(existentes) {
  const presentes = new Set(existentes);
  const conocidas = new Set([...TABLAS_RESPALDO, ...TABLAS_SIN_RESPALDO]);
  const desconocidas = [...presentes].filter((t) => !conocidas.has(t)).sort();
  return { tablas: [...TABLAS_RESPALDO.filter((t) => presentes.has(t)), ...desconocidas], desconocidas };
}

// Escribe en un stream respetando la contrapresión (si el navegador baja lento, la lectura de la base espera).
export const crearEscritor = (stream) => async (texto) => { if (!stream.write(texto)) await once(stream, "drain"); };
