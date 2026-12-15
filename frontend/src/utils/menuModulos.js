import { Home, Users, Contact, MapPin, Package, ClipboardList, FileText, FileSpreadsheet, ShoppingCart, UserCog } from "lucide-react";

// Menú superior del sistema: un solo lugar con las pantallas, su orden, icono y color. Cada pantalla muestra
// todas menos la propia (HeaderModulo). Al agregar un módulo nuevo basta sumarlo aquí. `fondo` (color suave del círculo) y `desc`
// son los de la tarjeta de la pantalla de inicio (Home.jsx): solo los módulos que tienen tarjeta los llevan.
export const MENU_MODULOS = [
  { label: "Inicio", path: "/home", Icono: Home, color: "var(--gradient)", grupo: "otros" },
  { label: "Clientes", path: "/clientes", Icono: Users, color: "var(--primary)", grupo: "mantenedor", fondo: "var(--primary-light)", desc: "Mantenedor de clientes" },
  { label: "Contactos", path: "/contactos", Icono: Contact, color: "var(--info)", grupo: "mantenedor", fondo: "var(--info-light)", desc: "Mantenedor de contactos" },
  { label: "Direcciones", path: "/direcciones", Icono: MapPin, color: "var(--cyan)", grupo: "mantenedor", fondo: "var(--cyan-bg)", desc: "Mantenedor de direcciones" },
  { label: "Equipos", path: "/equipos", Icono: Package, color: "var(--success)", grupo: "mantenedor", fondo: "var(--success-light)", desc: "Mantenedor de equipos técnicos" },
  { label: "Orden de Trabajo", path: "/orden-trabajo", Icono: ClipboardList, color: "var(--warning)", grupo: "documento", fondo: "var(--warning-light)", desc: "Crear y gestionar órdenes de trabajo" },
  { label: "Informes Técnicos", path: "/informes", Icono: FileText, color: "var(--orange-dark)", grupo: "documento", fondo: "var(--orange-bg)", desc: "Mantenedor de informes técnicos" },
  { label: "Cotizaciones", path: "/cotizaciones", Icono: FileSpreadsheet, color: "var(--pink)", grupo: "documento", fondo: "var(--pink-bg)", desc: "Mantenedor de cotizaciones" },
  { label: "Orden de Compra", path: "/orden-compra", Icono: ShoppingCart, color: "var(--blue-dark)", grupo: "documento", fondo: "var(--sky-bg)", desc: "Gestión de órdenes de compra" },
  { label: "Usuarios", path: "/usuarios", Icono: UserCog, color: "var(--teal)", grupo: "otros" }
];

// Estilo de los botones del menú superior (HeaderModulo). Cambiar esta línea prueba otra forma (v2.300):
//   "modulo"  cada botón con el color de su módulo (el de siempre)
//   "vidrio"  fondo blanco translúcido (como «Cerrar Sesión») y solo el ícono en un circulito del color del módulo
//   "blanco"  pastilla blanca con el ícono y el texto del color del módulo
//   "grupos"  tres colores: mantenedores, documentos y el resto (Inicio, Usuarios)
//   "apagado" color de cada módulo pero atenuado; a todo color al pasar el cursor
//   "plano"   un solo azul del sistema con borde claro (mismo borde de "vidrio")
// Las tarjetas del inicio no dependen de esto: siempre usan el color de su módulo.
export const ESTILO_BOTONES_MENU = "vidrio";

const COLOR_GRUPO = { mantenedor: "var(--cyan)", documento: "var(--orange-dark)", otros: "var(--info)" };
const TRANSLUCIDO = "rgba(255,255,255,0.2)";
const BORDE_CLARO = "1px solid rgba(255,255,255,0.55)";
// El color del módulo «Inicio» es un degradado: no sirve como color de texto, ahí se usa el azul del sistema.
const colorTexto = (m) => (String(m.color).includes("gradient") ? "var(--primary)" : m.color);

// { boton: estilo del botón, circulo: estilo del círculo del ícono (o null), clase: clase extra (o "") } de un módulo del menú.
export const estiloBotonMenu = (modulo, estilo = ESTILO_BOTONES_MENU) => {
  const blanco = { color: "white" };
  switch (estilo) {
    case "vidrio": return { boton: { background: TRANSLUCIDO, border: BORDE_CLARO, ...blanco }, circulo: { background: modulo.color, display: "inline-flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: "50%" }, clase: "" };
    case "blanco": return { boton: { background: "var(--white)", color: colorTexto(modulo) }, circulo: null, clase: "" };
    case "grupos": return { boton: { background: COLOR_GRUPO[modulo.grupo] || modulo.color, ...blanco }, circulo: null, clase: "" };
    case "apagado": return { boton: { background: modulo.color, ...blanco }, circulo: null, clase: "btn-menu-apagado" };
    case "plano": return { boton: { background: "var(--primary)", border: BORDE_CLARO, ...blanco }, circulo: null, clase: "" };
    default: return { boton: { background: modulo.color, ...blanco }, circulo: null, clase: "" };
  }
};

// Botón «Cerrar Sesión»: no es un módulo, pero con el estilo "vidrio" se ve igual que los del menú (fondo translúcido, borde claro y el ícono en un
// círculo, aquí rojo `--danger`); con los demás estilos conserva su aspecto de siempre (translúcido, sin borde).
const SALIR = { color: "var(--danger)", grupo: "otros" };
export const estiloBotonSalir = (estilo = ESTILO_BOTONES_MENU) => (
  estilo === "vidrio"
    ? estiloBotonMenu(SALIR, estilo)
    : { boton: { background: TRANSLUCIDO, color: "white" }, circulo: null, clase: "" }
);
