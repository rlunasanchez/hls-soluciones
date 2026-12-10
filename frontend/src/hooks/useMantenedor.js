import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import useAvisos from "./useAvisos";

// Lo común a los mantenedores (Contactos, Direcciones, Equipos): abrir el formulario para ver, editar o crear, guardar y eliminar.
//  - ruta: la de la API ("/api/contactos"); pantalla: la de la interfaz ("/contactos"); recargar: vuelve a pedir el listado.
//  - textos.confirmarEliminar: la pregunta antes de borrar. textos.vinculado(cantidad, lista): si el servidor responde 409 (el registro
//    está vinculado a clientes) se muestra ese texto y, si se confirma, se borra de todos modos (?forzar=1). Sin él, el 409 es un error.
// guardar devuelve "ok", "rechazado" (el servidor no aceptó los datos: el formulario vuelve a su estado anterior) o "error".
export default function useMantenedor({ ruta, pantalla, recargar, textos }) {
  const avisos = useAvisos();
  const navigate = useNavigate();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState(null);
  const [soloLectura, setSoloLectura] = useState(false);

  const abrir = (registro, lectura) => { setEditando(registro); setSoloLectura(lectura); setMostrarFormulario(true); };
  const nuevo = () => abrir(null, false);
  const editar = (registro) => abrir(registro, false);
  const ver = (registro) => abrir(registro, true);
  const cerrar = () => {
    setMostrarFormulario(false);
    setEditando(null);
    setSoloLectura(false);
    navigate(pantalla, { replace: true });
  };

  const eliminar = async (id) => {
    if (!(await avisos.confirmar(textos.confirmarEliminar, { aceptar: "Eliminar", peligro: true }))) return;
    try {
      try {
        await api.delete(`${ruta}/${id}`);
      } catch (err) {
        if (err.response?.status !== 409 || !textos.vinculado) throw err;
        const clientes = err.response.data.clientes;
        const lista = clientes.map((c) => `• ${c.codigo} ${c.razon_social}`).join("\n");
        if (!(await avisos.confirmar(textos.vinculado(clientes.length, lista), { aceptar: "Eliminar", peligro: true }))) return;
        await api.delete(`${ruta}/${id}?forzar=1`);
      }
      recargar();
    } catch (err) {
      avisos.error("Error al eliminar");
    }
  };

  const guardar = async (payload, id, mantener = false) => {
    try {
      if (id) await api.put(`${ruta}/${id}`, payload);
      else await api.post(ruta, payload);
      if (mantener && id) {
        // «Guardar»: guarda y se queda en el formulario para seguir editando
        setEditando((await api.get(`${ruta}/${id}`)).data);
        recargar();
      } else {
        cerrar();
        recargar();
      }
      return "ok";
    } catch (err) {
      avisos.error(err.response?.data?.msg || "Error al guardar");
      return err.response?.status === 400 ? "rechazado" : "error";
    }
  };

  return { mostrarFormulario, editando, soloLectura, nuevo, editar, ver, cerrar, eliminar, guardar };
}
