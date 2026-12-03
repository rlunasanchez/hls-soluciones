import { Trash2 } from "lucide-react";
import { upperInput } from "../../utils/helpers";
import { clp, soloDigitos, clpInput } from "../../utils/montosDocumento";

// Un ítem de un documento comercial (Cotización u Orden de Compra): SKU, check «Desc.» (descripción larga), Detalle,
// Cant., Unidad (solo si `conUnidad`), Neto, Descuento y Total de la fila.
function DocItemCard({ item, idx, soloLectura, conUnidad, actualizar, quitar }) {
  const bruto = (Number(item.cantidad) || 0) * (Number(item.neto) || 0);
  const descuentoPct = Math.min(100, Math.max(0, Number(item.descuento) || 0));
  const totalFila = Math.max(0, bruto * (1 - descuentoPct / 100));
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: 6, padding: "6px 8px 8px", marginBottom: 8, background: "#fff" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8, alignItems: "flex-end" }}>
        {/* Solo el número del ítem, al lado del SKU */}
        <span style={{ flex: "0 0 18px", alignSelf: "flex-end", paddingBottom: 4, textAlign: "center", fontSize: ".8rem", fontWeight: 700, color: "var(--primary)" }}>
          {idx + 1}
        </span>
        {/* SKU con ancho para 12 caracteres visibles */}
        <div className="of-f" style={{ flex: "0 0 128px" }}>
          <label>SKU</label>
          <input type="text" value={item.sku} onChange={(e) => actualizar(idx, "sku", e.target.value)} disabled={soloLectura} />
        </div>
        {/* Como los demás campos: etiqueta corta arriba (mismo estilo; «Desc.» para no quitarle ancho al Detalle) y, a la altura de los inputs, solo el check */}
        <div className="of-f" style={{ flex: "0 0 auto" }} title="Descripción">
          <label>Desc.</label>
          <div style={{ height: 23.06, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <input
              type="checkbox" checked={!!item.conDescripcion} disabled={soloLectura} aria-label="Descripción"
              style={{ width: "auto", margin: 0, cursor: soloLectura ? "default" : "pointer" }}
              onChange={(e) => {
                if (e.target.checked) return actualizar(idx, "conDescripcion", true);
                if (String(item.descripcion || "").trim() && !window.confirm("¿Quitar la descripción de este ítem?")) return;
                actualizar(idx, "conDescripcion", false);
                actualizar(idx, "descripcion", "");
              }}
            />
          </div>
        </div>
        <div className="of-f" style={{ flex: "1 1 120px", minWidth: 0 }}>
          <label>Detalle</label>
          {/* Una línea de la altura de Cant. (clase of-detalle): el texto largo va en la Descripción (check de la fila) */}
          <textarea
            className="of-detalle" rows={1} wrap="off" value={item.detalle} disabled={soloLectura}
            onChange={(e) => actualizar(idx, "detalle", upperInput(e).replace(/\s*[\r\n]+\s*/g, " "))}
            onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
          />
        </div>
        <div className="of-f" style={{ flex: "0 0 55px" }}>
          <label>Cant.</label>
          <input type="number" min="0" value={item.cantidad} onChange={(e) => actualizar(idx, "cantidad", e.target.value)} disabled={soloLectura} />
        </div>
        {conUnidad && (
          <div className="of-f" style={{ flex: "0 0 55px" }}>
            <label>Uni.</label>
            <input type="text" maxLength={20} value={item.unidad || ""} onChange={(e) => actualizar(idx, "unidad", upperInput(e))} disabled={soloLectura} />
          </div>
        )}
        <div className="of-f" style={{ flex: "0 0 78px" }}>
          <label>Neto</label>
          <input type="text" inputMode="numeric" value={clpInput(item.neto)} onChange={(e) => actualizar(idx, "neto", soloDigitos(e.target.value))} disabled={soloLectura} />
        </div>
        {/* Descuento angosto: lo justo para «100%» con un pequeño espacio al lado */}
        <div className="of-f" style={{ flex: "0 0 58px", position: "relative" }}>
          <label>Descuento</label>
          <input
            type="text"
            inputMode="numeric"
            value={item.descuento}
            onChange={(e) => {
              let d = soloDigitos(e.target.value);
              if (d && Number(d) > 100) d = "100";
              actualizar(idx, "descuento", d);
            }}
            disabled={soloLectura}
            style={{ paddingRight: 16 }}
          />
          {item.descuento && (
            <span style={{ position: "absolute", right: 6, bottom: 5, fontSize: ".75rem", color: "var(--text-muted)", pointerEvents: "none" }}>%</span>
          )}
        </div>
        <div className="of-f" style={{ flex: "0 0 78px" }}>
          <label>Total</label>
          <input type="text" value={clp(totalFila)} disabled />
        </div>
        {!soloLectura && (
          <button type="button" onClick={() => quitar(idx)} title="Quitar ítem"
            style={{ background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA", borderRadius: 6, padding: "4px 7px", cursor: "pointer", display: "flex", alignSelf: "flex-end", marginBottom: 2 }}>
            <Trash2 size={13} />
          </button>
        )}
      </div>
      {item.conDescripcion && (
        <div className="of-f">
          <label>Descripción</label>
          <textarea className="of-descripcion" rows={3} value={item.descripcion} onChange={(e) => actualizar(idx, "descripcion", e.target.value)} disabled={soloLectura} />
        </div>
      )}
    </div>
  );
}

export default DocItemCard;
