import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import PanelDia from "./PanelDia";
import useCalendarioMes from "../../hooks/useCalendarioMes";
import { MESES, DIAS_SEMANA, COLORES, LEYENDA, hoyIso, diasDelMes, moverMes, gruposDelDia, fechaLarga, destinoEvento } from "../../utils/calendario";
import "../../styles/calendario.css";

const mesDeHoy = () => { const h = new Date(); return { anio: h.getFullYear(), mes: h.getMonth() }; };

// Widget «Calendario» del inicio: un mes con un punto de color por cada tipo de fecha del día (OT, cotización, orden de compra y
// apuntes propios) y, debajo, el panel del día elegido. Los datos y los apuntes salen de useCalendarioMes.
export default function CalendarioInicio() {
  const navigate = useNavigate();
  const hoy = hoyIso();
  const [{ anio, mes }, setMesVisto] = useState(mesDeHoy);
  const [seleccionado, setSeleccionado] = useState(hoy);
  const { porDia, error, guardarApunte, eliminarApunte } = useCalendarioMes(anio, mes);
  const dias = useMemo(() => diasDelMes(anio, mes), [anio, mes]);

  const elegirDia = (dia) => {
    setSeleccionado(dia.iso);
    if (!dia.delMes) setMesVisto({ anio: Number(dia.iso.slice(0, 4)), mes: Number(dia.iso.slice(5, 7)) - 1 });
  };
  const irAHoy = () => { setMesVisto(mesDeHoy()); setSeleccionado(hoy); };
  const abrir = (evento) => { const { ruta, state } = destinoEvento(evento); navigate(ruta, { state }); };

  return (
    <section className="cal-widget" aria-label="Calendario">
      <header className="cal-cabecera">
        <h2><CalendarDays size={18} /> Calendario</h2>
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
          const grupos = gruposDelDia(porDia[dia.iso]);
          const clase = ["cal-dia", dia.delMes ? "" : "cal-dia--fuera", dia.iso === hoy ? "cal-dia--hoy" : "", dia.iso === seleccionado ? "cal-dia--sel" : ""].join(" ");
          return (
            <button key={dia.iso} type="button" className={clase} onClick={() => elegirDia(dia)} aria-label={fechaLarga(dia.iso)} aria-pressed={dia.iso === seleccionado}>
              <span>{dia.dia}</span>
              <span className="cal-puntos">{grupos.map((g) => <i key={g} style={{ background: COLORES[g] }} />)}</span>
            </button>
          );
        })}
      </div>

      <ul className="cal-leyenda">
        {LEYENDA.map(([grupo, nombre]) => <li key={grupo}><i style={{ background: COLORES[grupo] }} />{nombre}</li>)}
      </ul>
      {error && <p className="cal-error">No se pudo cargar el calendario. Si acabas de actualizar el programa, reinicia el servidor (node server.js).</p>}

      <PanelDia key={seleccionado} iso={seleccionado} datos={porDia[seleccionado]} onAbrir={abrir} onGuardar={guardarApunte} onEliminar={eliminarApunte} />
    </section>
  );
}
