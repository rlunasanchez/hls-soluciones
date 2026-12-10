import useCampoRut from "../../hooks/useCampoRut";
import { upperInput } from "../../utils/helpers";

// Datos propios del cliente en la OT (nombre, RUT, fono, email) y su tipo. bloqueados: campos que
// coinciden con la ficha del cliente seleccionado y solo se cambian con "Editar".
// soloEmpresa (Orden de Compra): no hay selector Empresa/Persona; `etiqueta` es «Proveedor» en vez de «Cliente».
function OrdenDatosCliente({ nuevaOrden, setNuevaOrden, readOnly = false, esPersona = false, tieneCliente = false, bloqueados = {}, soloEmpresa = false, etiqueta = "Cliente" }) {

  const { rutError, alCambiar: handleRutChange, alSalir: handleRutBlur } = useCampoRut((rut) => setNuevaOrden((prev) => ({ ...prev, rut })));

  return (
  <div className="of-caja">
    <div className="of-caja-titulo" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      {`Datos del ${etiqueta.toLowerCase()}`}
      {/* Con un cliente elegido el tipo viene de su ficha; en una OT desde cero se elige acá. */}
      {!soloEmpresa && <select
        value={esPersona ? "PERSONA" : "EMPRESA"}
        disabled={readOnly || tieneCliente}
        style={{ padding: '0 6px', fontSize: '.75rem', height: '20px', border: '1.5px solid var(--border)', borderRadius: '6px', textTransform: 'none', letterSpacing: 'normal', fontWeight: 400, color: 'var(--text-secondary, var(--slate-600))' }}
        onChange={(e) => {
          const tipo = e.target.value;
          setNuevaOrden((prev) => ({
            ...prev,
            clienteTipo: tipo,
            // Una persona no tiene contacto: se limpian sus campos
            ...(tipo === "PERSONA" ? { contacto: "", fonoContacto: "", emailContacto: "", cargoContacto: "" } : {})
          }));
        }}
      >
        <option value="EMPRESA">Empresa</option>
        <option value="PERSONA">Persona</option>
      </select>}
    </div>
    <div className="of-form-grid" style={{ gridTemplateColumns: '2fr 1fr', marginBottom: '15px' }}>
      <div className="of-f">
        <label>{esPersona ? "Nombre *" : `${etiqueta} *`}</label>
        <input
          type="text"
          value={nuevaOrden.cliente}
          onChange={(e) => setNuevaOrden({...nuevaOrden, cliente: upperInput(e)})}
          disabled={readOnly || bloqueados.cliente}
          required
          style={{
            width: '100%',
            padding: '2px 8px',
            border: '1.5px solid var(--border)',
            borderRadius: '6px',
            fontSize: '.82rem'
          }}
        />
      </div>

      <div className="of-f" style={{ position: 'relative' }}>
        <label>RUT {rutError && <span style={{ position: 'absolute', right: 0, top: 0, whiteSpace: 'nowrap', color: 'var(--danger-strong)', fontSize: '.7rem', textTransform: 'none', letterSpacing: 'normal' }}>{rutError}</span>}</label>
        <input
          type="text"
          value={nuevaOrden.rut}
          onChange={handleRutChange}
          onBlur={handleRutBlur}
          disabled={readOnly || bloqueados.rut}
          style={{
            width: '100%',
            border: rutError ? '1px solid var(--danger-line)' : undefined,
            background: rutError ? 'var(--danger-bg)' : undefined
          }}
        />
      </div>
    </div>

    <div className="of-form-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 0 }}>
      <div className="of-f">
        <label>Fono Principal</label>
        <input
          type="tel"
          value={nuevaOrden.fonoPrincipal}
          onChange={(e) => setNuevaOrden({...nuevaOrden, fonoPrincipal: e.target.value.replace(/[^0-9+]/g, '')})}
          disabled={readOnly || bloqueados.fono}
          style={{
            width: '100%',
            padding: '2px 8px',
            border: '1.5px solid var(--border)',
            borderRadius: '6px',
            fontSize: '.82rem'
          }}
        />
      </div>

      <div className="of-f">
        <label>Email</label>
        <input
          type="email"
          value={nuevaOrden.email}
          onChange={(e) => setNuevaOrden({...nuevaOrden, email: e.target.value})}
          disabled={readOnly || bloqueados.email}
          style={{
            width: '100%',
            padding: '2px 8px',
            border: '1.5px solid var(--border)',
            borderRadius: '6px',
            fontSize: '.82rem'
          }}
        />
      </div>
    </div>
  </div>
  );
}

export default OrdenDatosCliente;
