import { useNavigate } from "react-router-dom";
import { Home as HomeIcon, LogOut } from "lucide-react";
import { cerrarSesion } from "../utils/helpers";
import { MENU_MODULOS, estiloBotonMenu, estiloBotonSalir } from "../utils/menuModulos";
import BotonMenu from "../components/comunes/BotonMenu";
import CalendarioInicio from "../components/inicio/CalendarioInicio";
import ValorUF from "../components/inicio/ValorUF";

// Tarjetas de la pantalla de inicio: los módulos del menú (utils/menuModulos.js) que llevan descripción: nombre, icono, color y color suave del círculo.
const tarjetas = MENU_MODULOS.filter((m) => m.desc);
const usuarios = MENU_MODULOS.find((m) => m.path === "/usuarios");   // botón «Usuarios» del encabezado, igual al de las demás pantallas

function Home() {
  const navigate = useNavigate();

  return (
    <div className="container" style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <div className="header" style={{ background: 'var(--gradient)', padding: '20px 32px' }}>
        <div className="header-left" style={{ flexBasis: 'auto' }}>
          <h1 style={{ color: 'white' }}><HomeIcon size={28} /> HLS Soluciones</h1>
          <ValorUF />
        </div>
        <div className="nav-buttons">
          <BotonMenu Icono={usuarios.Icono} texto={usuarios.label} onClick={() => navigate(usuarios.path)} estilo={estiloBotonMenu(usuarios)} />
          <BotonMenu Icono={LogOut} texto="Cerrar Sesión" onClick={cerrarSesion} estilo={estiloBotonSalir()} />
        </div>
      </div>

      <div className="home-layout">
      <CalendarioInicio />
      <div className="home-grid">
        {tarjetas.map((item) => (
          <div
            key={item.path}
            onClick={() => navigate(item.path)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter") navigate(item.path); }}
            style={{
              background: 'white',
              borderRadius: '12px',
              boxShadow: 'var(--shadow)',
              padding: '16px 14px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'center',
              borderTop: `3px solid ${item.color}`
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow)';
            }}
          >
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              background: item.fondo,
              color: item.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <item.Icono size={22} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1rem', color: 'var(--text)' }}>{item.label}</h2>
              <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.76rem', lineHeight: 1.3 }}>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

export default Home;
