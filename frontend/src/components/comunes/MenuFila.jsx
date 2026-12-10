import useMenuFlotante from "../../hooks/useMenuFlotante";
import { MoreHorizontal } from "lucide-react";

// Menú «Acciones» de una fila de cualquier listado: el botón ··· y la lista flotante (posición y cierre con useMenuFlotante).
// items: [{ clase, Icono, texto, onClick, mostrar = true }]; `clase` es la de color de `.acciones-item` (ver, edit, delete, pdf…).
function MenuFila({ items }) {
  const { abierto, setAbierto, pos, btnRef, menuRef, toggle } = useMenuFlotante();

  return (
    <div className="acciones-menu" style={{ position: "relative" }}>
      <button type="button" ref={btnRef} className="acciones-menu-btn" onClick={toggle} aria-label="Acciones">
        <MoreHorizontal size={16} />
      </button>
      {abierto && (
        <div className="acciones-dropdown" ref={menuRef} style={{ position: "fixed", top: pos.top, left: pos.left }}>
          {items.filter((item) => item.mostrar !== false).map(({ clase, Icono, texto, onClick }) => (
            <button key={clase} type="button" className={`acciones-item ${clase}`} onClick={() => { setAbierto(false); onClick(); }}>
              <Icono size={14} /> {texto}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default MenuFila;
