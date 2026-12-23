import { useState } from "react";
import { Plus, Save, X } from "lucide-react";
import { validarEmail } from "../../utils/helpers";
import { ROLES, ROLES_OPCIONES } from "../../utils/roles";
import useAvisos from "../../hooks/useAvisos";
import "../../styles/usuarios.css";
import { evitarEnvioConEnter } from "../../utils/teclado";

function UsuarioFormulario({ usuarioEditando, onSave, onCancel }) {
  const avisos = useAvisos();
  const [nuevoUsuario, setNuevoUsuario] = useState({
    usuario: usuarioEditando?.usuario || "",
    nombre: usuarioEditando?.nombre || "",
    password: "",
    rol: usuarioEditando?.rol || ROLES.TECNICO,
    email: usuarioEditando?.email || ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (nuevoUsuario.email && !validarEmail(nuevoUsuario.email)) {
      avisos.aviso("Email inválido.");
      return;
    }
    onSave(nuevoUsuario, usuarioEditando?.id);
  };

  return (
    <>
    <div className="container">
      <div style={{ maxWidth: '520px', margin: '0 auto', padding: '20px' }}>
        <div className="uf-wrap">
          <div className="uf-head">
            <h2><Plus size={20} /> {usuarioEditando ? "Editar Usuario" : "Crear Usuario"}</h2>
            <button type="button" className="uf-head-close" onClick={onCancel}><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} onKeyDown={evitarEnvioConEnter} className="uf-form" noValidate>
            <div className="uf-s">
              <div className="uf-st">Datos del Usuario</div>
              <div className="uf-f">
                <label>Nombre</label>
                <input placeholder="Nombre y apellido" value={nuevoUsuario.nombre}
                  onChange={e => setNuevoUsuario({...nuevoUsuario, nombre: e.target.value})} required />
              </div>
              <div className="uf-r2" style={{ marginTop: '8px' }}>
                <div className="uf-f">
                  <label>Usuario</label>
                  <input placeholder="Nombre de usuario" value={nuevoUsuario.usuario}
                    onChange={e => setNuevoUsuario({...nuevoUsuario, usuario: e.target.value})} required />
                </div>
                <div className="uf-f">
                  <label>Correo</label>
                  <input type="email" placeholder="correo@ejemplo.com" value={nuevoUsuario.email}
                    onChange={e => setNuevoUsuario({...nuevoUsuario, email: e.target.value})} />
                </div>
              </div>
              {!usuarioEditando && (
                <div className="uf-r2" style={{ marginTop: '8px' }}>
                  <div className="uf-f">
                    <label>Contraseña</label>
                    <input type="password" placeholder="Contraseña" value={nuevoUsuario.password}
                      onChange={e => setNuevoUsuario({...nuevoUsuario, password: e.target.value})} required />
                  </div>
                  <div className="uf-f">
                    <label>Rol</label>
                    <select value={nuevoUsuario.rol} onChange={e => setNuevoUsuario({...nuevoUsuario, rol: e.target.value})}>
                      {ROLES_OPCIONES.map(({ valor, etiqueta }) => <option key={valor} value={valor}>{etiqueta}</option>)}
                    </select>
                  </div>
                </div>
              )}
              {usuarioEditando && (
                <div className="uf-f" style={{ marginTop: '8px' }}>
                  <label>Rol</label>
                  <select value={nuevoUsuario.rol} onChange={e => setNuevoUsuario({...nuevoUsuario, rol: e.target.value})}>
                      {ROLES_OPCIONES.map(({ valor, etiqueta }) => <option key={valor} value={valor}>{etiqueta}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div className="uf-sub">
              <button type="button" className="uf-btn-c" onClick={onCancel}><X size={16} /> Cancelar</button>
              <button type="submit" className="uf-btn-p"><Save size={16} /> {usuarioEditando ? "Actualizar" : "Crear Usuario"}</button>
            </div>
          </form>
        </div>
      </div>
    </div></>
  );
}

export default UsuarioFormulario;
