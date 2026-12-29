import { useNavigate, useLocation } from "react-router-dom";
import { FileSpreadsheet } from "lucide-react";
import "../styles/OrdenTrabajo.css";
import "../styles/ordenes-componentes.css";
import HeaderModulo from "../components/comunes/HeaderModulo";
import ValorUF from "../components/inicio/ValorUF";
import CotizacionLista from "../components/cotizaciones/CotizacionLista";
import CotizacionFormulario from "../components/cotizaciones/CotizacionFormulario";
import { generarHtmlCotizacion, tituloDocumentoCotizacion } from "../utils/cotizacionDoc";
import useCotizacionesListado from "../hooks/useCotizacionesListado";
import useDocumentoPagina from "../hooks/useDocumentoPagina";
import useCotizacionFormulario from "../hooks/useCotizacionFormulario";
import useCotizacionDesdeNavegacion from "../hooks/useCotizacionDesdeNavegacion";

function Cotizaciones() {
  const navigate = useNavigate();
  const location = useLocation();

  const listado = useCotizacionesListado();
  const form = useCotizacionFormulario({
    navigate,
    // Una cotización nueva queda primera en el listado: se salta a la página 1 para verla.
    alGuardar: (eraNueva) => {
      if (eraNueva) listado.setPaginaActual(1);
      listado.fetchCotizaciones();
    }
  });
  useCotizacionDesdeNavegacion(location, form);

  const { eliminar, generarPDF } = useDocumentoPagina({
    ruta: "/api/cotizaciones",
    generarHtml: generarHtmlCotizacion,
    titulo: tituloDocumentoCotizacion,
    alEliminar: listado.fetchCotizaciones,
    invalidarRutas: ["/api/ordenes"],
    textos: {
      confirmarEliminar: "¿Seguro que desea eliminar esta cotización?",
      errorEliminar: "Error al eliminar la cotización",
      errorPDF: "Error al generar el PDF de la cotización"
    }
  });

  return (
    <div className="container" style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <HeaderModulo titulo="Cotizaciones" Icono={FileSpreadsheet} extra={<ValorUF />} />

      {!form.mostrarFormulario ? (
        <div className="ot-list-wrap">
          <CotizacionLista
            cotizaciones={listado.cotizaciones}
            loading={listado.loading}
            filtroFolio={listado.filtroFolio}
            onFiltroFolioChange={listado.setFiltroFolio}
            filtroCliente={listado.filtroCliente}
            onFiltroClienteChange={listado.setFiltroCliente}
            onLimpiar={listado.limpiarFiltros}
            onNueva={form.abrirNueva}
            paginaActual={listado.paginaActual}
            totalPaginas={listado.totalPaginas}
            onPageChange={listado.setPaginaActual}
            onVer={(cot) => form.cargarCotizacion(cot, true)}
            onEditar={(cot) => form.cargarCotizacion(cot, false)}
            onEliminar={eliminar}
            onDuplicar={form.duplicarCotizacion}
            onPDF={(cot) => generarPDF(cot.id)}
          />
        </div>
      ) : (
        <CotizacionFormulario form={form} onPDF={() => generarPDF(form.editingId)} />
      )}
    </div>
  );
}

export default Cotizaciones;
