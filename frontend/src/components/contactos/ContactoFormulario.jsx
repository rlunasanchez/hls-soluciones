import { useState, useEffect } from "react";
import { Contact, X } from "lucide-react";
import { toUpper, upperInput, validarEmail } from "../../utils/helpers";
import useGuardar from "../../hooks/useGuardar";
import AccionesFicha from "../comunes/AccionesFicha";
import useAvisos from "../../hooks/useAvisos";
import { evitarEnvioConEnter } from "../../utils/teclado";

function ContactoFormulario({ contactoEditando, onCancel, onSave, readOnly = false }) {
  const avisos = useAvisos();
  const [nuevoContacto, setNuevoContacto] = useState({
    codigo: "", nombre: "", email: "", fono: "", cargo: ""
  });
  const [guardando, guardar] = useGuardar();

  useEffect(() => {
    if (contactoEditando) {
      setNuevoContacto({
        codigo: contactoEditando.codigo || "",
        nombre: toUpper(contactoEditando.nombre),
        email: contactoEditando.email || "",
        fono: contactoEditando.fono || "",
        cargo: toUpper(contactoEditando.cargo)
      });
    }
  }, [contactoEditando]);

  const handleSubmit = (e, mantener = false) => {
    e.preventDefault();
    e.stopPropagation();
    if (guardando) return;
    if (nuevoContacto.nombre.trim().length < 3) {
      avisos.aviso("Ingrese el nombre completo del contacto (mínimo 3 caracteres).");
      return;
    }
    if (nuevoContacto.email.trim() && !validarEmail(nuevoContacto.email)) {
      avisos.aviso("Email inválido.");
      return;
    }
    guardar(() => onSave({ ...nuevoContacto }, contactoEditando?.id, mantener));
  };

  return (
    <div style={{ maxWidth: '740px', margin: '0 auto', padding: '20px' }}>
      <div className="ef-wrap">
        <div className="ef-head">
          <h2><Contact size={22} />{readOnly ? "Ver Contacto" : contactoEditando ? "Editar Contacto" : "Nuevo Contacto"}</h2>
          <button type="button" className="ef-head-close" onClick={onCancel}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} onKeyDown={evitarEnvioConEnter} className="ef-form">
          <div className="ef-s primary">
            <div className="ef-st primary">Datos del Contacto</div>
            <div className="ef-r2" style={{ marginTop: '8px' }}>
              <div className="ef-f">
                <label>Nombre *</label>
                <input value={nuevoContacto.nombre}
                  disabled={readOnly}
                  onChange={e => setNuevoContacto({ ...nuevoContacto, nombre: upperInput(e).replace(/[^A-ZÁÉÍÓÚÑ\s]/g, '') })} required />
              </div>
              <div className="ef-f">
                <label>Cargo</label>
                <input value={nuevoContacto.cargo}
                  disabled={readOnly}
                  onChange={e => setNuevoContacto({ ...nuevoContacto, cargo: upperInput(e).replace(/[^A-ZÁÉÍÓÚÑ\s]/g, '') })} />
              </div>
            </div>
            <div className="ef-r2" style={{ marginTop: '8px' }}>
              <div className="ef-f">
                <label>Email</label>
                <input type="email" value={nuevoContacto.email}
                  disabled={readOnly}
                  onChange={e => setNuevoContacto({ ...nuevoContacto, email: e.target.value })} />
              </div>
              <div className="ef-f">
                <label>Fono</label>
                <input value={nuevoContacto.fono}
                  disabled={readOnly}
                  onChange={e => setNuevoContacto({ ...nuevoContacto, fono: e.target.value.replace(/[^0-9+]/g, '') })} />
              </div>
            </div>
          </div>
          <AccionesFicha clase="ef" readOnly={readOnly} guardando={guardando} onCancelar={onCancel}
            textoSeguir={contactoEditando ? "Guardar" : null} onSeguir={(e) => handleSubmit(e, true)}
            textoGuardar="Guardar y salir" />
        </form>
      </div>
    </div>
  );
}

export default ContactoFormulario;
