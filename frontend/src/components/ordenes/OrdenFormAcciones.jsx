import useMenuFlotante from "../../hooks/useMenuFlotante";
import { MoreHorizontal, FileText, FileSpreadsheet, ShoppingCart, FileDown, UserCheck } from "lucide-react";
import { esDeOtroTecnico } from "../../utils/ordenFormato";

// Menú "..." con PDF, Informe, Cotización y Orden de Compra para usar dentro del formulario de la OT
// (una vez que la orden ya tiene id, es decir, se guardó al menos una vez).
function OrdenFormAcciones({ onPDF, onInforme, onCotizacion, onOrdenCompra, onTomar, tecnicoGuardado }) {
  const { abierto, setAbierto, pos, btnRef, menuRef, toggle } = useMenuFlotante();

  return (
    <div className="acciones-menu" style={{ position: "relative" }}>
      <button
        type="button"
        ref={btnRef}
        className="of-btn-c"
        onClick={toggle}
        aria-label="Más acciones"
      >
        <MoreHorizontal size={16} /> Más
      </button>
      {abierto && (
        <div className="acciones-dropdown" ref={menuRef} style={{ position: "fixed", top: pos.top, left: pos.left }}>
          <button className="acciones-item informe" onClick={() => { setAbierto(false); onInforme(); }}>
            <FileText size={14} /> Informe
          </button>
          <button className="acciones-item cotizacion" onClick={() => { setAbierto(false); onCotizacion(); }}>
            <FileSpreadsheet size={14} /> Cotización
          </button>
          <button className="acciones-item ordencompra" onClick={() => { setAbierto(false); onOrdenCompra(); }}>
            <ShoppingCart size={14} /> Orden de Compra
          </button>
          <button className="acciones-item pdf" onClick={() => { setAbierto(false); onPDF(); }}>
            <FileDown size={14} /> PDF
          </button>
          {onTomar && esDeOtroTecnico(tecnicoGuardado) && (
            <button className="acciones-item reset" onClick={() => { setAbierto(false); onTomar(); }}>
              <UserCheck size={14} /> Tomar esta OT
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default OrdenFormAcciones;
