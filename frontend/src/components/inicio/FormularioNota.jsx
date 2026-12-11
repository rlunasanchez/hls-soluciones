import { Pencil, Plus } from "lucide-react";
import { upperInput } from "../../utils/helpers";
import { fechaLarga } from "../../utils/calendario";
import { MAX_TITULO, MAX_DETALLE } from "../../hooks/useNotaDia";

// Formulario para agregar o editar una nota del día elegido (va debajo del calendario). El estado viene de useNotaDia.
export default function FormularioNota({ iso, nota }) {
  const { form, cambiar, editandoId, editandoPropia, error, guardando, enviar, cancelar } = nota;
  return (
    <div className="cal-panel">
      <div className="cal-panel-fecha">{fechaLarga(iso)}</div>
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
        <label className="cal-compartir" title="Todos los usuarios ven y pueden modificar esta nota">
          <input type="checkbox" className="cal-check" checked={form.compartida} disabled={!editandoPropia} onChange={(e) => cambiar("compartida", e.target.checked)} />
          Compartir con todos
        </label>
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
