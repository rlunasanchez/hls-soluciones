import { useState } from "react";
import useListadoPaginado from "./useListadoPaginado";

// Listado de Informes Técnicos: los filtros por folio, cliente y N° de OT y la paginación se resuelven en el servidor
// (GET /api/informes?pagina=&limite=&folio=&cliente=&orden=). Ver useListadoPaginado.
export default function useInformesListado() {
  const [filtroFolio, setFiltroFolio] = useState("");
  const [filtroCliente, setFiltroCliente] = useState("");
  const [filtroOrden, setFiltroOrden] = useState("");
  const { filas, recargar, ...resto } = useListadoPaginado({
    url: "/api/informes", clave: "informes_tecnicos", clavePagina: "pagInformes",
    filtros: { folio: filtroFolio, cliente: filtroCliente, orden: filtroOrden }
  });
  return {
    informes: filas, fetchInformes: recargar, ...resto,
    filtroFolio, setFiltroFolio, filtroCliente, setFiltroCliente, filtroOrden, setFiltroOrden,
    limpiarFiltros: () => { setFiltroFolio(""); setFiltroCliente(""); setFiltroOrden(""); }
  };
}
