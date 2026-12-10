import { Contact } from "lucide-react";
import PaginaMantenedor from "../components/comunes/PaginaMantenedor";
import ListaRegistros from "../components/comunes/ListaRegistros";
import ContactoFormulario from "../components/contactos/ContactoFormulario";
import { COLUMNAS_CONTACTOS, TARJETA_CONTACTO, TEXTOS_CONTACTOS } from "../components/contactos/configContactos";
import useContactosListado from "../hooks/useContactosListado";
import useMantenedor from "../hooks/useMantenedor";

function Contactos() {
  const { contactos, loading, recargar, totalPaginas, paginaActual, setPaginaActual, filtroNombre, setFiltroNombre } = useContactosListado();
  const m = useMantenedor({ ruta: "/api/contactos", pantalla: "/contactos", recargar, textos: TEXTOS_CONTACTOS });

  if (m.mostrarFormulario) {
    return (
      <div className="container">
        <ContactoFormulario contactoEditando={m.editando} onCancel={m.cerrar} onSave={m.guardar} readOnly={m.soloLectura} />
      </div>
    );
  }

  return (
    <PaginaMantenedor
      titulo="Mantenedor de Contactos" Icono={Contact} plural="contactos" textoNuevo="Nuevo Contacto" onNuevo={m.nuevo}
      filtro={{ valor: filtroNombre, cambiar: setFiltroNombre, placeholder: "Nombre" }}
      paginaActual={paginaActual} totalPaginas={totalPaginas} onPageChange={setPaginaActual}
      loading={loading} vacio={contactos.length === 0}
    >
      <ListaRegistros columnas={COLUMNAS_CONTACTOS} tarjeta={TARJETA_CONTACTO} filas={contactos} onVer={m.ver} onEditar={m.editar} onEliminar={m.eliminar} />
    </PaginaMantenedor>
  );
}

export default Contactos;
