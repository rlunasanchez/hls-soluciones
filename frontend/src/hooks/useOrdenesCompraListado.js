import { useState } from "react";
import useListadoPaginado from "./useListadoPaginado";

// Listado de Órdenes de Compra: los filtros por folio, proveedor y estado y la paginación se resuelven en el servidor
// (GET /api/ordenes-compra?pagina=&limite=&folio=&cliente=&estado=). Ver useListadoPaginado.
export default function useOrdenesCompraListado() {
  const [filtroFolio, setFiltroFolio] = useState("");
  const [filtroCliente, setFiltroCliente] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const { filas, recargar, ...resto } = useListadoPaginado({
    url: "/api/ordenes-compra", clave: "ordenes_compra", clavePagina: "pagOrdenesCompra",
    filtros: { folio: filtroFolio, cliente: filtroCliente, estado: filtroEstado }
  });
  return {
    ordenes: filas, fetchOrdenes: recargar, ...resto,
    filtroFolio, setFiltroFolio, filtroCliente, setFiltroCliente, filtroEstado, setFiltroEstado,
    limpiarFiltros: () => { setFiltroFolio(""); setFiltroCliente(""); setFiltroEstado(""); }
  };
}
