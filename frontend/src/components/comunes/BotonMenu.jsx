// Botón del encabezado (menú superior y «Cerrar Sesión»): el estilo lo calculan estiloBotonMenu / estiloBotonSalir (utils/menuModulos.js), así todos
// los botones del encabezado, en todas las pantallas, se ven igual.
function BotonMenu({ Icono, texto, onClick, estilo }) {
  const { boton, circulo, clase } = estilo;
  return (
    <button onClick={onClick} className={`logout-btn ${clase}`.trim()} style={boton}>
      {circulo ? <span style={circulo}><Icono size={12} color="white" /></span> : <Icono size={18} />}
      <span className="btn-label">{texto}</span>
    </button>
  );
}

export default BotonMenu;
