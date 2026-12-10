import { useState } from "react";
import { Plus, ChevronUp, ChevronDown } from "lucide-react";
import { calcularTotales, clp } from "../../utils/montosDocumento";
import { itemVacio } from "../../utils/documentoFormato";
import DocItemCard from "./DocItemCard";
import useAvisos from "../../hooks/useAvisos";

// El primer ítem siempre se ve completo; con más de uno se puede plegar la lista.
const LIMITE_ITEMS = 1;

const estiloBotonLinea = (color) => ({
  display: "inline-flex", alignItems: "center", gap: 4,
  background: "none", color, border: `1px solid ${color}`,
  borderRadius: "6px", padding: "3px 12px", cursor: "pointer",
  fontWeight: 600, fontSize: "0.75rem"
});

// Sección "Ítems" de un documento comercial (Cotización u Orden de Compra): lista de ítems (agregar, quitar, plegar) y totales.
// `documento` es el formulario (con `items`); `ivaPorcentaje` 0 = exento.
function DocItems({ documento, setDocumento, soloLectura, ivaPorcentaje = 19 }) {
  const avisos = useAvisos();
  const [colapsado, setColapsado] = useState(false);
  const { items } = documento;
  const totales = calcularTotales(items, ivaPorcentaje);

  const actualizar = (idx, campo, valor) => {
    setDocumento((prev) => {
      const nuevos = [...prev.items];
      nuevos[idx] = { ...nuevos[idx], [campo]: valor };
      return { ...prev, items: nuevos };
    });
  };
  const agregar = () => {
    setDocumento((prev) => ({ ...prev, items: [...prev.items, itemVacio()] }));
    setColapsado(false);
  };
  const quitar = async (idx) => {
    if (!(await avisos.confirmar(`¿Eliminar el Ítem ${idx + 1}?`, { aceptar: "Eliminar", peligro: true }))) return;
    setDocumento((prev) => {
      const restantes = prev.items.filter((_, i) => i !== idx);
      // Nunca dejar la lista vacía: el formulario siempre muestra el Ítem 1.
      return { ...prev, items: restantes.length ? restantes : [itemVacio()] };
    });
    if (items.length - 1 <= LIMITE_ITEMS) setColapsado(false);
  };

  const visibles = colapsado ? items.slice(0, 1) : items;

  return (
    <div className="of-sec primary">
      <div className="of-st primary">Ítems</div>
      <div style={{
        display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center",
        marginTop: 6, marginBottom: 10, padding: "8px 10px",
        background: "var(--surface-faint)", border: "1px solid var(--border)", borderRadius: "8px"
      }}>
        {!soloLectura && (
          <button type="button" onClick={agregar} style={estiloBotonLinea("var(--success)")}>
            <Plus size={14} /> Agregar ítem
          </button>
        )}
        {items.length > LIMITE_ITEMS && (
          <button type="button" onClick={() => setColapsado((v) => !v)} style={estiloBotonLinea("var(--primary)")}>
            {colapsado ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
            {colapsado ? "Ver más" : "Ver menos"}
          </button>
        )}
      </div>

      {visibles.map((item, idx) => (
        <DocItemCard key={idx} item={item} idx={idx} soloLectura={soloLectura} actualizar={actualizar} quitar={quitar} />
      ))}

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
        <div style={{ minWidth: 220 }}>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: ".85rem" }}>
            <span>Neto:</span><span>{clp(totales.neto)} CLP</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: ".85rem" }}>
            <span>{`IVA (${ivaPorcentaje}%):`}</span><span>{clp(totales.iva)} CLP</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: "1rem", fontWeight: 800, color: "var(--primary)", borderTop: "1px solid var(--border)", marginTop: 4 }}>
            <span>Total:</span><span>{clp(totales.total)} CLP</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DocItems;
