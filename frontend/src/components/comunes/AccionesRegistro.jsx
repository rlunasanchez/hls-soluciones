import { Eye, Edit, Trash2 } from "lucide-react";
import MenuFila from "./MenuFila";
import { parseToken } from "../../utils/helpers";
import { esAdmin } from "../../utils/roles";

// Menú «Acciones» estándar de un registro: Ver, Editar y Eliminar, con acciones propias del módulo antes de ellas (`extras`, con el
// mismo formato de MenuFila: OT y Cotización en Clientes, PDF en los documentos…). Eliminar es solo del administrador: `puedeEliminar` parte
// del rol de la sesión (el servidor lo exige igual con adminOnly) y una pantalla puede forzarlo.
function AccionesRegistro({ registro, onVer, onEditar, onEliminar, puedeEliminar = esAdmin(parseToken().rol), extras = [] }) {
  return (
    <MenuFila
      items={[
        ...extras,
        { clase: "ver", Icono: Eye, texto: "Ver", onClick: () => onVer(registro) },
        { clase: "edit", Icono: Edit, texto: "Editar", onClick: () => onEditar(registro) },
        { clase: "delete", Icono: Trash2, texto: "Eliminar", onClick: () => onEliminar(registro.id), mostrar: puedeEliminar },
      ]}
    />
  );
}

export default AccionesRegistro;
