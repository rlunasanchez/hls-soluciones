import { CAMPOS, ivaDeCompra } from "../utils/camposOrdenCompra.js";
import { filtrosOrdenesCompra } from "../utils/filtrosOrdenesCompra.js";
import { texto } from "../utils/documentoComercial.js";
import { crearRutasDocumento, ITEM_BASE } from "./documentoComercial.js";

// Órdenes de Compra: toda la lógica común (folio, ítems, montos, vínculos con los mantenedores, listado paginado) está en
// documentoComercial.js; aquí solo va lo propio de la OC. El «cliente» es el proveedor (siempre una empresa).
// Listado: ?pagina=&limite=&folio=&cliente=&estado=&orden_id= (límite máximo 100). El primer folio es el 1073 (siguiente a la última OC del sistema antiguo).
export default crearRutasDocumento({
  tabla: "ordenes_compra",
  tablaItems: "ordenes_compra_items",
  fkItems: "orden_compra_id",
  folioInicial: 1073,
  ivaPorcentaje: ivaDeCompra,
  columnasItems: [...ITEM_BASE, ["unidad", texto]],
  campos: CAMPOS,
  filtros: filtrosOrdenesCompra,
  columnasLista: `id, folio, fecha_emision, fecha_valido_hasta, condicion, estado, centro_costo, tipo_compra, moneda, glosa,
        cliente_id, cliente_tipo, cliente, rut, fono_principal, email,
        contacto_id, contacto, fono_contacto, email_contacto, cargo_contacto,
        direccion_id, direccion, ciudad, comuna,
        ejecutivo, ejecutivo_fono, ejecutivo_email,
        neto, iva_porcentaje, iva, total, orden_id, orden_numero, fecha_creacion, fecha_actualizacion`,
  textos: {
    creada: "Orden de compra creada",
    noEncontrada: "Orden de compra no encontrada",
    actualizada: "Orden de compra actualizada",
    eliminada: "Orden de compra eliminada",
  },
});
