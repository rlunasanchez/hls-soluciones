import { useState } from "react";
import { Lock, Save, ArrowLeft, X } from "lucide-react";
import useAvisos from "../../hooks/useAvisos";
import "../../styles/usuarios.css";
import { evitarEnvioConEnter } from "../../utils/teclado";

function CambioPasswordForm({ onSave, onCancel }) {
  const avisos = useAvisos();
  const [cambioPassword, setCambioPassword] = useState({
    passwordActual: "",
    nuevaPassword: "",
    confirmarPassword: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cambioPassword.nuevaPassword !== cambioPassword.confirmarPassword) {
      avisos.aviso("Las contraseñas no coinciden");
      return;
    }
    onSave({
      passwordActual: cambioPassword.passwordActual,
      nuevaPassword: cambioPassword.nuevaPassword
    });
  };

  return (
    <>
    <div className="container">
      <div style={{ maxWidth: '500px', margin: '0 auto', padding: '20px' }}>
        <div className="uf-wrap">
          <div className="uf-head">
            <h2><Lock size={20} /> Cambiar Mi Contraseña</h2>
            <button type="button" className="uf-head-close" onClick={onCancel}><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} onKeyDown={evitarEnvioConEnter} className="uf-form">
            <div className="uf-s">
              <div className="uf-st">Cambio de Contraseña</div>
              <div className="uf-r2">
                <div className="uf-f">
                  <label>Actual</label>
                  <input type="password" value={cambioPassword.passwordActual}
                    onChange={e => setCambioPassword({...cambioPassword, passwordActual: e.target.value})} required />
                </div>
                <div className="uf-f">
                  <label>Nueva</label>
                  <input type="password" value={cambioPassword.nuevaPassword}
                    onChange={e => setCambioPassword({...cambioPassword, nuevaPassword: e.target.value})} required />
                </div>
              </div>
              <div className="uf-f" style={{ marginTop: '8px' }}>
                <label>Confirmar Nueva</label>
                <input type="password" value={cambioPassword.confirmarPassword}
                  onChange={e => setCambioPassword({...cambioPassword, confirmarPassword: e.target.value})} required />
              </div>
            </div>
            <div className="uf-sub">
              <button type="button" className="uf-btn-c" onClick={onCancel}><ArrowLeft size={16} /> Cancelar</button>
              <button type="submit" className="uf-btn-p"><Save size={16} /> Guardar</button>
            </div>
          </form>
        </div>
      </div>
    </div></>
  );
}

export default CambioPasswordForm;
