import { useState, useEffect, useRef } from "react";
import { Package, Save, X } from "lucide-react";
import { toUpper, upperInput } from "../../utils/helpers";
import useAvisos from "../../hooks/useAvisos";
import { evitarEnvioConEnter } from "../../utils/teclado";

function EquipoFormulario({ equipoEditando, onCancel, onSave, readOnly = false }) {
  const avisos = useAvisos();
  const [nuevoEquipo, setNuevoEquipo] = useState({
    codigo: "", equipo: "", modelo: "", marca: "", serie: ""
  });
  const [guardando, setGuardando] = useState(false);
  const guardandoRef = useRef(false);

  // Datos del equipo tal como están guardados (o en blanco si es uno nuevo)
  const datosGuardados = () => equipoEditando
    ? {
        codigo: equipoEditando.codigo || "",
        equipo: toUpper(equipoEditando.equipo),
        modelo: toUpper(equipoEditando.modelo),
        marca: toUpper(equipoEditando.marca),
        serie: toUpper(equipoEditando.serie)
      }
    : { codigo: "", equipo: "", modelo: "", marca: "", serie: "" };

  useEffect(() => {
    if (equipoEditando) setNuevoEquipo(datosGuardados());
  }, [equipoEditando]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (e, mantener = false) => {
    e.preventDefault();
    e.stopPropagation();
    if (guardandoRef.current) return;
    if (nuevoEquipo.equipo.trim().length < 2) {
      avisos.aviso("Ingrese el Equipo (mínimo 2 caracteres) antes de guardar.");
      return;
    }
    guardandoRef.current = true;
    setGuardando(true);
    Promise.resolve(onSave({ ...nuevoEquipo }, equipoEditando?.id, mantener)).then((resultado) => {
      // Si el servidor rechazó los datos (equipo repetido), el formulario vuelve a lo guardado / queda en blanco
      if (resultado === "rechazado") setNuevoEquipo(datosGuardados());
    }).finally(() => {
      guardandoRef.current = false;
      setGuardando(false);
    });
  };

  return (
      <div style={{ maxWidth: '740px', margin: '0 auto', padding: '20px' }}>
        <div className="ef-wrap">
          <div className="ef-head">
            <h2><Package size={22} />{readOnly ? "Ver Equipo" : equipoEditando ? "Editar Equipo" : "Nuevo Equipo"}</h2>
            <button type="button" className="ef-head-close" onClick={onCancel}><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} onKeyDown={evitarEnvioConEnter} className="ef-form">
            <div className="ef-s primary">
              <div className="ef-st primary">Información del Equipo</div>
              <div className="ef-r3" style={{ marginTop: '8px' }}>
                <div className="ef-f">
                  <label>Equipo *</label>
                  <input value={nuevoEquipo.equipo}
                    disabled={readOnly}
                    onChange={e => setNuevoEquipo({...nuevoEquipo, equipo: upperInput(e)})} required />
                </div>
                <div className="ef-f">
                  <label>Marca</label>
                  <input value={nuevoEquipo.marca}
                    disabled={readOnly}
                    onChange={e => setNuevoEquipo({...nuevoEquipo, marca: upperInput(e)})} />
                </div>
                <div className="ef-f">
                  <label>Modelo</label>
                  <input value={nuevoEquipo.modelo}
                    disabled={readOnly}
                    onChange={e => setNuevoEquipo({...nuevoEquipo, modelo: upperInput(e)})} />
                </div>
              </div>
            </div>
            <div className="ef-sub">
              {readOnly ? (
                <button type="button" className="ef-btn-c" onClick={onCancel}><X size={18} /> Cerrar</button>
              ) : (
                <>
                  <button type="button" className="ef-btn-c" onClick={onCancel}><X size={18} /> Cancelar</button>
                  {equipoEditando && (
                    <button type="button" className="ef-btn-s" onClick={(e) => handleSubmit(e, true)} disabled={guardando}><Save size={18} /> {guardando ? "Guardando..." : "Guardar"}</button>
                  )}
                  <button type="submit" className="ef-btn-p" disabled={guardando}><Save size={18} /> {guardando ? "Guardando..." : "Guardar y salir"}</button>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
  );
}

export default EquipoFormulario;
