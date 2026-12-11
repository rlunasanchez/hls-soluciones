import { useState, useEffect } from "react";
import useGuardar from "./useGuardar";

export const MAX_TITULO = 100;
export const MAX_DETALLE = 1000;
const VACIO = { titulo: "", texto: "", hora: "", compartida: false };

// Estado de la agenda del día elegido: el borrador del formulario (agregar o editar una nota) y las acciones sobre las notas
// (guardar, marcar hecha, eliminar). Lo comparten el formulario (bajo el calendario) y la lista de notas (recuadro de al lado).
// Al cambiar de día se descarta el borrador, así no pasa de un día a otro.
export default function useNotaDia({ iso, onGuardar, onMarcar, onEliminar }) {
  const [form, setForm] = useState(VACIO);
  const [editandoId, setEditandoId] = useState(null);
  const [editandoPropia, setEditandoPropia] = useState(true);   // false al editar una nota compartida de otro: no puede cambiar «compartir»
  const [error, setError] = useState("");
  const [guardando, guardar] = useGuardar();

  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const cancelar = () => { setForm(VACIO); setEditandoId(null); setEditandoPropia(true); setError(""); };
  const empezarEdicion = (nota) => { setEditandoId(nota.id); setForm({ titulo: nota.titulo, texto: nota.texto || "", hora: nota.hora || "", compartida: !!nota.compartida }); setEditandoPropia(!!nota.propia); setError(""); };

  useEffect(() => { cancelar(); }, [iso]);

  const enviar = (e) => {
    e.preventDefault();
    if (!form.titulo.trim()) return;
    guardar(async () => {
      try {
        await onGuardar({ id: editandoId, fecha: iso, titulo: form.titulo.trim(), texto: form.texto.trim(), hora: form.hora || null, compartida: form.compartida });
        cancelar();
      } catch (err) {
        setError(err.response?.data?.msg || "No se pudo guardar la nota");
      }
    });
  };

  const accion = (funcion) => async (...args) => {
    try { await funcion(...args); setError(""); } catch { setError("No se pudo completar la acción"); }
  };
  const marcar = accion(onMarcar);
  const eliminar = accion(async (id) => { await onEliminar(id); if (id === editandoId) cancelar(); });

  return { form, cambiar, editandoId, editandoPropia, error, guardando, enviar, cancelar, empezarEdicion, marcar, eliminar };
}
