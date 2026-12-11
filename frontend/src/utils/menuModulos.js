import { Home, Users, Contact, MapPin, Package, ClipboardList, FileText, FileSpreadsheet, ShoppingCart, UserCog } from "lucide-react";

// Menú superior del sistema: un solo lugar con las pantallas, su orden, icono y color. Cada pantalla muestra
// todas menos la propia (HeaderModulo). Al agregar un módulo nuevo basta sumarlo aquí. `fondo` (color suave del círculo) y `desc`
// son los de la tarjeta de la pantalla de inicio (Home.jsx): solo los módulos que tienen tarjeta los llevan.
export const MENU_MODULOS = [
  { label: "Inicio", path: "/home", Icono: Home, color: "var(--gradient)" },
  { label: "Clientes", path: "/clientes", Icono: Users, color: "var(--primary)", fondo: "var(--primary-light)", desc: "Mantenedor de clientes" },
  { label: "Contactos", path: "/contactos", Icono: Contact, color: "var(--info)", fondo: "var(--info-light)", desc: "Mantenedor de contactos" },
  { label: "Direcciones", path: "/direcciones", Icono: MapPin, color: "var(--cyan)", fondo: "var(--cyan-bg)", desc: "Mantenedor de direcciones" },
  { label: "Equipos", path: "/equipos", Icono: Package, color: "var(--success)", fondo: "var(--success-light)", desc: "Mantenedor de equipos técnicos" },
  { label: "Orden de Trabajo", path: "/orden-trabajo", Icono: ClipboardList, color: "var(--warning)", fondo: "var(--warning-light)", desc: "Crear y gestionar órdenes de trabajo" },
  { label: "Informes Técnicos", path: "/informes", Icono: FileText, color: "var(--orange-dark)", fondo: "var(--orange-bg)", desc: "Mantenedor de informes técnicos" },
  { label: "Cotizaciones", path: "/cotizaciones", Icono: FileSpreadsheet, color: "var(--pink)", fondo: "var(--pink-bg)", desc: "Mantenedor de cotizaciones" },
  { label: "Orden de Compra", path: "/orden-compra", Icono: ShoppingCart, color: "var(--blue-dark)", fondo: "var(--sky-bg)", desc: "Gestión de órdenes de compra" },
  { label: "Usuarios", path: "/usuarios", Icono: UserCog, color: "var(--teal)" }
];

// Color de los botones del menú superior (HeaderModulo). true = todos con el color del botón «Inicio» (v2.298); false = cada módulo con
// su propio color (el valor actual desde la v2.299, el dueño pidió volver). Para probar el color único otra vez basta cambiar esta línea a true; las tarjetas del inicio no dependen de ella.
export const BOTONES_MENU_DE_UN_COLOR = false;
const COLOR_INICIO = MENU_MODULOS.find((m) => m.path === "/home")?.color;
export const colorBotonMenu = (modulo) => (BOTONES_MENU_DE_UN_COLOR && COLOR_INICIO ? COLOR_INICIO : modulo.color);
