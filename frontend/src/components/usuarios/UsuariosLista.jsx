import { ToggleLeft, ToggleRight } from "lucide-react";
import { esAdmin, USUARIO_ADMIN } from "../../utils/roles";
import UsuarioAcciones from "./UsuarioAcciones";

const fecha = (f) => (f ? new Date(f).toLocaleDateString("es-CL") : "-");
const RolBadge = ({ rol }) => <span className={`badge ${esAdmin(rol) ? "badge-primary" : "badge-info"}`}>{rol}</span>;

// Botón Activo/Inactivo (el administrador principal siempre está activo y no se puede cambiar). `tarjeta` = versión del celular.
function BotonEstado({ u, onToggle, tarjeta }) {
  if (u.usuario === USUARIO_ADMIN) return <span className="badge badge-success">Activo</span>;
  const Icono = u.activo ? ToggleRight : ToggleLeft;
  return (
    <button className="table-btn" onClick={() => onToggle(u.id, u.activo)}
      style={{ background: u.activo ? "var(--success-light)" : "var(--danger-light)", color: u.activo ? "var(--success)" : "var(--danger)", ...(tarjeta ? { flex: 1, justifyContent: "center", minWidth: "80px" } : {}) }}>
      <Icono size={tarjeta ? 14 : 18} />
      {u.activo ? "Activo" : "Inactivo"}
    </button>
  );
}

// Lista de usuarios: tabla en escritorio y tarjetas en el celular.
export default function UsuariosLista({ usuarios, onEditar, onResetearPassword, onEliminar, onToggle }) {
  const acciones = (u) => <UsuarioAcciones usuario={u} onEditar={onEditar} onResetearPassword={onResetearPassword} onEliminar={onEliminar} />;
  return (
    <>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Nombre</th><th>Usuario</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Fecha Creación</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td data-label="ID">{u.id}</td>
                <td data-label="Nombre">{u.nombre || "-"}</td>
                <td data-label="Usuario"><strong>{u.usuario}</strong></td>
                <td data-label="Correo" style={{ textTransform: "none" }}>{u.email || "-"}</td>
                <td data-label="Rol"><RolBadge rol={u.rol} /></td>
                <td data-label="Estado"><BotonEstado u={u} onToggle={onToggle} /></td>
                <td data-label="Fecha">{fecha(u.fecha_creacion)}</td>
                <td data-label="Acciones">{acciones(u)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="cards-table">
        {usuarios.map((u) => (
          <div key={u.id} className="data-card">
            <div className="data-card-header">
              <strong>{u.usuario}</strong>
              <RolBadge rol={u.rol} />
            </div>
            <div className="data-card-row"><span className="data-card-label">Nombre</span><span className="data-card-value">{u.nombre || "-"}</span></div>
            <div className="data-card-row"><span className="data-card-label">Correo</span><span className="data-card-value" style={{ textTransform: "none" }}>{u.email || "-"}</span></div>
            <div className="data-card-row">
              <span className="data-card-label">Estado</span>
              <span className="data-card-value" style={{ color: u.activo ? "var(--success)" : "var(--danger)", fontWeight: 600 }}>{u.activo ? "Activo" : "Inactivo"}</span>
            </div>
            <div className="data-card-row"><span className="data-card-label">Creado</span><span className="data-card-value">{fecha(u.fecha_creacion)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginTop: "12px" }}>
              <BotonEstado u={u} onToggle={onToggle} tarjeta />
              {acciones(u)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
