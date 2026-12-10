import { MapPin } from "lucide-react";
import PaginaMantenedor from "../components/comunes/PaginaMantenedor";
import ListaRegistros from "../components/comunes/ListaRegistros";
import DireccionFormulario from "../components/direcciones/DireccionFormulario";
import { COLUMNAS_DIRECCIONES, TARJETA_DIRECCION, TEXTOS_DIRECCIONES } from "../components/direcciones/configDirecciones";
import useDireccionesListado from "../hooks/useDireccionesListado";
import useMantenedor from "../hooks/useMantenedor";

function Direcciones() {
  const { direcciones, loading, recargar, totalPaginas, paginaActual, setPaginaActual, filtroDireccion, setFiltroDireccion } = useDireccionesListado();
  const m = useMantenedor({ ruta: "/api/direcciones", pantalla: "/direcciones", recargar, textos: TEXTOS_DIRECCIONES });

  if (m.mostrarFormulario) {
    return (
      <div className="container">
        <DireccionFormulario direccionEditando={m.editando} onCancel={m.cerrar} onSave={m.guardar} readOnly={m.soloLectura} />
      </div>
    );
  }

  return (
    <PaginaMantenedor
      titulo="Mantenedor de Direcciones" Icono={MapPin} plural="direcciones" textoNuevo="Nueva Dirección" onNuevo={m.nuevo}
      filtro={{ valor: filtroDireccion, cambiar: setFiltroDireccion, placeholder: "Dirección" }}
      paginaActual={paginaActual} totalPaginas={totalPaginas} onPageChange={setPaginaActual}
      loading={loading} vacio={direcciones.length === 0}
    >
      <ListaRegistros columnas={COLUMNAS_DIRECCIONES} tarjeta={TARJETA_DIRECCION} filas={direcciones} onVer={m.ver} onEditar={m.editar} onEliminar={m.eliminar} />
    </PaginaMantenedor>
  );
}

export default Direcciones;
