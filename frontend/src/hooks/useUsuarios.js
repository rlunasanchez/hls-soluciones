import { useState, useEffect } from "react";
import api from "../services/api";
import { getCached } from "../services/cache";
import { parseToken } from "../utils/helpers";
import { usePaginaPersistente, useClampPagina } from "./usePaginacion";
import useFilasPorPantalla from "./useFilasPorPantalla";
import useAvisos from "./useAvisos";

// Pantalla de Usuarios: lista (filtro y paginación en el navegador: son pocos) y las acciones de crear, editar,
// activar, eliminar y cambiar contraseñas. La pantalla (GestionUsuarios.jsx) solo las dibuja.
export default function useUsuarios() {
  const avisos = useAvisos();
  const [usuarios, setUsuarios] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarCambioPassword, setMostrarCambioPassword] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [filtroBusqueda, setFiltroBusqueda] = useState("");
  const [paginaActual, setPaginaActual] = usePaginaPersistente("pagUsuarios", [filtroBusqueda]);
  const porPagina = useFilasPorPantalla();
  const { usuario: usuarioActual, rol } = parseToken();   // el token guarda el login como «usuario»

  const termino = filtroBusqueda.toLowerCase();
  const filtrados = usuarios.filter((u) => !termino ||
    (u.usuario || "").toLowerCase().includes(termino) || (u.nombre || "").toLowerCase().includes(termino) || (u.email || "").toLowerCase().includes(termino));
  const totalPaginas = Math.ceil(filtrados.length / porPagina);
  useClampPagina(paginaActual, setPaginaActual, totalPaginas);
  const inicio = (paginaActual - 1) * porPagina;
  const usuariosPagina = filtrados.slice(inicio, inicio + porPagina);

  const fetchUsuarios = async () => {
    try {
      const res = await getCached("/api/auth/usuarios");
      setUsuarios(res.data);
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => { fetchUsuarios(); }, []);

  const guardarUsuario = async (datos, id) => {
    try {
      if (id) {
        await api.put(`/api/auth/actualizar-usuario/${id}`, { usuario: datos.usuario, nombre: datos.nombre, rol: datos.rol, email: datos.email });
        avisos.exito("Usuario actualizado correctamente");
      } else {
        await api.post("/api/auth/registrar", datos);
        avisos.exito("Usuario creado correctamente");
      }
      setMostrarFormulario(false);
      setUsuarioEditando(null);
      fetchUsuarios();
    } catch (err) {
      avisos.error(err.response?.data?.msg || "Error al guardar usuario");
    }
  };

  const editarUsuario = (usuario) => { setUsuarioEditando(usuario); setMostrarFormulario(true); };
  const cerrarFormulario = () => { setMostrarFormulario(false); setUsuarioEditando(null); };

  const eliminarUsuario = async (id) => {
    if (!(await avisos.confirmar("¿Eliminar este usuario?", { aceptar: "Eliminar", peligro: true }))) return;
    try {
      await api.delete(`/api/auth/eliminar-usuario/${id}`);
      fetchUsuarios();
    } catch {
      avisos.error("Error al eliminar usuario");
    }
  };

  const toggleActivo = async (id, activo) => {
    try {
      await api.put(`/api/auth/activar-usuario/${id}`, { activo: !activo });
      fetchUsuarios();
    } catch {
      avisos.error("Error al cambiar estado");
    }
  };

  const resetearPassword = async (id) => {
    const nuevaPassword = await avisos.pedirTexto("Ingrese la nueva contraseña:", { aceptar: "Restablecer", tipo: "password" });
    if (!nuevaPassword) return;
    try {
      await api.put(`/api/auth/resetear-password/${id}`, { nuevaPassword });
      avisos.exito("Password restablecida correctamente");
    } catch {
      avisos.error("Error al restablecer password");
    }
  };

  const cambiarMiPassword = async (data) => {
    try {
      await api.put("/api/auth/cambiar-password", { usuario: usuarioActual, passwordActual: data.passwordActual, nuevaPassword: data.nuevaPassword });
      avisos.exito("Contraseña actualizada correctamente");
      setMostrarCambioPassword(false);
    } catch (err) {
      avisos.error(err.response?.data?.msg || "Error al cambiar contraseña");
    }
  };

  return {
    usuarioActual, rol, usuariosPagina, filtroBusqueda, setFiltroBusqueda, paginaActual, setPaginaActual, totalPaginas,
    mostrarFormulario, setMostrarFormulario, mostrarCambioPassword, setMostrarCambioPassword, usuarioEditando,
    guardarUsuario, editarUsuario, cerrarFormulario, eliminarUsuario, toggleActivo, resetearPassword, cambiarMiPassword
  };
}
