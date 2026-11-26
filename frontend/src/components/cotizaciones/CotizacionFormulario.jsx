import DocumentoFormulario from "../comunes/DocumentoFormulario";
import CotizacionFormEjecutivo from "./CotizacionFormEjecutivo";

// Formulario de la cotización: el formulario común de los documentos comerciales con «Ejecutivo y Condiciones» propio.
// `form` es lo que devuelve useCotizacionFormulario.
function CotizacionFormulario({ form, onPDF }) {
  const { cotizacion, setCotizacion, soloLectura } = form;
  const badge = cotizacion.ordenId
    ? `· asociada a OT N° ${String(cotizacion.ordenNumero || "").split("-").pop() || "?"}`
    : "";

  return (
    <DocumentoFormulario form={form} onPDF={onPDF} nombre="Cotización" articulo="Nueva" badge={badge}>
      <CotizacionFormEjecutivo cotizacion={cotizacion} setCotizacion={setCotizacion} soloLectura={soloLectura} />
    </DocumentoFormulario>
  );
}

export default CotizacionFormulario;
