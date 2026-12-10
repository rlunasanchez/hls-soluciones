import { useState } from "react";
import NotaAgenda from "./NotaAgenda";
import Pagination from "../Pagination";
import { fechaLarga, NOTAS_POR_PAGINA } from "../../utils/calendario";

// Notas ya agregadas del día elegido (por hora, con casilla «hecha», «Ver más», editar y eliminar), de a NOTAS_POR_PAGINA: si hay más,
// el recuadro no crece y aparece la paginación. El formulario para agregar una nueva está en FormularioNota, bajo el calendario;
// el estado de ambos viene de useNotaDia. Se vuelve a crear al cambiar de día (key), así vuelve a la página 1.
export default function PanelDia({ iso, notas = [], nota }) {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.ceil(notas.length / NOTAS_POR_PAGINA);
  const actual = Math.min(pagina, Math.max(totalPaginas, 1));   // si se borra la última de una página, se queda en la anterior
  const visibles = notas.slice((actual - 1) * NOTAS_POR_PAGINA, actual * NOTAS_POR_PAGINA);

  return (
    <div className="cal-panel">
      <div className="cal-panel-cabecera">
        <div className="cal-panel-fecha">{fechaLarga(iso)}</div>
        <Pagination enLinea currentPage={actual} totalPages={totalPaginas} onPageChange={setPagina} />
      </div>
      {visibles.length > 0
        ? <ul className="cal-lista">{visibles.map((n) => <NotaAgenda key={n.id} nota={n} onMarcar={nota.marcar} onEditar={nota.empezarEdicion} onEliminar={nota.eliminar} />)}</ul>
        : <p className="cal-vacio">Sin notas este día.</p>}
    </div>
  );
}
