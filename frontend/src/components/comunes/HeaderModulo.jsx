import { useNavigate, useLocation } from "react-router-dom";
import { LogOut } from "lucide-react";
import { MENU_MODULOS, estiloBotonMenu, estiloBotonSalir } from "../../utils/menuModulos";
import BotonMenu from "./BotonMenu";
import { cerrarSesion } from "../../utils/helpers";

// Encabezado de todas las pantallas de módulo: título con su icono y el menú del sistema (utils/menuModulos.js)
// sin el botón de la pantalla actual, más Cerrar Sesión. Reemplaza a los siete Header* que había, todos iguales.
// `extra` (opcional): algo que va al final, después del botón Cerrar Sesión, p. ej. el valor de la UF en Cotizaciones.
function HeaderModulo({ titulo, Icono, extra = null, onLogout = cerrarSesion }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <div className="header" style={{ background: "var(--gradient)", padding: "20px 32px", flexDirection: "row", alignItems: "center", gap: "16px" }}>
      <div className="header-left">
        <h1 style={{ color: "white" }}><Icono size={28} /> {titulo}</h1>
      </div>
      <div className="nav-buttons" style={{ gap: "10px" }}>
        {MENU_MODULOS.filter((item) => item.path !== pathname).map((item) => (
          <BotonMenu key={item.path} Icono={item.Icono} texto={item.label} onClick={() => navigate(item.path)} estilo={estiloBotonMenu(item)} />
        ))}
        <BotonMenu Icono={LogOut} texto="Cerrar Sesión" onClick={onLogout} estilo={estiloBotonSalir()} />
        {extra}
      </div>
    </div>
  );
}

export default HeaderModulo;
