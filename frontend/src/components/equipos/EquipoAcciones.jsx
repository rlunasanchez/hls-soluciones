import useMenuFlotante from "../../hooks/useMenuFlotante";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";
import { parseToken } from "../../utils/helpers";
import { esAdmin } from "../../utils/roles";

function EquipoAcciones({ equipo, onVer, onEditar, onEliminar }) {
  const { rol } = parseToken();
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
          <button className="acciones-item ver" onClick={() => { setAbierto(false); onVer(equipo); }}>
            <Eye size={14} /> Ver
          </button>
          <button className="acciones-item edit" onClick={() => { setAbierto(false); onEditar(equipo); }}>
            <Edit size={14} /> Editar
          </button>
          {esAdmin(rol) && (
            <button className="acciones-item delete" onClick={() => { setAbierto(false); onEliminar(equipo.id); }}>
              <Trash2 size={14} /> Eliminar
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default EquipoAcciones;
