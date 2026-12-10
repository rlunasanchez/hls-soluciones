import { MENU_MODULOS } from "./menuModulos";
import { aIso, hoyIso } from "./fechas";

export { hoyIso };

// Lógica sin interfaz de la agenda del inicio: fechas del mes, textos en español y cómo se agrupan las notas por día.
// Todas las fechas viajan como texto AAAA-MM-DD (sin hora): así no hay desfase de zona horaria con el servidor.

export const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
export const DIAS_SEMANA = ["L", "M", "M", "J", "V", "S", "D"];

const deIso = (iso) => { const [a, m, d] = iso.split("-").map(Number); return new Date(a, m - 1, d); };

// «Jueves, 3 de diciembre de 2026» a partir de AAAA-MM-DD
export const fechaLarga = (iso) => {
  const texto = new Intl.DateTimeFormat("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(deIso(iso));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

// Las 42 casillas (6 semanas, la semana parte en lunes) que se dibujan para un mes: { iso, dia, delMes }
export function diasDelMes(anio, mes) {
  const primero = new Date(anio, mes, 1);
  const inicio = new Date(anio, mes, 1 - ((primero.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => {
    const fecha = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    return { iso: aIso(fecha), dia: fecha.getDate(), delMes: fecha.getMonth() === mes };
  });
}

// Rango que se pide al servidor: desde la primera hasta la última casilla (42 días, dentro de su tope de 62)
export function rangoVisible(anio, mes) {
  const dias = diasDelMes(anio, mes);
  return { desde: dias[0].iso, hasta: dias[41].iso };
}

// Mes anterior (-1) o siguiente (+1): { anio, mes }
export const moverMes = (anio, mes, paso) => { const f = new Date(anio, mes + paso, 1); return { anio: f.getFullYear(), mes: f.getMonth() }; };

// Colores del punto de cada día: el violeta de Contactos (tomado del menú, un solo lugar) si queda algo pendiente y gris si todo está hecho.
export const COLORES = { pendiente: MENU_MODULOS.find((m) => m.label === "Contactos")?.color, hecha: "var(--text-muted)" };
// Cuántas notas del mismo día se ven a la vez en la lista; las demás van en otra página.
export const NOTAS_POR_PAGINA = 5;
export const LEYENDA = [["pendiente", "Pendiente"], ["hecha", "Hecha"]];

// Agrupa las notas por día: { "2026-12-05": [nota, …] } (el servidor ya las entrega ordenadas por hora)
export function agruparPorDia(apuntes) {
  const dias = {};
  apuntes.forEach((a) => (dias[a.fecha] ||= []).push(a));
  return dias;
}

// Estado del punto de un día: "pendiente" si alguna nota no está hecha, "hecha" si todas lo están, null si no hay notas
export const estadoDelDia = (notas) => (notas?.length ? (notas.some((n) => !n.hecho) ? "pendiente" : "hecha") : null);
