import { useState, useEffect, useRef } from "react";
import api from "../services/api";

// Contactos y direcciones vinculados a la ficha de un cliente (tablas «Contactos» y «Direcciones» de ClienteFormulario).
// - Los carga al abrir un cliente existente. `vinculosListos` queda en false si falló la carga: así un fallo no vacía
//   los vínculos ya guardados al guardar el cliente.
// - Registrando desde la OT a una persona, siembra su dirección: la persona usa una dirección del mantenedor de
//   Direcciones, así que la escrita en la OT se registra (o se reutiliza si ya existe) y queda vinculada. Una sola
//   vez: si el usuario la quita, no se vuelve a poner.
export default function useVinculosFicha({ clienteEditando, esPersona, modoRegistro }) {
  const [contactos, setContactos] = useState([]);
  const [direcciones, setDirecciones] = useState([]);
  const [vinculosListos, setVinculosListos] = useState(false);
  const direccionSembrada = useRef(false);

  useEffect(() => {
    setContactos([]);
    setDirecciones([]);
    if (!clienteEditando?.id) { setVinculosListos(true); return; }
    setVinculosListos(false);
    const controller = new AbortController();
    Promise.all([
      api.get(`/api/clientes/${clienteEditando.id}/contactos`, { signal: controller.signal }),
      api.get(`/api/clientes/${clienteEditando.id}/direcciones`, { signal: controller.signal }),
    ]).then(([c, d]) => {
      setContactos(c.data);
      setDirecciones(d.data);
      setVinculosListos(true);
    }).catch((err) => {
      if (err.name !== "CanceledError") console.error("Error al cargar vínculos:", err);
    });
    return () => controller.abort();
    // Depende del objeto (no solo del id): tras "Guardar Cambios" el padre entrega el cliente
    // refrescado y hay que volver a leer los vínculos (el check "En la OT" ya se desmarcó en el servidor).
  }, [clienteEditando]);

  useEffect(() => {
    const texto = String(clienteEditando?.direccion || "").trim();
    if (!modoRegistro || !esPersona || clienteEditando?.id || direccionSembrada.current || texto.length < 5) return;
    direccionSembrada.current = true;
    (async () => {
      try {
        const res = await api.post("/api/direcciones", {
          direccion: texto, ciudad: clienteEditando.ciudad || "", comuna: clienteEditando.comuna || "", reutilizar: true
        });
        const registro = (await api.get(`/api/direcciones/${res.data.id}`)).data;
        setDirecciones((prev) => (prev.length ? prev : [registro]));
      } catch (err) {
        console.error("No se pudo vincular la dirección de la OT:", err);
        direccionSembrada.current = false;
      }
    })();
  }, [esPersona, modoRegistro, clienteEditando]);

  const limpiarVinculos = () => { setContactos([]); setDirecciones([]); };

  return { contactos, setContactos, direcciones, setDirecciones, vinculosListos, limpiarVinculos };
}
