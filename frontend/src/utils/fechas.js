// Fechas guardadas por el servidor (ISO) mostradas en hora de Chile, formato 23-10-2026 y 23-10-2026 14:35.
const ZONA = "America/Santiago";

const partes = (valor, opciones) => {
  const fecha = new Date(valor);
  if (!valor || isNaN(fecha.getTime())) return null;
  return new Intl.DateTimeFormat("es-CL", { timeZone: ZONA, ...opciones }).format(fecha);
};

const dos = (n) => String(n).padStart(2, "0");
// Día de calendario (AAAA-MM-DD) de una fecha en hora local del navegador; «hoy» por defecto de los formularios nuevos.
export const aIso = (fecha) => `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
export const hoyIso = () => aIso(new Date());

// Columnas DATE del servidor (2026-12-09 o 2026-12-09T00:00:00.000Z) como 09-12-2026, leyendo el texto: pasar por new Date() corría el día en la web
// (Neon entrega medianoche UTC y en Chile eso es el día anterior a las 21:00).
export const fechaDia = (valor) => {
  const [a, m, d] = String(valor ?? "").substring(0, 10).split("-");
  return a && m && d ? `${d}-${m}-${a}` : "-";
};

export const fechaCL = (valor) => partes(valor, { day: "2-digit", month: "2-digit", year: "numeric" }) || "";

export const fechaHoraCL = (valor) => {
  const dia = fechaCL(valor);
  const hora = partes(valor, { hour: "2-digit", minute: "2-digit", hour12: false });
  return dia && hora ? `${dia} ${hora}` : dia;
};

// Días de calendario entre dos días AAAA-MM-DD (b - a) y suma de días a un día AAAA-MM-DD, sin horas ni zonas horarias (se calcula en UTC).
const diaUtc = (iso) => { const [a, m, d] = String(iso).split("-").map(Number); return Date.UTC(a, m - 1, d); };
export const diasEntre = (a, b) => Math.round((diaUtc(b) - diaUtc(a)) / 86400000);
export const sumarDias = (iso, n) => { const f = new Date(diaUtc(iso) + n * 86400000); return `${f.getUTCFullYear()}-${dos(f.getUTCMonth() + 1)}-${dos(f.getUTCDate())}`; };
