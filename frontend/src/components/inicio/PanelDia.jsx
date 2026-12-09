import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import NotaAgenda from "./NotaAgenda";
import useGuardar from "../../hooks/useGuardar";
import { upperInput } from "../../utils/helpers";
import { fechaLarga } from "../../utils/calendario";

const MAX_TITULO = 100;
const MAX_DETALLE = 1000;
const VACIO = { titulo: "", texto: "", hora: "" };

// Agenda del día elegido: las notas del usuario (por hora, con casilla «hecha», «Ver más», editar y eliminar) y el formulario para
// agregar o editar una. Se vuelve a crear al cambiar de día (key), así el borrador no pasa de un día a otro.
export default function PanelDia({ iso, notas = [], onGuardar, onMarcar, onEliminar }) {
  const [form, setForm] = useState(VACIO);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");
  const [guardando, guardar] = useGuardar();

  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const cancelar = () => { setForm(VACIO); setEditandoId(null); setError(""); };
  const empezarEdicion = (nota) => { setEditandoId(nota.id); setForm({ titulo: nota.titulo, texto: nota.texto || "", hora: nota.hora || "" }); setError(""); };

  const enviar = (e) => {
    e.preventDefault();
    if (!form.titulo.trim()) return;
    guardar(async () => {
      try {
        await onGuardar({ id: editandoId, fecha: iso, titulo: form.titulo.trim(), texto: form.texto.trim(), hora: form.hora || null });
        cancelar();
      } catch (err) {
        setError(err.response?.data?.msg || "No se pudo guardar la nota");
      }
    });
  };

  const accion = (funcion) => async (...args) => {
    try { await funcion(...args); setError(""); } catch { setError("No se pudo completar la acción"); }
  };
  const eliminar = accion(async (id) => { await onEliminar(id); if (id === editandoId) cancelar(); });

  return (
    <div className="cal-panel">
      <div className="cal-panel-fecha">{fechaLarga(iso)}</div>

      {notas.length > 0
        ? <ul className="cal-lista">{notas.map((nota) => <NotaAgenda key={nota.id} nota={nota} onMarcar={accion(onMarcar)} onEditar={empezarEdicion} onEliminar={eliminar} />)}</ul>
        : <p className="cal-vacio">Sin notas este día.</p>}

      <form className="cal-form" onSubmit={enviar}>
        <div className="cal-fila-form">
          <input type="time" className="cal-input cal-input-hora" value={form.hora} onChange={(e) => cambiar("hora", e.target.value)} aria-label="Hora (opcional)" title="Hora (opcional)" />
          <input
            type="text"
            className="cal-input"
            maxLength={MAX_TITULO}
            placeholder={editandoId ? "Editar título" : "Título de la nota"}
            aria-label="Título"
            value={form.titulo}
            onChange={(e) => cambiar("titulo", upperInput(e))}
          />
        </div>
        <textarea
          className="cal-textarea"
          rows={2}
          maxLength={MAX_DETALLE}
          placeholder="Detalle"
          aria-label="Detalle"
          value={form.texto}
          onChange={(e) => cambiar("texto", upperInput(e))}
        />
        {error && <div className="cal-error">{error}</div>}
        <div className="cal-form-botones">
          <button type="submit" className="btn-mini btn-mini--success" disabled={guardando || !form.titulo.trim()}>
            {editandoId ? <Pencil size={12} /> : <Plus size={12} />} {editandoId ? "Guardar cambios" : "Agregar nota"}
          </button>
          {editandoId && <button type="button" className="btn-mini btn-mini--neutro" onClick={cancelar}>Cancelar</button>}
        </div>
      </form>
    </div>
  );
}
