import { useEffect } from "react";
import { clienteDeOrden } from "../utils/clientesApi";
import { formularioDesdeOrden } from "../utils/ordenCompraFormato";

// Abre el formulario de Orden de Compra con lo que llega por navigate('/orden-compra', { state }):
// - { orden }: orden de compra nueva desde el menú de una OT; queda asociada a ella (orden_id) y lleva el cliente de la OT como proveedor (con su contacto y dirección) y sus insumos; al cerrar vuelve a la OT.
// - { ordenCompraId, ordenCompraSoloLectura, volverOrdenId, volverOrdenSoloLectura }: una orden de compra puntual desde una OT.
// `form` es lo que devuelve useDocumentoFormulario; `origen` lo de useOrigenOT.
export default function useOrdenCompraDesdeNavegacion(location, form, { setOrigenOT, setOrdenOrigen, setVolverAInicio }) {
  useEffect(() => {
    const { orden, ordenCompraId, ordenCompraSoloLectura, volverOrdenId, volverOrdenSoloLectura, volverAInicio } = location.state || {};
    if (!orden && !ordenCompraId) return;
    window.history.replaceState({}, document.title);

    (async () => {
      if (ordenCompraId) {
        await form.cargarDocumento({ id: ordenCompraId }, !!ordenCompraSoloLectura);
        // cargarDocumento deja el origen apagado; acá sí venimos de la OT, para que Cancelar vuelva a ella.
        setOrigenOT(true);
        if (volverOrdenId) setOrdenOrigen({ id: volverOrdenId, soloLectura: !!volverOrdenSoloLectura });
        if (volverAInicio) setVolverAInicio(volverAInicio);   // desde el calendario del inicio: Cerrar vuelve a él
        return;
      }
      await form.cargarPerfil();
      // El cliente de la OT (si es una empresa del mantenedor) queda elegido como proveedor, igual que en la cotización.
      const { cliente: encontrado } = await clienteDeOrden(orden);
      const cliente = orden.cliente_tipo === "PERSONA" ? null : encontrado;
      form.abrirConDatos({ datos: formularioDesdeOrden(form.nuevoDocumento(), orden, cliente), cliente, conOrigen: true });
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
