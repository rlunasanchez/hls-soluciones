import { useState } from "react";
import { Plus, Save, X } from "lucide-react";
import { validarEmail } from "../../utils/helpers";
import { ROLES, ROLES_OPCIONES } from "../../utils/roles";
import useAvisos from "../../hooks/useAvisos";

const ufCss = `.uf-wrap{background:white;border-radius:16px;box-shadow:var(--shadow-lg);overflow:hidden}
.uf-head{background:var(--gradient);padding:16px 20px;display:flex;align-items:center;justify-content:space-between}
.uf-head h2{color:white;margin:0;display:flex;align-items:center;gap:10px;font-size:17px;font-weight:600}
.uf-head-close{background:rgba(255,255,255,0.2);border:none;border-radius:8px;padding:7px;cursor:pointer;color:white;display:flex}
.uf-form{padding:16px;display:grid;gap:12px}
.uf-s{padding:12px;border-radius:10px;background:var(--primary-light)}
.uf-st{font-size:13px;font-weight:600;color:var(--primary);margin-bottom:10px}
.uf-r2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.uf-f{display:flex;flex-direction:column;gap:2px}
.uf-f label{font-size:10px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:.3px}
.uf-f input,.uf-f select{padding:2px 8px;font-size:.82rem;border:1.5px solid var(--border);border-radius:6px;background:white;transition:border-color .15s}
.uf-f input:focus,.uf-f select:focus{outline:none;border-color:var(--primary);box-shadow:0 0 0 2px rgba(12,74,140,.15)}
.uf-sub{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:2px}
.uf-btn-p{padding:4px 12px;font-size:.78rem;background:var(--primary);color:white;border:none;border-radius:6px;cursor:pointer;font-weight:600;display:flex;align-items:center;gap:5px}
.uf-btn-c{padding:4px 12px;font-size:.78rem;background:var(--surface-soft);color:var(--slate-700);border:1px solid var(--border);border-radius:6px;cursor:pointer;font-weight:600;display:flex;align-items:center;gap:5px;transition:all .2s}
.uf-btn-c:hover{background:var(--border)}
@media(max-width:768px){.uf-r2{grid-template-columns:1fr}.uf-form{padding:12px;gap:10px}.uf-f input,.uf-f select{padding:10px 12px;font-size:.9rem;min-height:44px}.uf-sub{flex-direction:column}.uf-sub button{width:100%;justify-content:center}}`;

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
    <><style>{ufCss}</style>
    <div className="container">
      <div style={{ maxWidth: '520px', margin: '0 auto', padding: '20px' }}>
        <div className="uf-wrap">
          <div className="uf-head">
            <h2><Plus size={20} /> {usuarioEditando ? "Editar Usuario" : "Crear Usuario"}</h2>
            <button type="button" className="uf-head-close" onClick={onCancel}><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} className="uf-form" noValidate>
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
