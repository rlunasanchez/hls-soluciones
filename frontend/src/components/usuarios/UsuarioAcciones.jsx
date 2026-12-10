import { Edit, Key, Trash2 } from "lucide-react";
import MenuFila from "../comunes/MenuFila";
import { USUARIO_ADMIN } from "../../utils/roles";

// Menú «Acciones» de un usuario: editar, restablecer la contraseña y eliminar (la cuenta principal no se elimina).
function UsuarioAcciones({ usuario, onEditar, onResetearPassword, onEliminar }) {
  return (
    <MenuFila
      items={[
        { clase: "edit", Icono: Edit, texto: "Editar", onClick: () => onEditar(usuario) },
        { clase: "reset", Icono: Key, texto: "Reset", onClick: () => onResetearPassword(usuario.id) },
        { clase: "delete", Icono: Trash2, texto: "Eliminar", onClick: () => onEliminar(usuario.id), mostrar: usuario.usuario !== USUARIO_ADMIN },
      ]}
    />
  );
}

export default UsuarioAcciones;
