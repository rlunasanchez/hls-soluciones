import { FileSpreadsheet } from "lucide-react";
import DocumentoLista from "../comunes/DocumentoLista";

const TEXTOS = {
  nueva: "Nueva Cotización",
  cargando: "Cargando cotizaciones...",
  vacio: "No hay cotizaciones que coincidan con la búsqueda",
  Icono: FileSpreadsheet
};

// Listado de cotizaciones: el listado común de los documentos comerciales, con el punto «Con OT».
function CotizacionLista({ cotizaciones, filtroFolio, onFiltroFolioChange, filtroCliente, onFiltroClienteChange, ...resto }) {
  return (
    <DocumentoLista
      {...resto}
      filas={cotizaciones}
      textos={TEXTOS}
      etiquetaTercero="Cliente"
      marcaOT
      filtros={[
        { valor: filtroFolio, onChange: onFiltroFolioChange, placeholder: "Folio" },
        { valor: filtroCliente, onChange: onFiltroClienteChange, placeholder: "Cliente" }
      ]}
    />
  );
}

export default CotizacionLista;
