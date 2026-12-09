import { Plus, Trash2 } from "lucide-react";
import { MAX_INSUMOS } from "../../utils/constantes";
import useAvisos from "../../hooks/useAvisos";

function OrdenFormInsumos({ insumos, insumosVisibles, setInsumosVisibles, setInsumos, readOnly }) {
  const avisos = useAvisos();
  const actualizarInsumo = (idx, valor) => {
    const nuevos = [...insumos];
    nuevos[idx].nombre = valor.toUpperCase();
    setInsumos(nuevos);
  };

  return (
    <div className="of-sec primary">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'6px'}}>
        <span className="of-st primary">Insumos</span>
        {!readOnly && insumos.some(i => i.nombre) && (
          <div style={{ display: 'flex', gap: '6px' }}>
            <button type="button" className="of-btn-a" onClick={() => {
              setInsumos(Array.from({ length: MAX_INSUMOS }, () => ({ nombre: "" })));
              setInsumosVisibles(2);
            }}>
              <Trash2 size={14} /> Limpiar
            </button>
            {insumosVisibles < MAX_INSUMOS && (
              <button type="button" className="of-btn-a" onClick={() => setInsumosVisibles(insumosVisibles + 1)}>
                <Plus size={14} /> Agregar
              </button>
            )}
          </div>
        )}
      </div>
      <div className="of-ins">
        {insumos.slice(0, insumosVisibles).map((ins, idx) => (
          <div key={idx} className="of-ins-item">
            <div>
              <input type="text" value={ins.nombre} onChange={(e) => actualizarInsumo(idx, e.target.value)} disabled={readOnly} />
            </div>
            {!readOnly && (
              <button type="button" className="of-ins-del" onClick={async () => {
                if (!(await avisos.confirmar(`¿Eliminar insumo ${idx + 1}?`, { aceptar: "Eliminar", peligro: true }))) return;
                const nuevas = insumos.filter((_, i) => i !== idx);
                while (nuevas.length < MAX_INSUMOS) nuevas.push({ nombre: "" });
                setInsumos(nuevas);
                setInsumosVisibles(Math.max(2, insumosVisibles - 1));
              }}><Trash2 size={14} /></button>
            )}
          </div>
        ))}
      </div>
      {insumos.filter(i => i.nombre).length > 2 && (
        <div style={{ marginTop: '6px', textAlign: 'center' }}>
          <button
            type="button"
            className="of-btn-a"
            onClick={() => {
              if (insumosVisibles > 2) {
                setInsumosVisibles(2);
              } else {
                const lastFilled = insumos.reduce((last, i, idx) => i.nombre ? idx : last, -1);
                setInsumosVisibles(Math.max(2, lastFilled + 1));
              }
            }}
          >
            {insumosVisibles > 2 ? "Ver menos" : "Ver más"}
          </button>
        </div>
      )}
    </div>
  );
}

export default OrdenFormInsumos;
