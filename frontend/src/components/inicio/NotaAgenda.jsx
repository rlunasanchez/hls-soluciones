import { useState } from "react";
import { Pencil, ChevronDown, ChevronUp, Users } from "lucide-react";
import BotonQuitar from "../comunes/BotonQuitar";

// Una nota de la agenda: casilla «hecha», hora, título (con un ícono si está compartida con todos) y detalle plegado («Ver más»); lápiz para editar y papelera con confirmación.
export default function NotaAgenda({ nota, onMarcar, onEditar, onEliminar }) {
  const [abierta, setAbierta] = useState(false);
  const hecha = !!nota.hecho;
  return (
    <li className={`cal-nota${hecha ? " cal-nota--hecha" : ""}`}>
      <div className="cal-nota-fila">
        <input type="checkbox" className="cal-check" checked={hecha} onChange={() => onMarcar(nota.id, !hecha)} aria-label={hecha ? "Marcar como pendiente" : "Marcar como hecha"} />
        <div className="cal-nota-cuerpo">
          {nota.hora && <span className="cal-hora">{nota.hora}</span>}
          <span className="cal-nota-titulo">{nota.titulo}</span>
          {!!nota.compartida && <Users size={12} className="cal-compartida" aria-label="Compartida con todos" title="Compartida con todos" />}
        </div>
        <button type="button" className="btn-mini btn-mini--warning" onClick={() => onEditar(nota)} title="Editar la nota" aria-label="Editar la nota">
          <Pencil size={12} />
        </button>
        <BotonQuitar titulo="¿Eliminar esta nota?" confirmar="Eliminar" onConfirmar={() => onEliminar(nota.id)} />
      </div>
      {nota.texto && (
        <>
          <button type="button" className="cal-mas" onClick={() => setAbierta((v) => !v)} aria-expanded={abierta}>
            {abierta ? <ChevronUp size={12} /> : <ChevronDown size={12} />} {abierta ? "Ocultar detalle" : "Ver más"}
          </button>
          {abierta && <div className="cal-detalle">{nota.texto}</div>}
        </>
      )}
    </li>
  );
}
