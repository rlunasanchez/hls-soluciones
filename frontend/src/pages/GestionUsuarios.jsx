import { Users, Key, DatabaseBackup } from "lucide-react";
import { esAdmin } from "../utils/roles";
import HeaderModulo from "../components/comunes/HeaderModulo";
import UsuarioFormulario from "../components/usuarios/UsuarioFormulario";
import CambioPasswordForm from "../components/usuarios/CambioPasswordForm";
import UsuariosLista from "../components/usuarios/UsuariosLista";
import BarraFiltros from "../components/comunes/BarraFiltros";
import useUsuarios from "../hooks/useUsuarios";
import useRespaldo from "../hooks/useRespaldo";

function GestionUsuarios() {
  const u = useUsuarios();
  const respaldo = useRespaldo();

  if (u.mostrarCambioPassword) {
    return <CambioPasswordForm onSave={u.cambiarMiPassword} onCancel={() => u.setMostrarCambioPassword(false)} />;
  }
  if (u.mostrarFormulario) {
    return <UsuarioFormulario usuarioEditando={u.usuarioEditando} onSave={u.guardarUsuario} onCancel={u.cerrarFormulario} />;
  }

  return (
    <div className="container">
      <HeaderModulo titulo={esAdmin(u.rol) ? 'Gestión de Usuarios' : 'Mi Cuenta'} Icono={Users} />

      {esAdmin(u.rol) && (
        <BarraFiltros
          acciones={[
            { texto: "Nuevo Usuario", onClick: () => u.setMostrarFormulario(true) },
            { texto: "Cambiar Password", onClick: () => u.setMostrarCambioPassword(true), Icono: Key },
            { texto: respaldo.respaldando ? "Respaldando…" : "Respaldar base de datos", onClick: respaldo.respaldar, Icono: DatabaseBackup }
          ]}
          campos={[{ valor: u.filtroBusqueda, onChange: u.setFiltroBusqueda, placeholder: "Nombre o correo" }]}
          onLimpiar={() => u.setFiltroBusqueda("")}
          paginaActual={u.paginaActual}
          totalPaginas={u.totalPaginas}
          onPageChange={u.setPaginaActual}
        />
      )}

      {esAdmin(u.rol) ? (
        <UsuariosLista usuarios={u.usuariosPagina} onEditar={u.editarUsuario} onResetearPassword={u.resetearPassword}
          onEliminar={u.eliminarUsuario} onToggle={u.toggleActivo} />
      ) : (
        <div className="table-container" style={{ padding: '40px', textAlign: 'center' }}>
          <h2>Información de tu cuenta</h2>
          <p style={{ fontSize: '1.1rem', marginTop: '20px' }}>
            <strong>Usuario:</strong> {u.usuarioActual}
          </p>
          <p style={{ fontSize: '1.1rem' }}>
            <strong>Rol:</strong> {u.rol}
          </p>
          <p style={{ color: 'var(--text-muted)', marginTop: '20px' }}>
            Contacta al administrador si necesitas cambios en tu cuenta.
          </p>
        </div>
      )}
    </div>
  );
}

export default GestionUsuarios;
