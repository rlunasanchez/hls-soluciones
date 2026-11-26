import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import "../styles/OrdenTrabajo.css";
import "../styles/ordenes-componentes.css";
import HeaderModulo from "../components/comunes/HeaderModulo";
import DocumentoLista from "../components/comunes/DocumentoLista";
import DocumentoFormulario from "../components/comunes/DocumentoFormulario";
import OrdenCompraFormEjecutivo from "../components/ordenCompra/OrdenCompraFormEjecutivo";
import { generarHtmlOrdenCompra, tituloDocumentoOrdenCompra } from "../utils/ordenCompraDoc";
import { ordenCompraVacia, ordenCompraAFormulario, formularioAPayload, itemOC, ivaDeTipoCompra } from "../utils/ordenCompraFormato";
import useOrdenesCompraListado from "../hooks/useOrdenesCompraListado";
import useDocumentoFormulario from "../hooks/useDocumentoFormulario";
import useDocumentoPagina from "../hooks/useDocumentoPagina";

const TEXTOS_LISTA = {
  nueva: "Nueva Orden de Compra",
  cargando: "Cargando órdenes de compra...",
  vacio: "No hay órdenes de compra que coincidan con la búsqueda",
  Icono: ShoppingCart
};
const mayusculaInicial = (t) => String(t || "").charAt(0).toUpperCase() + String(t || "").slice(1).toLowerCase();

// Orden de Compra: siempre a una empresa (el proveedor, un cliente de tipo EMPRESA); los datos de quien compra son los de HLS y solo
// cambia el ejecutivo. Mismo formulario, listado y PDF que la Cotización, con las piezas comunes de los documentos comerciales.
function OrdenCompra() {
  const navigate = useNavigate();
  const listado = useOrdenesCompraListado();
  const form = useDocumentoFormulario({
    ruta: "/api/ordenes-compra",
    vacio: ordenCompraVacia,
    aFormulario: ordenCompraAFormulario,
    aPayload: formularioAPayload,
    buscarClientes: "tipo=EMPRESA",   // el proveedor siempre es una empresa
    textos: {
      guardada: "Orden de compra guardada exitosamente",
      actualizada: "Orden de compra actualizada exitosamente",
      errorGuardar: "Error al guardar la orden de compra"
    },
    navigate,
    // Una orden nueva queda primera en el listado: se salta a la página 1 para verla.
    alGuardar: (eraNueva) => {
      if (eraNueva) listado.setPaginaActual(1);
      listado.fetchOrdenes();
    }
  });
  const { eliminar, generarPDF } = useDocumentoPagina({
    ruta: "/api/ordenes-compra",
    generarHtml: generarHtmlOrdenCompra,
    titulo: tituloDocumentoOrdenCompra,
    alEliminar: listado.fetchOrdenes,
    textos: {
      confirmarEliminar: "¿Seguro que desea eliminar esta orden de compra?",
      errorEliminar: "Error al eliminar la orden de compra",
      errorPDF: "Error al generar el PDF de la orden de compra"
    }
  });

  return (
    <div className="container" style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <HeaderModulo titulo="Orden de Compra" Icono={ShoppingCart} />

      {!form.mostrarFormulario ? (
        <div className="ot-list-wrap">
          <DocumentoLista
            filas={listado.ordenes} loading={listado.loading} textos={TEXTOS_LISTA} etiquetaTercero="Proveedor"
            filtros={[
              { valor: listado.filtroFolio, onChange: listado.setFiltroFolio, placeholder: "Folio" },
              { valor: listado.filtroCliente, onChange: listado.setFiltroCliente, placeholder: "Proveedor" },
              { valor: listado.filtroEstado, onChange: listado.setFiltroEstado, placeholder: "Estado" }
            ]}
            columnaExtra={{ titulo: "Estado", valor: (fila) => mayusculaInicial(fila.estado) }}
            onLimpiar={listado.limpiarFiltros} onNueva={form.abrirNuevo}
            paginaActual={listado.paginaActual} totalPaginas={listado.totalPaginas} onPageChange={listado.setPaginaActual}
            onVer={(fila) => form.cargarDocumento(fila, true)} onEditar={(fila) => form.cargarDocumento(fila, false)}
            onEliminar={eliminar} onPDF={(fila) => generarPDF(fila.id)}
          />
        </div>
      ) : (
        <DocumentoFormulario
          form={form} onPDF={() => generarPDF(form.editingId)} nombre="Orden de Compra" articulo="Nueva"
          clienteProps={{ soloEmpresa: true, etiqueta: "Proveedor" }}
          itemsProps={{ conUnidad: true, itemNuevo: itemOC, ivaPorcentaje: ivaDeTipoCompra(form.documento.tipoCompra) }}
        >
          <OrdenCompraFormEjecutivo orden={form.documento} setOrden={form.setDocumento} soloLectura={form.soloLectura} />
        </DocumentoFormulario>
      )}
    </div>
  );
}

export default OrdenCompra;
