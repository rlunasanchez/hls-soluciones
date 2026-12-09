import useMenuFlotante from "../../hooks/useMenuFlotante";
import { MoreHorizontal, ClipboardList, FileSpreadsheet, Eye, Edit, Trash2 } from "lucide-react";
import { parseToken } from "../../utils/helpers";
import { esAdmin } from "../../utils/roles";

function ClienteAcciones({ cliente, onVer, onEditar, onEliminar, onOT, onCotizacion }) {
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
          <button className="acciones-item ot" onClick={() => { setAbierto(false); onOT(cliente); }}>
            <ClipboardList size={14} /> OT
          </button>
          <button className="acciones-item cotizacion" onClick={() => { setAbierto(false); onCotizacion(cliente); }}>
            <FileSpreadsheet size={14} /> Cotización
          </button>
          <button className="acciones-item ver" onClick={() => { setAbierto(false); onVer(cliente); }}>
            <Eye size={14} /> Ver
          </button>
          <button className="acciones-item edit" onClick={() => { setAbierto(false); onEditar(cliente); }}>
            <Edit size={14} /> Editar
          </button>
          {esAdmin(rol) && (
            <button className="acciones-item delete" onClick={() => { setAbierto(false); onEliminar(cliente.id); }}>
              <Trash2 size={14} /> Eliminar
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ClienteAcciones;
