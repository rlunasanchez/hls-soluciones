import useMenuFlotante from "../../hooks/useMenuFlotante";
import { MoreHorizontal, FileDown, Eye, Edit, Trash2 } from "lucide-react";

// Menú "Acciones" de una fila de un listado de documentos (PDF, Ver, Editar, Eliminar). Lo usan Cotizaciones y Orden de Compra.
function MenuAcciones({ fila, onVer, onEditar, onEliminar, onPDF }) {
  const { abierto, setAbierto, pos, btnRef, menuRef, toggle } = useMenuFlotante();

  return (
    <div className="acciones-menu" style={{ position: "relative" }}>
      <button type="button" ref={btnRef} className="acciones-menu-btn" onClick={toggle} aria-label="Acciones">
        <MoreHorizontal size={16} />
      </button>
      {abierto && (
        <div className="acciones-dropdown" ref={menuRef} style={{ position: "fixed", top: pos.top, left: pos.left }}>
          <button className="acciones-item pdf" onClick={() => { setAbierto(false); onPDF(fila); }}>
            <FileDown size={14} /> PDF
          </button>
          <button className="acciones-item ver" onClick={() => { setAbierto(false); onVer(fila); }}>
            <Eye size={14} /> Ver
          </button>
          <button className="acciones-item edit" onClick={() => { setAbierto(false); onEditar(fila); }}>
            <Edit size={14} /> Editar
          </button>
          <button className="acciones-item delete" onClick={() => { setAbierto(false); onEliminar(fila.id); }}>
            <Trash2 size={14} /> Eliminar
          </button>
        </div>
      )}
    </div>
  );
}

export default MenuAcciones;
