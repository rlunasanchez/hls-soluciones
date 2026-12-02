import useMenuFlotante from "../../hooks/useMenuFlotante";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";

function DireccionAcciones({ direccion, onVer, onEditar, onEliminar }) {
  const { abierto, setAbierto, pos, btnRef, menuRef, toggle } = useMenuFlotante();

  return (
    <div className="acciones-menu" style={{ position: "relative" }}>
      <button
        type="button"
        ref={btnRef}
        className="acciones-menu-btn"
        onClick={toggle}
        aria-label="Acciones"
      >
        <MoreHorizontal size={16} />
      </button>
      {abierto && (
        <div className="acciones-dropdown" ref={menuRef} style={{ position: "fixed", top: pos.top, left: pos.left }}>
          <button className="acciones-item ver" onClick={() => { setAbierto(false); onVer(direccion); }}>
            <Eye size={14} /> Ver
          </button>
          <button className="acciones-item edit" onClick={() => { setAbierto(false); onEditar(direccion); }}>
            <Edit size={14} /> Editar
          </button>
          <button className="acciones-item delete" onClick={() => { setAbierto(false); onEliminar(direccion.id); }}>
            <Trash2 size={14} /> Eliminar
          </button>
        </div>
      )}
    </div>
  );
}

export default DireccionAcciones;
