import { useState, useMemo } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import PanelDia from "./PanelDia";
import FormularioNota from "./FormularioNota";
import useNotaDia from "../../hooks/useNotaDia";
import useCalendarioMes from "../../hooks/useCalendarioMes";
import { MESES, DIAS_SEMANA, COLORES, LEYENDA, hoyIso, diasDelMes, moverMes, estadoDelDia, fechaLarga } from "../../utils/calendario";
import "../../styles/calendario.css";

const mesDeHoy = () => { const h = new Date(); return { anio: h.getFullYear(), mes: h.getMonth() }; };
const mesDeDia = (iso) => ({ anio: Number(iso.slice(0, 4)), mes: Number(iso.slice(5, 7)) - 1 });

// Widget «Agenda» del inicio: un mes con un punto en cada día que tiene notas (violeta si queda algo pendiente, gris si todo está hecho)
// y, debajo, el formulario para agregar una nota; las notas ya agregadas del día elegido van en un recuadro aparte (bajo las tarjetas
// del inicio). Las notas salen de useCalendarioMes y el borrador de useNotaDia.
export default function CalendarioInicio() {
  const hoy = hoyIso();
  const [{ anio, mes }, setMesVisto] = useState(() => mesDeDia(hoy));
  const [seleccionado, setSeleccionado] = useState(hoy);
  const { porDia, error, guardarApunte, marcarHecho, eliminarApunte } = useCalendarioMes(anio, mes);
  const nota = useNotaDia({ iso: seleccionado, onGuardar: guardarApunte, onMarcar: marcarHecho, onEliminar: eliminarApunte });
  const dias = useMemo(() => diasDelMes(anio, mes), [anio, mes]);

  const elegirDia = (dia) => {
    setSeleccionado(dia.iso);
    if (!dia.delMes) setMesVisto({ anio: Number(dia.iso.slice(0, 4)), mes: Number(dia.iso.slice(5, 7)) - 1 });
  };
  const irAHoy = () => { setMesVisto(mesDeHoy()); setSeleccionado(hoy); };

  return (
    <>
    <section className="cal-widget" aria-label="Agenda">
      <header className="cal-cabecera">
        <h2><CalendarDays size={18} /> Agenda</h2>
        <button type="button" className="cal-hoy" onClick={irAHoy}>Hoy</button>
      </header>

      <div className="cal-nav">
        <button type="button" onClick={() => setMesVisto((v) => moverMes(v.anio, v.mes, -1))} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
        <strong>{MESES[mes]} {anio}</strong>
        <button type="button" onClick={() => setMesVisto((v) => moverMes(v.anio, v.mes, 1))} aria-label="Mes siguiente"><ChevronRight size={18} /></button>
      </div>

      <div className="cal-grid">
        {DIAS_SEMANA.map((letra, i) => <div key={i} className="cal-sem">{letra}</div>)}
        {dias.map((dia) => {
          const estado = estadoDelDia(porDia[dia.iso]);
          const clase = ["cal-dia", dia.delMes ? "" : "cal-dia--fuera", dia.iso === hoy ? "cal-dia--hoy" : "", dia.iso === seleccionado ? "cal-dia--sel" : ""].join(" ");
          return (
            <button key={dia.iso} type="button" className={clase} onClick={() => elegirDia(dia)} aria-label={fechaLarga(dia.iso)} aria-pressed={dia.iso === seleccionado}>
              <span>{dia.dia}</span>
              <span className="cal-puntos">{estado && <i style={{ background: COLORES[estado] }} />}</span>
            </button>
          );
        })}
      </div>

      <ul className="cal-leyenda">
        {LEYENDA.map(([estado, nombre]) => <li key={estado}><i style={{ background: COLORES[estado] }} />{nombre}</li>)}
      </ul>
      {error && <p className="cal-error">No se pudo cargar la agenda. Si acabas de actualizar el programa, reinicia el servidor (node server.js).</p>}
      <FormularioNota iso={seleccionado} nota={nota} />
    </section>

    <section className="cal-notas" aria-label="Notas del día">
      <PanelDia key={seleccionado} iso={seleccionado} notas={porDia[seleccionado]} nota={nota} />
    </section>
    </>
  );
}
