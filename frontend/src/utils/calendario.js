import { MENU_MODULOS } from "./menuModulos";

// Lógica sin interfaz del calendario del inicio: fechas del mes, textos en español y qué evento abre cada pantalla.
// Todas las fechas viajan como texto AAAA-MM-DD (sin hora): así no hay desfase de zona horaria con el servidor.

export const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
export const DIAS_SEMANA = ["L", "M", "M", "J", "V", "S", "D"];

const dos = (n) => String(n).padStart(2, "0");
export const aIso = (fecha) => `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
export const hoyIso = () => aIso(new Date());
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

// Colores: los de cada módulo, tomados del menú del sistema (un solo lugar); el apunte usa el violeta de Contactos para no confundirse con el azul de la orden de compra.
const colorDe = (etiqueta) => MENU_MODULOS.find((m) => m.label === etiqueta)?.color;
export const COLORES = { ot: colorDe("Orden de Trabajo"), cotizacion: colorDe("Cotizaciones"), orden_compra: colorDe("Orden de Compra"), apunte: colorDe("Contactos") };
export const LEYENDA = [["ot", "OT"], ["cotizacion", "Cotización"], ["orden_compra", "Orden de compra"], ["apunte", "Apunte"]];

// Tipos de evento que entrega el servidor: a qué grupo (color) pertenecen, cómo se llama la fecha y a qué pantalla llevan.
const TIPOS = {
  ot_ingreso: { grupo: "ot", accion: "Ingreso" },
  ot_termino: { grupo: "ot", accion: "Término" },
  ot_entrega: { grupo: "ot", accion: "Entrega" },
  cotizacion: { grupo: "cotizacion", accion: "Vence" },
  orden_compra: { grupo: "orden_compra", accion: "Vence" },
};
export const grupoDe = (evento) => TIPOS[evento.tipo]?.grupo || "apunte";

// «Entrega · OT 02800 · Cliente», «Vence · Cotización 2801 · Cliente»
export function etiquetaEvento(evento) {
  const { grupo, accion } = TIPOS[evento.tipo];
  const documento = grupo === "ot" ? `OT ${String(evento.numero).split("-").pop()}` : grupo === "cotizacion" ? `Cotización ${evento.numero}` : `OC ${evento.numero}`;
  return [accion, documento, evento.cliente].filter(Boolean).join(" · ");
}

// Pantalla y estado de navegación que abren el documento del evento en modo Ver (los mismos que usan los chips «Asociadas» de la OT)
export function destinoEvento(evento) {
  const { grupo } = TIPOS[evento.tipo];
  if (grupo === "ot") return { ruta: "/orden-trabajo", state: { verOrdenId: evento.id, verOrdenSoloLectura: true } };
  if (grupo === "cotizacion") return { ruta: "/cotizaciones", state: { cotizacionId: evento.id, cotizacionSoloLectura: true } };
  return { ruta: "/orden-compra", state: { ordenCompraId: evento.id, ordenCompraSoloLectura: true } };
}

// Agrupa eventos y apuntes por día: { "2026-12-05": { eventos: [...], apuntes: [...] } }
export function agruparPorDia(eventos, apuntes) {
  const dias = {};
  const dia = (iso) => (dias[iso] ||= { eventos: [], apuntes: [] });
  eventos.forEach((e) => dia(e.fecha).eventos.push(e));
  apuntes.forEach((a) => dia(a.fecha).apuntes.push(a));
  return dias;
}

// Grupos distintos que tiene un día (para dibujar un punto de cada color, sin repetir)
export const gruposDelDia = (datos) => (datos ? [...new Set([...datos.eventos.map(grupoDe), ...(datos.apuntes.length ? ["apunte"] : [])])] : []);
