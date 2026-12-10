import { Eye, Edit, Trash2 } from "lucide-react";
import MenuFila from "./MenuFila";

// Menú «Acciones» estándar de un registro: Ver, Editar y Eliminar, con acciones propias del módulo antes de ellas (`extras`, con el
// mismo formato de MenuFila: OT y Cotización en Clientes, PDF en los documentos…). `puedeEliminar` oculta Eliminar (solo administrador).
function AccionesRegistro({ registro, onVer, onEditar, onEliminar, puedeEliminar = true, extras = [] }) {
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
