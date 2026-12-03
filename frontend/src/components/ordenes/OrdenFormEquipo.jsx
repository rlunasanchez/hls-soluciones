import { useState, useEffect } from "react";
import { Eye, PackagePlus, Pencil } from "lucide-react";
import EquipoFormulario from "../equipos/EquipoFormulario";
import { createPortal } from "react-dom";
import api from "../../services/api";
import "../../styles/mantenedor.css";
import { upperInput, toUpper } from "../../utils/helpers";

function OrdenFormEquipo({
  children,
  seleccionarEquipoPorModelo,
  nuevaOrden, setNuevaOrden,
  readOnly = false,
  busquedaModelo, setBusquedaModelo,
  mostrarDropdownModelo, setMostrarDropdownModelo,
  equiposModeloFiltrados,
  equipoModeloDropdownRef,
  equipoFijo = false,
  editingId = null,
  onRegistrarEquipo = null,
  equipoExistente = null,
  onEquipoCambiado = null
}) {
  const [mostrarDetalleEquipo, setMostrarDetalleEquipo] = useState(false);
  const [mostrarEditarEquipo, setMostrarEditarEquipo] = useState(false);
  const [equipoEnEdicion, setEquipoEnEdicion] = useState(null);
  // Equipo, Marca y Modelo solo se bloquean cuando el equipo viene del buscador o de una OT guardada, no
  // mientras se escribe a mano (un equipo existente sin marca ni modelo, o más corto que lo escrito, los trababa).
  const [equipoAMano, setEquipoAMano] = useState(false);
  useEffect(() => { setEquipoAMano(false); }, [nuevaOrden.numeroOrden]);
  const equipoBloqueado = readOnly || (!!equipoExistente && !equipoAMano);
  const escribirEquipo = (campo) => (e) => { setEquipoAMano(true); setNuevaOrden({ ...nuevaOrden, [campo]: upperInput(e) }); };

  const inputStyle = {
    width: '100%', padding: '2px 8px',
    border: '1.5px solid var(--border)', borderRadius: '6px', fontSize: '.82rem'
  };

  const equipoSnapshot = {
    codigo: "",
    equipo: nuevaOrden.equipo || "",
    marca: nuevaOrden.marca || "",
    modelo: nuevaOrden.modelo || "",
    serie: nuevaOrden.serie || ""
  };
  const hayDatosEquipo = !!(nuevaOrden.equipo || nuevaOrden.marca || nuevaOrden.modelo || nuevaOrden.serie);
  const abrirEditarEquipo = () => {
    if (!equipoExistente) return;
    setEquipoEnEdicion(equipoExistente);
    setMostrarEditarEquipo(true);
  };

  const handleGuardarEdicionEquipo = async (payload, id, mantener = false) => {
    try {
      await api.put(`/api/equipos/${id}`, payload);
      const res = await api.get(`/api/equipos/${id}`);
      if (onEquipoCambiado) onEquipoCambiado(res.data);
      setNuevaOrden(prev => ({
        ...prev,
        equipo: toUpper(res.data.equipo),
        marca: toUpper(res.data.marca),
        modelo: toUpper(res.data.modelo)
        // La serie es de cada OT (el mantenedor no la guarda): no se toca al editar el equipo
      }));
      if (mantener && id) {
        setEquipoEnEdicion(res.data);
      } else {
        setMostrarEditarEquipo(false);
        setEquipoEnEdicion(null);
      }
    } catch (err) {
      alert(err.response?.data?.msg || "Error al guardar el equipo.");
      // El formulario vuelve a lo guardado cuando el servidor rechaza los datos (equipo repetido)
      return err.response?.status === 400 ? "rechazado" : "error";
    }
  };

  return (
    <div className="of-sec primary">
      {equipoFijo && equipoExistente && (
        <div style={{
          flex: 1,
          background: '#DCFCE7', border: '1.5px solid var(--success)',
          padding: '2px 8px', borderRadius: 'var(--radius-sm)',
          display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap',
          marginBottom: '10px'
        }}>
          <span style={{ background: 'var(--success)', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600' }}>
            {equipoExistente.codigo || 'EQ-XXXX'}
          </span>
          <span style={{ fontWeight: '600', color: 'var(--text)', fontSize: '0.85rem' }}>
            {equipoExistente.equipo} {equipoExistente.marca} {equipoExistente.modelo}
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Serie: {equipoExistente.serie || 'N/A'}
          </span>
        </div>
      )}

      {equipoFijo && equipoExistente ? null : (
      <div className="of-r3" style={{ gap: '20px', marginBottom: '8px' }}>
        <div>
          <div ref={equipoModeloDropdownRef} style={{ position: 'relative' }}>
            <div>
              <input
                type="text"
                className="ot-search"
                placeholder="Buscar por Modelo"
                aria-label="Buscar por Modelo"
                value={busquedaModelo}
                onChange={(e) => {
                  setBusquedaModelo(upperInput(e));
                  setMostrarDropdownModelo(e.target.value.length >= 2);
                }}
                onFocus={() => {
                  if (busquedaModelo.length >= 2) setMostrarDropdownModelo(true);
                }}
                disabled={readOnly}
                style={{
                  width: '100%', padding: '2px 8px',
                  border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '.82rem',
                  background: equipoExistente ? '#E0F2FE' : 'white'
                }}
              />
            </div>

            {mostrarDropdownModelo && busquedaModelo.length >= 2 && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0,
                background: 'white', border: '2px solid var(--border)', borderTop: 'none',
                borderRadius: '0 0 8px 8px', maxHeight: '250px', overflow: 'auto',
                zIndex: 1000, boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
              }}>
                {equiposModeloFiltrados.length > 0 ? (
                  equiposModeloFiltrados.map((equipo) => (
                    <div key={equipo.id} onClick={() => { setEquipoAMano(false); seleccionarEquipoPorModelo(equipo); }}
                      style={{ padding: '2px 8px', cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--primary-light)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                    >
                      <div style={{ fontWeight: '600', color: 'var(--text)' }}>
                        {equipo.equipo} {equipo.marca} {equipo.modelo}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No se encontraron equipos con modelo "{busquedaModelo}"
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        {/* Botones del equipo (Registrar / Editar / Cambiar / Ver) y, al lado, Guía y Factura de la OT */}
        <div className="of-col-23" style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
        {!readOnly && onRegistrarEquipo && !equipoExistente && (
          <button
            type="button"
            onClick={() => onRegistrarEquipo()}
            title="Registrar este equipo en el mantenedor de Equipos si no existe"
            style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: 'var(--success)', color: 'white', border: 'none',
              padding: '2px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.75rem', whiteSpace: 'nowrap',
              flexShrink: 0, height: '24px', alignSelf: 'end'
            }}
          >
            <PackagePlus size={14} /> Registrar
          </button>
        )}
        {!readOnly && equipoExistente && (
          <button
            type="button"
            onClick={abrirEditarEquipo}
            title="Editar en el mantenedor el equipo con estos datos"
            style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: 'var(--warning)', color: 'white', border: 'none',
              padding: '2px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.75rem', whiteSpace: 'nowrap',
              flexShrink: 0, height: '24px', alignSelf: 'end'
            }}
          >
            <Pencil size={14} /> Editar
          </button>
        )}
        {!readOnly && equipoExistente && (
          <button
            type="button"
            className="btn-mini btn-mini--principal"
            style={{ alignSelf: 'end' }}
            onClick={() => {
              setNuevaOrden({ ...nuevaOrden, equipo: "", marca: "", modelo: "" });
              setBusquedaModelo("");
              setMostrarDropdownModelo(false);
            }}
            title="Quita el equipo para elegir otro. Al elegir uno del buscador la serie se borra; si escribes el equipo a mano se conserva."
          >
            Cambiar equipo
          </button>
        )}
        {readOnly && hayDatosEquipo && (
          <button
            type="button"
            onClick={() => setMostrarDetalleEquipo(true)}
            title="Ver datos del equipo"
            style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: '#0D9488', color: 'white', border: 'none',
              padding: '2px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.75rem', whiteSpace: 'nowrap',
              flexShrink: 0, height: '24px', alignSelf: 'end'
            }}
          >
            <Eye size={14} /> Ver
          </button>
        )}
        {['guia', 'factura'].map((clave) => (
          <input
            key={clave}
            type="text"
            className="ot-search"
            placeholder={clave === 'guia' ? 'Guía' : 'Factura'}
            aria-label={clave === 'guia' ? 'Guía' : 'Factura'}
            title={clave === 'guia' ? 'Guía de despacho' : 'Factura'}
            value={nuevaOrden[clave] || ''}
            onChange={(e) => setNuevaOrden({ ...nuevaOrden, [clave]: upperInput(e) })}
            disabled={readOnly}
            maxLength={30}
            style={{ flex: 1, minWidth: 0, padding: '2px 8px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '.82rem', background: 'white' }}
          />
        ))}
        </div>
      </div>
      )}

      {!readOnly && editingId && hayDatosEquipo && !equipoExistente && (
        <div style={{ fontSize: '.7rem', color: 'var(--text-muted)', margin: '-4px 0 6px' }}>
          Este equipo no está en el mantenedor. Si fue renombrado, búsquelo arriba por modelo; si es nuevo, use Registrar en Equipos.
        </div>
      )}

      <div className="of-r3" style={{ columnGap: '20px', rowGap: '6px', marginBottom: '20px' }}>
        <div className="of-f">
          <label>Equipo *</label>
          <input type="text" value={nuevaOrden.equipo}
            onChange={escribirEquipo("equipo")}
            disabled={equipoBloqueado}
            required style={inputStyle} />
        </div>
        <div className="of-f">
          <label>Marca *</label>
          <input type="text" value={nuevaOrden.marca}
            onChange={escribirEquipo("marca")}
            disabled={equipoBloqueado}
            required style={inputStyle} />
        </div>
        <div className="of-f">
          <label>Modelo *</label>
          <input type="text" value={nuevaOrden.modelo}
            onChange={escribirEquipo("modelo")}
            disabled={equipoBloqueado}
            required style={inputStyle} />
        </div>
        <div className="of-f">
          <label>Serie</label>
          <input type="text" value={nuevaOrden.serie}
            onChange={(e) => setNuevaOrden({...nuevaOrden, serie: upperInput(e)})}
            disabled={readOnly}
            style={inputStyle} />
        </div>
        <div className="of-f">
          <label>Nivel de Tinta</label>
          <select
            value={nuevaOrden.nivelTinta}
            onChange={(e) => setNuevaOrden({...nuevaOrden, nivelTinta: e.target.value})}
            disabled={readOnly}
            style={inputStyle}
          >
            <option value="">Seleccionar...</option>
            <option value="LLENO">Lleno</option>
            <option value="MEDIO">Medio</option>
            <option value="BAJO">Bajo</option>
          </select>
        </div>
        <div className="of-f">
          <label>Contador Páginas OUT</label>
          <input type="number" value={nuevaOrden.contadorPagOut}
            onChange={(e) => setNuevaOrden({...nuevaOrden, contadorPagOut: e.target.value})}
            disabled={readOnly}
            style={inputStyle} />
        </div>
      </div>

      {/* Modal Detalle Equipo (solo lectura) — portal fuera del form de la OT */}
      {mostrarDetalleEquipo && (equipoExistente || hayDatosEquipo) && createPortal(
        <div onSubmit={(e) => e.stopPropagation()} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}
        >
          <div style={{ maxHeight: '90vh', overflow: 'auto', width: '100%', maxWidth: '900px' }}>
            <EquipoFormulario
              equipoEditando={equipoExistente || equipoSnapshot}
              onSave={() => {}}
              onCancel={() => setMostrarDetalleEquipo(false)}
              readOnly
            />
          </div>
        </div>,
        document.body
      )}

      {/* Modal Editar Equipo (mantenedor desde la OT) — portal fuera del form de la OT */}
      {mostrarEditarEquipo && equipoEnEdicion && createPortal(
        <div onSubmit={(e) => e.stopPropagation()} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}
        >
          <div style={{ maxHeight: '90vh', overflow: 'auto', width: '100%', maxWidth: '900px' }}>
            <EquipoFormulario
              equipoEditando={equipoEnEdicion}
              onSave={handleGuardarEdicionEquipo}
              onCancel={() => { setMostrarEditarEquipo(false); setEquipoEnEdicion(null); }}
            />
          </div>
        </div>,
        document.body
      )}

      {/* Modal Nuevo Equipo (registrar en inventario desde la OT) */}
      {children}
    </div>
  );
}

export default OrdenFormEquipo;
