import { useEffect } from "react";
import { formularioDesdeOrden } from "../utils/ordenCompraFormato";

// Abre el formulario de Orden de Compra con lo que llega por navigate('/orden-compra', { state }):
// - { orden }: orden de compra nueva desde el menú de una OT; queda asociada a ella (orden_id) y lleva sus insumos (el proveedor no viaja); al cerrar vuelve a la OT.
// - { ordenCompraId, ordenCompraSoloLectura, volverOrdenId, volverOrdenSoloLectura }: una orden de compra puntual desde una OT.
// `form` es lo que devuelve useDocumentoFormulario; `origen` lo de useOrigenOT.
export default function useOrdenCompraDesdeNavegacion(location, form, { setOrigenOT, setOrdenOrigen }) {
  useEffect(() => {
    const { orden, ordenCompraId, ordenCompraSoloLectura, volverOrdenId, volverOrdenSoloLectura } = location.state || {};
    if (!orden && !ordenCompraId) return;
    window.history.replaceState({}, document.title);

    (async () => {
      if (ordenCompraId) {
        await form.cargarDocumento({ id: ordenCompraId }, !!ordenCompraSoloLectura);
        // cargarDocumento deja el origen apagado; acá sí venimos de la OT, para que Cancelar vuelva a ella.
        setOrigenOT(true);
        if (volverOrdenId) setOrdenOrigen({ id: volverOrdenId, soloLectura: !!volverOrdenSoloLectura });
        return;
      }
      await form.cargarPerfil();
      // El proveedor no viaja desde la OT (el cliente de la OT no es el proveedor): se elige con el buscador de proveedor.
      form.abrirConDatos({ datos: formularioDesdeOrden(form.nuevoDocumento(), orden), cliente: null, conOrigen: true });
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
