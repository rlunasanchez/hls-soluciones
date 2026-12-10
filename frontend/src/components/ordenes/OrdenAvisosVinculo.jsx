import { Link2 } from "lucide-react";

const avisoDesvinculado = {
    display: 'inline-flex', alignItems: 'center', height: '24px', boxSizing: 'border-box',
    background: 'var(--warning-light)', color: 'var(--warning-text)', border: '1px solid color-mix(in srgb, var(--warning) 45%, white)',
    borderRadius: 'var(--radius-sm)', padding: '0 10px', fontSize: '.74rem', fontWeight: 600
  };

// Avisos «ya no está vinculado al cliente» del contacto y la dirección (la OT, la cotización o la orden de compra conservan su copia sin borrar
// nada) y el botón «Vincular al cliente» cuando ya están registrados en el catálogo.
function OrdenAvisosVinculo({ mostrar, readOnly, vinculando, vincularAlCliente, contactoDesvinculado, contactoRegistrado, direccionDesvinculada, direccionRegistrada }) {
  return (
    <>
      {/* La OT conserva su copia del contacto y la dirección; si ya no están vinculados al
          cliente (se quitaron de su ficha) se avisa, sin borrar nada. */}
      {mostrar && (contactoDesvinculado || direccionDesvinculada) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginBottom: '10px' }}>
          {contactoDesvinculado && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={avisoDesvinculado}>
                {!readOnly && contactoRegistrado === false
                  ? "⚠ Este contacto no está vinculado al cliente (primero Regístralo)"
                  : "⚠ Este contacto ya no está vinculado al cliente"}
              </span>
              {!readOnly && contactoRegistrado === true && (
                <button type="button" className="btn-mini btn-mini--success" disabled={vinculando}
                  onClick={() => vincularAlCliente("contactos")} title="Vincular este contacto a la ficha del cliente">
                  <Link2 size={14} /> Vincular al cliente
                </button>
              )}
            </div>
          )}
          {direccionDesvinculada && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={avisoDesvinculado}>
                {!readOnly && direccionRegistrada === false
                  ? "⚠ Esta dirección no está vinculada al cliente (primero Regístrala)"
                  : "⚠ Esta dirección ya no está vinculada al cliente"}
              </span>
              {!readOnly && direccionRegistrada === true && (
                <button type="button" className="btn-mini btn-mini--success" disabled={vinculando}
                  onClick={() => vincularAlCliente("direcciones")} title="Vincular esta dirección a la ficha del cliente">
                  <Link2 size={14} /> Vincular al cliente
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default OrdenAvisosVinculo;
