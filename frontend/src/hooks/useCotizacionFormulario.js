import { cotizacionVacia, cotizacionAFormulario, formularioAPayload } from "../utils/cotizacionFormato";
import useDocumentoFormulario from "./useDocumentoFormulario";

// Formulario de una cotización (nueva, ver o editar): el hook común de los documentos comerciales con lo propio de la cotización.
// `navigate` y `alGuardar` los pone la pantalla: alGuardar(eraNueva) refresca el listado. Se devuelve con los nombres de la
// cotización (cotizacion, cargarCotizacion…) además de los comunes (documento, cargarDocumento…).
export default function useCotizacionFormulario({ navigate, alGuardar }) {
  const f = useDocumentoFormulario({
    ruta: "/api/cotizaciones",
    vacio: cotizacionVacia,
    aFormulario: cotizacionAFormulario,
    aPayload: formularioAPayload,
    // El listado de OT marca las órdenes con cotizaciones y está en caché: se invalida tras guardar.
    invalidarRutas: ["/api/ordenes"],
    textos: {
      guardada: "Cotización guardada exitosamente",
      actualizada: "Cotización actualizada exitosamente",
      errorGuardar: "Error al guardar la cotización"
    },
    navigate,
    alGuardar
  });
  return {
    ...f,
    cotizacion: f.documento, setCotizacion: f.setDocumento,
    nuevaCotizacion: f.nuevoDocumento, abrirNueva: f.abrirNuevo,
    cargarCotizacion: f.cargarDocumento, guardarCotizacion: f.guardarDocumento
  };
}
