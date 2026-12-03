import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import BotonQuitar from "../comunes/BotonQuitar";
import useGuardar from "../../hooks/useGuardar";
import { upperInput } from "../../utils/helpers";
import { fechaLarga, COLORES, grupoDe, etiquetaEvento } from "../../utils/calendario";

const MAX_APUNTE = 1000;

// Panel del día elegido en el calendario del inicio: las fechas del sistema que caen ese día (un clic abre el documento) y los apuntes
// del usuario, con agregar, editar y eliminar. Se vuelve a crear al cambiar de día (key), así el borrador no pasa de un día a otro.
export default function PanelDia({ iso, datos, onAbrir, onGuardar, onEliminar }) {
  const [texto, setTexto] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");
  const [guardando, guardar] = useGuardar();
  const eventos = datos?.eventos || [];
  const apuntes = datos?.apuntes || [];

  const cancelar = () => { setTexto(""); setEditandoId(null); setError(""); };
  const empezarEdicion = (apunte) => { setEditandoId(apunte.id); setTexto(apunte.texto); setError(""); };

  const enviar = (e) => {
    e.preventDefault();
    if (!texto.trim()) return;
    guardar(async () => {
      try {
        await onGuardar({ id: editandoId, fecha: iso, texto: texto.trim() });
        cancelar();
      } catch (err) {
        setError(err.response?.data?.msg || "No se pudo guardar el apunte");
      }
    });
  };

  const eliminar = async (id) => {
    try { await onEliminar(id); if (id === editandoId) cancelar(); } catch { setError("No se pudo eliminar el apunte"); }
  };

  return (
    <div className="cal-panel">
      <div className="cal-panel-fecha">{fechaLarga(iso)}</div>

      {eventos.length > 0 && (
        <ul className="cal-lista">
          {eventos.map((evento) => (
            <li key={`${evento.tipo}-${evento.id}`}>
              <button type="button" className="cal-evento" onClick={() => onAbrir(evento)} title="Abrir en modo Ver">
                <span className="cal-punto" style={{ background: COLORES[grupoDe(evento)] }} />
                {etiquetaEvento(evento)}
              </button>
            </li>
          ))}
        </ul>
      )}

      {apuntes.length > 0 && (
        <ul className="cal-lista">
          {apuntes.map((apunte) => (
            <li key={apunte.id} className="cal-apunte">
              <span className="cal-punto" style={{ background: COLORES.apunte }} />
              <span className="cal-apunte-texto">{apunte.texto}</span>
              <button type="button" className="btn-mini btn-mini--warning" onClick={() => empezarEdicion(apunte)} title="Editar el apunte" aria-label="Editar el apunte">
                <Pencil size={12} />
              </button>
              <BotonQuitar titulo="¿Eliminar este apunte?" confirmar="Eliminar" onConfirmar={() => eliminar(apunte.id)} />
            </li>
          ))}
        </ul>
      )}

      {eventos.length === 0 && apuntes.length === 0 && <p className="cal-vacio">Sin fechas ni apuntes este día.</p>}

      <form className="cal-form" onSubmit={enviar}>
        <textarea
          className="cal-textarea"
          rows={2}
          maxLength={MAX_APUNTE}
          placeholder={editandoId ? "Editar apunte" : "Escribir un apunte para este día"}
          aria-label="Apunte"
          value={texto}
          onChange={(e) => setTexto(upperInput(e))}
        />
        {error && <div className="cal-error">{error}</div>}
        <div className="cal-form-botones">
          <button type="submit" className="btn-mini btn-mini--success" disabled={guardando || !texto.trim()}>
            {editandoId ? <Pencil size={12} /> : <Plus size={12} />} {editandoId ? "Guardar cambios" : "Agregar apunte"}
          </button>
          {editandoId && <button type="button" className="btn-mini btn-mini--neutro" onClick={cancelar}>Cancelar</button>}
        </div>
      </form>
    </div>
  );
}
