import { Package } from "lucide-react";
import PaginaMantenedor from "../components/comunes/PaginaMantenedor";
import ListaRegistros from "../components/comunes/ListaRegistros";
import EquipoFormulario from "../components/equipos/EquipoFormulario";
import { COLUMNAS_EQUIPOS, TARJETA_EQUIPO, TEXTOS_EQUIPOS } from "../components/equipos/configEquipos";
import useEquiposListado from "../hooks/useEquiposListado";
import useMantenedor from "../hooks/useMantenedor";
import { parseToken } from "../utils/helpers";
import { esAdmin } from "../utils/roles";

function Equipos() {
  const { equipos, loading, fetchEquipos, totalPaginas, totalEquipos, paginaActual, setPaginaActual, filtroModelo, setFiltroModelo } = useEquiposListado();
  const m = useMantenedor({ ruta: "/api/equipos", pantalla: "/equipos", recargar: fetchEquipos, textos: TEXTOS_EQUIPOS });

  if (m.mostrarFormulario) {
    return (
      <div className="container">
        <EquipoFormulario equipoEditando={m.editando} onCancel={m.cerrar} onSave={m.guardar} readOnly={m.soloLectura} />
      </div>
    );
  }

  return (
    <PaginaMantenedor
      titulo="Mantenedor de Equipos" Icono={Package} plural="equipos" textoNuevo="Nuevo Equipo" onNuevo={m.nuevo}
      filtro={{ valor: filtroModelo, cambiar: setFiltroModelo, placeholder: "Modelo" }}
      paginaActual={paginaActual} totalPaginas={totalPaginas} onPageChange={setPaginaActual}
      loading={loading} vacio={totalEquipos === 0}
    >
      <ListaRegistros columnas={COLUMNAS_EQUIPOS} tarjeta={TARJETA_EQUIPO} filas={equipos} onVer={m.ver} onEditar={m.editar} onEliminar={m.eliminar} puedeEliminar={esAdmin(parseToken().rol)} />
    </PaginaMantenedor>
  );
}

export default Equipos;
