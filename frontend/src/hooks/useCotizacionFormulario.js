import { cotizacionVacia, cotizacionAFormulario, cotizacionDuplicada, formularioAPayload } from "../utils/cotizacionFormato";
import useDocumentoFormulario from "./useDocumentoFormulario";
import useOrigenOT from "./useOrigenOT";

// Formulario de una cotización (nueva, ver o editar): el hook común de los documentos comerciales con lo propio de la cotización.
// `navigate` y `alGuardar` los pone la pantalla: alGuardar(eraNueva) refresca el listado. Se devuelve con los nombres de la
// cotización (cotizacion, cargarCotizacion…) además de los comunes (documento, cargarDocumento…).
export default function useCotizacionFormulario({ navigate, alGuardar }) {
  const { origen, setOrigenOT, setOrdenOrigen } = useOrigenOT(navigate);
  const f = useDocumentoFormulario({
    ruta: "/api/cotizaciones",
    vacio: cotizacionVacia,
    aFormulario: cotizacionAFormulario,
    aPayload: formularioAPayload,
    duplicar: cotizacionDuplicada,
    // El listado de OT marca las órdenes con cotizaciones y está en caché: se invalida tras guardar.
    invalidarRutas: ["/api/ordenes"],
    textos: {
      guardada: "Cotización guardada exitosamente",
      actualizada: "Cotización actualizada exitosamente",
      errorGuardar: "Error al guardar la cotización",
      duplicada: (folio) => `Cotización duplicada.${folio ? ` Su folio será el N° ${folio} (se asigna al guardar).` : " Se le asignará un folio nuevo al guardar."} Modifique lo que necesite y guarde.`
    },
    origen,
    alGuardar
  });
  return {
    ...f,
    setOrigenOT, setOrdenOrigen,
    abrirConDatos: ({ desdeOT = false, ...resto }) => f.abrirConDatos({ ...resto, conOrigen: desdeOT }),
    cotizacion: f.documento, setCotizacion: f.setDocumento,
    nuevaCotizacion: f.nuevoDocumento, abrirNueva: f.abrirNuevo,
    cargarCotizacion: f.cargarDocumento, duplicarCotizacion: f.duplicarDocumento, guardarCotizacion: f.guardarDocumento
  };
}
