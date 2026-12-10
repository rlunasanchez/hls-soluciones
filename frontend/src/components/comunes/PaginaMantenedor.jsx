import "../../styles/mantenedor.css";
import HeaderModulo from "./HeaderModulo";
import BarraFiltros from "./BarraFiltros";
import { upperInput } from "../../utils/helpers";

// Vista de listado estándar de un mantenedor (Contactos, Direcciones, Equipos): encabezado, barra de filtros con un campo y «Nuevo…»,
// estado «cargando» y «sin resultados». Lo de adentro (la tabla y las tarjetas) llega como `children`.
//  - plural: «contactos» (para «Cargando contactos…»); filtro: { valor, cambiar, placeholder }.
function PaginaMantenedor({ titulo, Icono, plural, textoNuevo, onNuevo, filtro, paginaActual, totalPaginas, onPageChange, loading, vacio, children }) {
  return (
    <div className="container">
      <HeaderModulo titulo={titulo} Icono={Icono} />

      <BarraFiltros
        acciones={[{ texto: textoNuevo, onClick: onNuevo }]}
        campos={[{ valor: filtro.valor, onChange: filtro.cambiar, placeholder: filtro.placeholder, transformar: upperInput }]}
        onLimpiar={() => filtro.cambiar("")}
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        onPageChange={onPageChange}
      />

      {loading ? (
        <div className="empty-state">
          <Icono size={48} />
          <p>Cargando {plural}...</p>
        </div>
      ) : (
        <>
          {children}
          {vacio && (
            <div className="empty-state">
              <Icono size={48} />
              <p>No hay {plural} que coincidan con la búsqueda</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default PaginaMantenedor;
