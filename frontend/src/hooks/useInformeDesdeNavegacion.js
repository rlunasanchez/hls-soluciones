import { useEffect } from "react";
import { clienteDeOrden } from "../utils/clientesApi";
import { formularioDesdeOrden } from "../utils/informeFormato";

// Abre el formulario de Informes Técnicos con lo que llega por navigate('/informes', { state }):
// - { orden }: informe nuevo desde el menú de una OT; queda asociado a ella (orden_id) y lleva el cliente (empresa o persona) con su contacto
//   y dirección y los datos del equipo; al cerrar vuelve a la OT. Un informe solo se crea así: no hay «nuevo informe» suelto.
// - { informeId, informeSoloLectura, volverOrdenId, volverOrdenSoloLectura }: un informe puntual desde el chip «Informes Asociados» de una OT.
// `form` es lo que devuelve useDocumentoFormulario; los setters de origen salen de useOrigenOT.
export default function useInformeDesdeNavegacion(location, form, { setOrigenOT, setOrdenOrigen }) {
  useEffect(() => {
    const { orden, informeId, informeSoloLectura, volverOrdenId, volverOrdenSoloLectura } = location.state || {};
    if (!orden && !informeId) return;
    window.history.replaceState({}, document.title);

    (async () => {
      if (informeId) {
        await form.cargarDocumento({ id: informeId }, !!informeSoloLectura);
        // cargarDocumento deja el origen apagado; acá sí venimos de la OT, para que Cancelar vuelva a ella.
        setOrigenOT(true);
        if (volverOrdenId) setOrdenOrigen({ id: volverOrdenId, soloLectura: !!volverOrdenSoloLectura });
        return;
      }
      await form.cargarPerfil();
      const { cliente } = await clienteDeOrden(orden);
      form.abrirConDatos({ datos: formularioDesdeOrden(form.nuevoDocumento(), orden, cliente), cliente, conOrigen: true });
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
