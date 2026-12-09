import { useState, useEffect } from "react";
import { ToggleLeft, ToggleRight, Users, Key } from "lucide-react";
import api from "../services/api";
import { getCached } from "../services/cache";
import { parseToken } from "../utils/helpers";
import { esAdmin, USUARIO_ADMIN } from "../utils/roles";
import HeaderModulo from "../components/comunes/HeaderModulo";
import UsuarioFormulario from "../components/usuarios/UsuarioFormulario";
import CambioPasswordForm from "../components/usuarios/CambioPasswordForm";
import UsuarioAcciones from "../components/usuarios/UsuarioAcciones";
import BarraFiltros from "../components/comunes/BarraFiltros";
import { usePaginaPersistente, useClampPagina } from "../hooks/usePaginacion";
import useFilasPorPantalla from "../hooks/useFilasPorPantalla";
import useAvisos from "../hooks/useAvisos";

function GestionUsuarios() {
  const avisos = useAvisos();
  const [usuarios, setUsuarios] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarCambioPassword, setMostrarCambioPassword] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [filtroBusqueda, setFiltroBusqueda] = useState("");
  const [paginaActual, setPaginaActual] = usePaginaPersistente("pagUsuarios", [filtroBusqueda]);
  const usuariosPorPagina = useFilasPorPantalla();

  const usuariosFiltrados = usuarios.filter(u => {
    if (!filtroBusqueda) return true;
    const termino = filtroBusqueda.toLowerCase();
    return (u.usuario || "").toLowerCase().includes(termino) ||
      (u.nombre || "").toLowerCase().includes(termino) ||
      (u.email || "").toLowerCase().includes(termino);
  });

  const totalPaginas = Math.ceil(usuariosFiltrados.length / usuariosPorPagina);
  useClampPagina(paginaActual, setPaginaActual, totalPaginas);
  const indiceInicio = (paginaActual - 1) * usuariosPorPagina;
  const usuariosPagina = usuariosFiltrados.slice(indiceInicio, indiceInicio + usuariosPorPagina);

  const { usuario: usuarioActual, rol } = parseToken();   // el token guarda el login como «usuario»

  const fetchUsuarios = async () => {
    try {
      const res = await getCached("/api/auth/usuarios");
      setUsuarios(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const crearUsuario = async (nuevoUsuario, id) => {
    try {
      if (id) {
        await api.put(`/api/auth/actualizar-usuario/${id}`, {
          usuario: nuevoUsuario.usuario,
          nombre: nuevoUsuario.nombre,
          rol: nuevoUsuario.rol,
          email: nuevoUsuario.email
        });
        avisos.exito("Usuario actualizado correctamente");
      } else {
        await api.post("/api/auth/registrar", nuevoUsuario);
        avisos.exito("Usuario creado correctamente");
      }
      setMostrarFormulario(false);
      setUsuarioEditando(null);
      fetchUsuarios();
    } catch (err) {
      avisos.error(err.response?.data?.msg || "Error al guardar usuario");
    }
  };

  const editarUsuario = (usuario) => {
    setUsuarioEditando(usuario);
    setMostrarFormulario(true);
  };

  const eliminarUsuario = async (id) => {
    if (!(await avisos.confirmar("¿Eliminar este usuario?", { aceptar: "Eliminar", peligro: true }))) return;
    try {
      await api.delete(`/api/auth/eliminar-usuario/${id}`);
      fetchUsuarios();
    } catch (err) {
      avisos.error("Error al eliminar usuario");
    }
  };

  const toggleActivo = async (id, activo) => {
    try {
      await api.put(`/api/auth/activar-usuario/${id}`, { activo: !activo });
      fetchUsuarios();
    } catch (err) {
      avisos.error("Error al cambiar estado");
    }
  };

  const resetearPassword = async (id) => {
    const nuevaPassword = await avisos.pedirTexto("Ingrese la nueva contraseña:", { aceptar: "Restablecer", tipo: "password" });
    if (!nuevaPassword) return;
    try {
      await api.put(`/api/auth/resetear-password/${id}`, { nuevaPassword });
      avisos.exito("Password restablecida correctamente");
    } catch (err) {
      avisos.error("Error al restablecer password");
    }
  };

  const cambiarMiPassword = async (data) => {
    try {
      await api.put("/api/auth/cambiar-password", {
        usuario: usuarioActual,
        passwordActual: data.passwordActual,
        nuevaPassword: data.nuevaPassword
      });
      avisos.exito("Contraseña actualizada correctamente");
      setMostrarCambioPassword(false);
    } catch (err) {
      avisos.error(err.response?.data?.msg || "Error al cambiar contraseña");
    }
  };

  if (mostrarCambioPassword) {
    return (
      <CambioPasswordForm
        onSave={cambiarMiPassword}
        onCancel={() => setMostrarCambioPassword(false)}
      />
    );
  }

  if (mostrarFormulario) {
    return (
      <UsuarioFormulario
        usuarioEditando={usuarioEditando}
        onSave={crearUsuario}
        onCancel={() => { setMostrarFormulario(false); setUsuarioEditando(null); }}
      />
    );
  }

  return (
    <div className="container">
      <HeaderModulo titulo={esAdmin(rol) ? 'Gestión de Usuarios' : 'Mi Cuenta'} Icono={Users} />

      {esAdmin(rol) && (
        <BarraFiltros
          acciones={[
            { texto: "Nuevo Usuario", onClick: () => setMostrarFormulario(true) },
            { texto: "Cambiar Password", onClick: () => setMostrarCambioPassword(true), Icono: Key }
          ]}
          campos={[{ valor: filtroBusqueda, onChange: setFiltroBusqueda, placeholder: "Nombre o correo" }]}
          onLimpiar={() => setFiltroBusqueda("")}
          paginaActual={paginaActual}
          totalPaginas={totalPaginas}
          onPageChange={setPaginaActual}
        />
      )}

      {esAdmin(rol) ? (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Fecha Creación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuariosPagina.map((u) => (
                  <tr key={u.id}>
                    <td data-label="ID">{u.id}</td>
                    <td data-label="Nombre">{u.nombre || '-'}</td>
                    <td data-label="Usuario"><strong>{u.usuario}</strong></td>
                    <td data-label="Correo" style={{ textTransform: 'none' }}>{u.email || '-'}</td>
                    <td data-label="Rol">
                      <span className={`badge ${esAdmin(u.rol) ? 'badge-primary' : 'badge-info'}`}>{u.rol}</span>
                    </td>
                    <td data-label="Estado">
                      {u.usuario === USUARIO_ADMIN ? (
                        <span className="badge badge-success">Activo</span>
                      ) : (
                        <button className="table-btn" onClick={() => toggleActivo(u.id, u.activo)}
                          style={{ background: u.activo ? 'var(--success-light)' : 'var(--danger-light)', color: u.activo ? 'var(--success)' : 'var(--danger)' }}>
                          {u.activo ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </button>
                      )}
                    </td>
                    <td data-label="Fecha">{u.fecha_creacion ? new Date(u.fecha_creacion).toLocaleDateString("es-CL") : '-'}</td>
                    <td data-label="Acciones">
                      <UsuarioAcciones
                        usuario={u}
                        onEditar={editarUsuario}
                        onResetearPassword={resetearPassword}
                        onEliminar={eliminarUsuario}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cards-table">
            {usuariosPagina.map((u) => (
              <div key={u.id} className="data-card">
                <div className="data-card-header">
                  <strong>{u.usuario}</strong>
                  <span className={`badge ${esAdmin(u.rol) ? 'badge-primary' : 'badge-info'}`}>{u.rol}</span>
                </div>
                <div className="data-card-row">
                  <span className="data-card-label">Nombre</span>
                  <span className="data-card-value">{u.nombre || '-'}</span>
                </div>
                <div className="data-card-row">
                  <span className="data-card-label">Correo</span>
                  <span className="data-card-value" style={{ textTransform: 'none' }}>{u.email || '-'}</span>
                </div>
                <div className="data-card-row">
                  <span className="data-card-label">Estado</span>
                  <span className="data-card-value" style={{ color: u.activo ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div className="data-card-row">
                  <span className="data-card-label">Creado</span>
                  <span className="data-card-value">{u.fecha_creacion ? new Date(u.fecha_creacion).toLocaleDateString("es-CL") : '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
                  {u.usuario === USUARIO_ADMIN ? (
                    <span className="badge badge-success">Activo</span>
                  ) : (
                    <button className="table-btn" onClick={() => toggleActivo(u.id, u.activo)}
                      style={{ background: u.activo ? 'var(--success-light)' : 'var(--danger-light)', color: u.activo ? 'var(--success)' : 'var(--danger)', flex: 1, justifyContent: 'center', minWidth: '80px' }}>
                      {u.activo ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  )}
                  <UsuarioAcciones
                    usuario={u}
                    onEditar={editarUsuario}
                    onResetearPassword={resetearPassword}
                    onEliminar={eliminarUsuario}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="table-container" style={{ padding: '40px', textAlign: 'center' }}>
          <h2>Información de tu cuenta</h2>
          <p style={{ fontSize: '1.1rem', marginTop: '20px' }}>
            <strong>Usuario:</strong> {usuarioActual}
          </p>
          <p style={{ fontSize: '1.1rem' }}>
            <strong>Rol:</strong> {rol}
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
