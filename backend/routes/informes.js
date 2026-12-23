import { CAMPOS } from "../utils/camposInforme.js";
import { filtrosInformes } from "../utils/filtrosInformes.js";
import { crearRutasDocumento } from "./documentoComercial.js";

// Informes Técnicos: la lógica común (folio, vínculos con los mantenedores, listado paginado) está en documentoComercial.js; aquí solo
// va lo propio del informe (no tiene ítems ni montos). Listado: ?pagina=&limite=&folio=&cliente=&orden=&orden_id= (límite máximo 100).
export default crearRutasDocumento({
  tabla: "informes_tecnicos",
  folioInicial: 1800,
  campos: CAMPOS,
  filtros: filtrosInformes,
  columnasLista: `id, folio, fecha_emision, atencion,
        cliente_id, cliente_tipo, cliente, rut, fono_principal, email,
        contacto_id, contacto, direccion_id, direccion, ciudad, comuna,
        equipo, marca, modelo, serie, fecha_ingreso, ejecutivo,
        orden_id, orden_numero, fecha_creacion, fecha_actualizacion`,
  textos: {
    creada: "Informe técnico creado",
    noEncontrada: "Informe técnico no encontrado",
    actualizada: "Informe técnico actualizado",
    eliminada: "Informe técnico eliminado",
  },
});
