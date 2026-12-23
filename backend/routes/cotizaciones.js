import { CAMPOS } from "../utils/camposCotizacion.js";
import { filtrosCotizaciones } from "../utils/filtrosCotizaciones.js";
import { crearRutasDocumento } from "./documentoComercial.js";

// Cotizaciones: toda la lógica común (folio, ítems, montos, vínculos con los mantenedores, listado paginado) está en
// documentoComercial.js; aquí solo va lo propio de la cotización. Listado: ?pagina=&limite=&folio=&cliente=&orden_id= (límite máximo 100).
export default crearRutasDocumento({
  tabla: "cotizaciones",
  tablaItems: "cotizacion_items",
  fkItems: "cotizacion_id",
  folioInicial: 3800,
  uneOrden: true,
  campos: CAMPOS,
  filtros: filtrosCotizaciones,
  columnasLista: `id, folio, fecha_emision, fecha_valido_hasta, condicion, glosa,
        cliente_id, cliente_tipo, cliente, rut, fono_principal, email,
        contacto_id, contacto, fono_contacto, email_contacto, cargo_contacto,
        direccion_id, direccion, ciudad, comuna,
        ejecutivo, ejecutivo_fono, ejecutivo_email,
        neto, iva_porcentaje, iva, total,
        orden_id, orden_numero, fecha_creacion, fecha_actualizacion`,
  textos: {
    creada: "Cotización creada",
    noEncontrada: "Cotización no encontrada",
    actualizada: "Cotización actualizada",
    eliminada: "Cotización eliminada",
  },
});
