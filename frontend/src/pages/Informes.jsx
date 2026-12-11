import { useNavigate, useLocation } from "react-router-dom";
import { FileText } from "lucide-react";
import "../styles/OrdenTrabajo.css";
import "../styles/ordenes-componentes.css";
import HeaderModulo from "../components/comunes/HeaderModulo";
import DocumentoLista from "../components/comunes/DocumentoLista";
import DocumentoFormulario from "../components/comunes/DocumentoFormulario";
import InformeFormEquipo from "../components/informes/InformeFormEquipo";
import InformeFormTexto from "../components/informes/InformeFormTexto";
import { generarHtmlInforme, tituloDocumentoInforme } from "../utils/informeDoc";
import { informeVacio, informeAFormulario, informeAPayload } from "../utils/informeFormato";
import useInformesListado from "../hooks/useInformesListado";
import useDocumentoFormulario from "../hooks/useDocumentoFormulario";
import useDocumentoPagina from "../hooks/useDocumentoPagina";
import useOrigenOT from "../hooks/useOrigenOT";
import useInformeDesdeNavegacion from "../hooks/useInformeDesdeNavegacion";

const TEXTOS_LISTA = {
  cargando: "Cargando informes técnicos...",
  vacio: "No hay informes técnicos. Se crean desde una Orden de Trabajo: menú Acciones → Informe.",
  Icono: FileText
};

// Informes Técnicos: carta que HLS entrega al cliente (cambio de equipo o reclamo), creada SIEMPRE desde una OT con los datos de su cliente y
// de su equipo. Mismo listado, formulario y PDF que Cotización y Orden de Compra, con las piezas comunes de los documentos.
function Informes() {
  const navigate = useNavigate();
  const location = useLocation();
  const listado = useInformesListado();
  const { origen, setOrigenOT, setOrdenOrigen } = useOrigenOT(navigate);
  const form = useDocumentoFormulario({
    ruta: "/api/informes",
    vacio: informeVacio,
    aFormulario: informeAFormulario,
    aPayload: informeAPayload,
    // El listado de OT marca las órdenes con informes y está en caché: se invalida tras guardar.
    invalidarRutas: ["/api/ordenes"],
    textos: {
      guardada: "Informe técnico guardado exitosamente",
      actualizada: "Informe técnico actualizado exitosamente",
      errorGuardar: "Error al guardar el informe técnico"
    },
    origen,
    alGuardar: (eraNuevo) => {
      if (eraNuevo) listado.setPaginaActual(1);
      listado.fetchInformes();
    }
  });
  useInformeDesdeNavegacion(location, form, { setOrigenOT, setOrdenOrigen });
  const { eliminar, generarPDF } = useDocumentoPagina({
    ruta: "/api/informes",
    generarHtml: generarHtmlInforme,
    titulo: tituloDocumentoInforme,
    alEliminar: listado.fetchInformes,
    invalidarRutas: ["/api/ordenes"],
    textos: {
      confirmarEliminar: "¿Seguro que desea eliminar este informe técnico?",
      errorEliminar: "Error al eliminar el informe técnico",
      errorPDF: "Error al generar el PDF del informe técnico"
    }
  });

  return (
    <div className="container" style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <HeaderModulo titulo="Informes Técnicos" Icono={FileText} />

      {!form.mostrarFormulario ? (
        <div className="ot-list-wrap">
          <DocumentoLista
            filas={listado.informes} loading={listado.loading} textos={TEXTOS_LISTA} etiquetaTercero="Cliente" marcaOT sinTotal
            filtros={[
              { valor: listado.filtroFolio, onChange: listado.setFiltroFolio, placeholder: "Folio" },
              { valor: listado.filtroCliente, onChange: listado.setFiltroCliente, placeholder: "Cliente" },
              { valor: listado.filtroOrden, onChange: listado.setFiltroOrden, placeholder: "N° de OT" }
            ]}
            columnaExtra={{ titulo: "Equipo", valor: (fila) => [fila.equipo, fila.marca, fila.modelo].filter(Boolean).join(" ") }}
            onLimpiar={listado.limpiarFiltros}
            paginaActual={listado.paginaActual} totalPaginas={listado.totalPaginas} onPageChange={listado.setPaginaActual}
            onVer={(fila) => form.cargarDocumento(fila, true)} onEditar={(fila) => form.cargarDocumento(fila, false)}
            onEliminar={eliminar} onPDF={(fila) => generarPDF(fila.id)}
          />
        </div>
      ) : (
        <DocumentoFormulario
          form={form} onPDF={() => generarPDF(form.editingId)} nombre="Informe Técnico" articulo="Nuevo"
          autor={{ etiqueta: "Ejecutivo", nombre: form.documento.ejecutivo }}
          badge={form.documento.ordenId ? `· Asociado a OT N° ${String(form.documento.ordenNumero || "").split("-").pop() || "?"}` : ""}
          derecha={(
            <>
              <InformeFormEquipo informe={form.documento} setInforme={form.setDocumento} soloLectura={form.soloLectura} />
              <InformeFormTexto informe={form.documento} setInforme={form.setDocumento} soloLectura={form.soloLectura} />
            </>
          )}
        />
      )}
    </div>
  );
}

export default Informes;
