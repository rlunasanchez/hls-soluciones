// Valor de la UF de hoy (para el encabezado del inicio). Se consulta a una fuente pública y se guarda en memoria hasta que cambie el día en Chile, así
// los usuarios no golpean la fuente externa. Las fuentes se prueban en orden; si todas fallan se entrega el último valor guardado (aunque sea de ayer)
// o null. Para cambiar o agregar una fuente basta editar FUENTES.
const ESPERA_MS = 8000;

const hoyChile = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(new Date());

const FUENTES = [
  { url: "https://valor-uf.cl/api/v1/uf/hoy.json", leer: (d) => ({ fecha: d.fecha, valor: d.valor }) },
  { url: "https://findic.cl/api/uf", leer: (d) => ({ fecha: d.serie?.[0]?.fecha, valor: d.serie?.[0]?.valor }) }
];

let guardado = null;   // { fecha, valor, dia } — `dia` es el día de Chile en que se consultó

async function consultar(fuente) {
  const res = await fetch(fuente.url, { signal: AbortSignal.timeout(ESPERA_MS), headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { fecha, valor } = fuente.leer(await res.json());
  if (typeof valor !== "number" || !(valor > 0) || !fecha) throw new Error("respuesta sin valor");
  return { fecha, valor };
}

export async function obtenerUF() {
  const dia = hoyChile();
  if (guardado?.dia === dia) return { fecha: guardado.fecha, valor: guardado.valor };
  for (const fuente of FUENTES) {
    try {
      guardado = { ...(await consultar(fuente)), dia };
      return { fecha: guardado.fecha, valor: guardado.valor };
    } catch (err) {
      console.error(`UF: falló ${new URL(fuente.url).hostname}:`, err.message);
    }
  }
  return guardado ? { fecha: guardado.fecha, valor: guardado.valor } : null;
}

// Solo para pruebas: olvida el valor guardado.
export const olvidarUF = () => { guardado = null; };
