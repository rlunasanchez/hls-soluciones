import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/mantenedor.css";
import { Contact } from "lucide-react";
import api from "../services/api";
import HeaderModulo from "../components/comunes/HeaderModulo";
import BarraFiltros from "../components/comunes/BarraFiltros";
import { upperInput } from "../utils/helpers";
import ContactoFormulario from "../components/contactos/ContactoFormulario";
import ContactoTabla from "../components/contactos/ContactoTabla";
import ContactoCard from "../components/contactos/ContactoCard";
import useContactosListado from "../hooks/useContactosListado";
import useAvisos from "../hooks/useAvisos";

function Contactos() {
  const avisos = useAvisos();
  const navigate = useNavigate();
  const {
    contactos, loading, recargar, totalPaginas, paginaActual, setPaginaActual, filtroNombre, setFiltroNombre
  } = useContactosListado();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [contactoEditando, setContactoEditando] = useState(null);
  const [soloLectura, setSoloLectura] = useState(false);

  const editarContacto = (c) => {
    setContactoEditando(c);
    setSoloLectura(false);
    setMostrarFormulario(true);
  };

  const verContacto = (c) => {
    setContactoEditando(c);
    setSoloLectura(true);
    setMostrarFormulario(true);
  };

  const nuevoContacto = () => {
    setContactoEditando(null);
    setSoloLectura(false);
    setMostrarFormulario(true);
  };

  const eliminarContacto = async (id) => {
    if (!(await avisos.confirmar("¿Eliminar este contacto?", { aceptar: "Eliminar", peligro: true }))) return;
    try {
      try {
        await api.delete(`/api/contactos/${id}`);
      } catch (err) {
        // Vinculado a clientes: se muestra cuáles y se pide confirmar antes de quitárselo a todos
        if (err.response?.status !== 409) throw err;
        const lista = err.response.data.clientes.map((c) => `• ${c.codigo} ${c.razon_social}`).join("\n");
        if (!(await avisos.confirmar(`Este contacto está vinculado a ${err.response.data.clientes.length} cliente(s):\n\n${lista}\n\nSi lo eliminas, desaparece de todos ellos. ¿Eliminar de todos modos?`, { aceptar: "Eliminar", peligro: true }))) return;
        await api.delete(`/api/contactos/${id}?forzar=1`);
      }
      recargar();
    } catch (err) {
      avisos.error("Error al eliminar");
    }
  };

  const guardarContacto = async (payload, id, mantener = false) => {
    try {
      if (id) {
        await api.put(`/api/contactos/${id}`, payload);
      } else {
        await api.post("/api/contactos", payload);
      }
      if (mantener && id) {
        const res = await api.get(`/api/contactos/${id}`);
        setContactoEditando(res.data);
        recargar();
      } else {
        setMostrarFormulario(false);
        setContactoEditando(null);
        setSoloLectura(false);
        navigate('/contactos', { replace: true });
        recargar();
      }
    } catch (err) {
      const msg = err.response?.data?.msg;
      avisos.error(msg || "Error al guardar");
    }
  };

  if (mostrarFormulario) {
    return (
      <div className="container">
        <ContactoFormulario
          contactoEditando={contactoEditando}
          onCancel={() => {
            setMostrarFormulario(false);
            setContactoEditando(null);
            setSoloLectura(false);
            navigate('/contactos', { replace: true });
          }}
          onSave={guardarContacto}
          readOnly={soloLectura}
        />
      </div>
    );
  }

  return (
    <div className="container">
      <HeaderModulo titulo="Mantenedor de Contactos" Icono={Contact} />

      <BarraFiltros
        acciones={[{ texto: "Nuevo Contacto", onClick: nuevoContacto }]}
        campos={[{ valor: filtroNombre, onChange: setFiltroNombre, placeholder: "Nombre", transformar: upperInput }]}
        onLimpiar={() => { setFiltroNombre(""); }}
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        onPageChange={setPaginaActual}
      />

      {loading ? (
        <div className="empty-state">
          <Contact size={48} />
          <p>Cargando contactos...</p>
        </div>
      ) : (
        <>
          <ContactoTabla
            contactos={contactos}
            onVer={verContacto}
            onEditar={editarContacto}
            onEliminar={eliminarContacto}
          />

          <div className="cards-table">
            {contactos.map((c) => (
              <ContactoCard key={c.id} contacto={c} onVer={verContacto} onEditar={editarContacto} onEliminar={eliminarContacto} />
            ))}
          </div>

          {!loading && contactos.length === 0 && (
            <div className="empty-state">
              <Contact size={48} />
              <p>No hay contactos que coincidan con la búsqueda</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Contactos;
