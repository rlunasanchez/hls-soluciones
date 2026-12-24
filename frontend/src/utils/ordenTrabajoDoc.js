// Generador del documento "Orden de Trabajo" (HTML listo para imprimir/guardar como PDF).
// Función pura: no toca el DOM ni React. La impresión la dispara utils/imprimir.js.
import { CONDICIONES_ORDEN_TRABAJO } from "./empresa";
import { capitalizarNombre } from "./helpers";
import { fechaHoraCL } from "./fechas";
import { ESTILOS_COMUNES } from "./pdfEstilos";
import { esc, fecha, campo, h2 } from "./pdfHelpers";
import { ESTILOS_CAJA_TITULO, cabeceraEmpresa, cajaTitulo } from "./pdfDocumento";
import { MAX_INSUMOS } from "./constantes";
import { PDF_COLOR } from "./pdfColores";

const parseJsonArray = (val) => {
  try {
    const arr = JSON.parse(val || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
};

// ── Derivación de listas desde la orden cruda (snake_case) ──────────────
// Exportada para que el modal de opciones use exactamente el mismo orden/
// filtro que el generador: así no hay dos verdades sobre qué índice es qué.
export function derivarListas(orden) {
  const insumos = [];
  for (let i = 1; i <= MAX_INSUMOS; i++) {
    const nombre = String(orden[`insumo${i}`] || "").trim();
    if (nombre) insumos.push({ n: i, nombre });
  }
  const direccionesExtra = parseJsonArray(orden.direcciones_extra).filter((d) => String(d?.direccion || "").trim());
  return { insumos, direccionesExtra };
}

// orden.ciudad es la Ciudad propia de la OT (agregada junto a Dirección/Comuna).
// Para OT viejas guardadas antes de ese campo, se cae al criterio anterior:
// dirección Matriz con ciudad cargada, si no la primera dirección extra que la
// tenga. Nunca se deriva de la comuna.
function resolverCiudad(orden, direccionesExtra) {
  if (String(orden.ciudad || "").trim()) return orden.ciudad;
  const matriz = direccionesExtra.find((d) => d.tipo === "Matriz" && String(d.ciudad || "").trim());
  if (matriz) return matriz.ciudad;
  const conCiudad = direccionesExtra.find((d) => String(d.ciudad || "").trim());
  return conCiudad ? conCiudad.ciudad : "";
}

function seccionTexto(titulo, valor) {
  return `<section class="sec sec-grande">${h2(titulo)}<div class="txt txt-grande">${esc(valor)}</div></section>`;
}

function seccionObservaciones(orden) {
  const fc = fecha(orden.fecha_compra);
  const extra = fc ? `F/COMPRA <b>${esc(fc)}</b>` : "";
  return `<section class="sec">${h2("Observaciones", extra)}<div class="txt" style="min-height: 14mm">${esc(orden.observaciones)}</div></section>`;
}

function piePagina(orden, imprime) {
  return `
  <div class="pie">
    <div class="firmas">
      <div class="firma-linea">
        <div class="t">Recibido conforme — Cliente</div>
        <div class="n">Nombre · RUT · Fecha</div>
      </div>
      <div class="firma-linea">
        <div class="t">Técnico</div>
        <div class="n">${esc(capitalizarNombre(imprime || orden.tecnico_asignado))}</div>
      </div>
    </div>
    <div class="legales">
      <p><span>*</span><span>${esc(CONDICIONES_ORDEN_TRABAJO.join(" "))}</span></p>
    </div>${imprime ? `
    <div class="impreso">Impreso por ${esc(capitalizarNombre(imprime))} · ${esc(fechaHoraCL(new Date()))}</div>` : ""}
  </div>`;
}

// ── Estilos de impresión ─────────────────────────────────────────────────
// Un solo acento (${PDF_COLOR.primario}, el --primary de la app). La modernización
// respecto al informe en papel: secciones como tarjetas con tinte suave,
// barra de acento en vez de línea completa, folio como badge, chips
// rellenos. Mismo orden de datos que antes, solo cambia la piel visual.
const ESTILOS = `${ESTILOS_COMUNES}${ESTILOS_CAJA_TITULO}
/* El encabezado lleva a la derecha el recuadro «ORDEN DE TRABAJO / N°» (el mismo de la OC y la cotización, v2.280); el logo de Brother se quitó «de momento». */
.folio-esquina { position: absolute; top: 1.6mm; right: 4mm; padding: 1pt 10pt; }   /* la fecha va en la esquina superior derecha de «Datos de Cliente» */
.emitida { margin: 2pt 0 0; font-size: 7pt; color: ${PDF_COLOR.gris}; }
.garantia-chip { position: absolute; top: 2.2mm; right: 4mm; background: ${PDF_COLOR.primario}; border-radius: 999px; padding: 2pt 9pt; font-size: 6.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: ${PDF_COLOR.blanco}; }
.chips { margin-top: .8mm; }
.chip { display: inline-block; max-width: 100%; overflow-wrap: anywhere; background: ${PDF_COLOR.fondoAzul}; border: .5pt solid rgba(12,74,140,.15); border-radius: 999px; padding: 1.5pt 7pt; font-size: 9pt; font-weight: 600; color: ${PDF_COLOR.primario}; margin: 0 3pt 2pt 0; }
.txt { white-space: pre-wrap; overflow-wrap: anywhere; min-height: 0; font-size: 9pt; orphans: 3; widows: 3; }
.sec-grande { padding: 5mm 4mm 4.5mm; }
.txt-grande { font-size: 9pt; line-height: 1.6; min-height: 18mm; }
.pie { margin-top: auto; padding-top: 2.5mm; break-inside: avoid; }
.firmas { display: grid; grid-template-columns: 1fr 1fr; column-gap: 14mm; }
.firma-linea { border-top: .5pt solid ${PDF_COLOR.grisClaro}; width: 60mm; margin-top: 7mm; padding-top: 1.5mm; text-align: center; }
.firma-linea .t { font-size: 6pt; text-transform: uppercase; letter-spacing: .06em; color: ${PDF_COLOR.gris}; }
.firma-linea .n { font-size: 8pt; font-weight: 600; margin-top: .8mm; overflow-wrap: anywhere; }
.impreso { margin-top: 1.5mm; text-align: right; font-size: 6pt; color: ${PDF_COLOR.gris}; }
.legales { margin-top: 3mm; font-size: 6pt; color: ${PDF_COLOR.gris}; }
.legales p { display: flex; gap: 3pt; margin: 0 0 1.2mm; }   /* el asterisco aparte: todas las líneas del texto parten alineadas */
`;

// ── Generación ────────────────────────────────────────────────────────────
// orden: fila cruda de la OT (snake_case, tal como llega del listado GET /api/ordenes).
// opciones: booleanos por sección (contacto, averia, firma; el informe técnico y las observaciones salen siempre) + array de booleanos alineado 1:1 con derivarListas(orden).insumos.
// imprime: nombre de quien imprime; va en la firma «Técnico» (si falta, el técnico asignado a la OT).
// La OT tiene un solo contacto; opciones.contacto === false lo omite del PDF.
export function generarHtmlOrdenTrabajo(orden, opciones, imprime = "") {
  const { insumos, direccionesExtra } = derivarListas(orden);
  const numero = String(orden.numero_orden || "").split("-").pop() || "—";
  const ciudad = resolverCiudad(orden, direccionesExtra);

  const insumosSel = insumos.filter((_, i) => opciones.insumos?.[i]);

  const marcaModelo = [orden.marca, orden.modelo].filter((v) => String(v || "").trim()).join(" ");

  // Empresa: la dirección es la del contacto y va en la sección Contacto. Persona: ella misma es el
  // contacto, así que no hay sección Contacto y su dirección va en Datos de Cliente.
  const esPersona = orden.cliente_tipo === "PERSONA";
  const camposDireccion = `
        ${campo("Dirección", orden.direccion)}
        ${campo("Ciudad - Comuna", [ciudad, orden.comuna].filter((v) => String(v || "").trim()).join(" - "))}`;

  const seccionContacto = (esPersona || opciones.contacto === false) ? "" : `
    <section class="sec">
      ${h2("Contacto")}
      <div class="grid grid-3">
        ${campo("Contacto", orden.contacto)}
        ${campo("Cargo Contacto", orden.cargo_contacto)}
        ${campo("Email Contacto", orden.email_contacto)}
        ${campo("Fono Contacto", orden.fono_contacto, true)}${camposDireccion}
      </div>
    </section>`;

  const seccionCliente = `
    <section class="sec" style="position: relative">
      <div class="folio folio-esquina"><span class="l">Fecha</span><span class="v">${esc(fecha(orden.fecha))}</span></div>
      ${h2("Datos de Cliente")}
      <div class="grid grid-3">
        ${campo("Cliente", orden.cliente)}
        ${campo("RUT", orden.rut, true)}${esPersona ? camposDireccion : ""}
        ${campo("Teléfono", orden.fono_principal, true)}
        ${campo("Email Cliente", orden.email)}
      </div>
    </section>${seccionContacto}`;

  // El título ya no dice "Técnico Asignado" porque ese dato se muestra abajo
  // en el bloque "Técnico" (línea ~103); el campo sigue en formulario y BD.
  const seccionEquipo = `
    <section class="sec" style="position: relative">
      ${orden.es_garantia ? '<span class="garantia-chip">Garantía</span>' : ""}
      ${h2("Datos de Equipo")}
      <div class="grid grid-3">
        ${campo("Equipo", orden.equipo)}
        ${campo("Marca / Modelo", marcaModelo)}
        ${campo("Serie", orden.serie, true)}
        ${campo("Contador Pág.", orden.contador_pag_out, true)}
        ${campo("Nivel de Tinta", orden.nivel_tinta)}
        ${campo(orden.guia && orden.factura ? "Guía / Factura" : orden.guia ? "Guía" : "Factura", [orden.guia, orden.factura].filter(Boolean).join(" / "), true)}
      </div>
      ${insumosSel.length ? `<div class="sub">› Insumos</div><div class="chips">${insumosSel.map((i) => `<span class="chip">${esc(i.nombre)}</span>`).join("")}</div>` : ""}
    </section>`;

  const seccionAveria = opciones.averia && orden.averia ? seccionTexto("Falla — Incidencia", orden.averia) : "";
  // «Informe Técnico» y «Observaciones» salen SIEMPRE (con su recuadro vacío si no tienen texto): la OT impresa se ve completa
  const seccionActividad = seccionTexto("Informe Técnico", orden.actividad);
  const seccionObs = seccionObservaciones(orden);
  const pie = opciones.firma ? piePagina(orden, imprime) : "";

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>${esc(tituloDocumento(orden))}</title>
<style>${ESTILOS}</style>
</head>
<body>
  <div class="page">
  ${cabeceraEmpresa(cajaTitulo("ORDEN DE TRABAJO", numero, "N°"))}

  ${seccionCliente}
  ${seccionEquipo}
  ${seccionAveria}
  ${seccionActividad}
  ${seccionObs}
  ${pie}
  </div>
</body>
</html>`;
}

export function tituloDocumento(orden) {
  const numero = String(orden.numero_orden || "").split("-").pop() || "SIN-NUMERO";
  const cliente = String(orden.cliente || "").trim();
  return `ORDEN DE TRABAJO ${numero}${cliente ? " - " + cliente : ""}`;
}
