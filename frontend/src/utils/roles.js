// Roles del sistema y cuenta administradora: un solo lugar (el servidor tiene los mismos en backend/utils/roles.js).
export const ROLES = { ADMIN: "admin", TECNICO: "tecnico" };
export const ROLES_OPCIONES = [
  { valor: ROLES.TECNICO, etiqueta: "Técnico" },
  { valor: ROLES.ADMIN, etiqueta: "Administrador" },
];
// La cuenta principal: no se puede desactivar ni eliminar.
export const USUARIO_ADMIN = "admin";
// Solo muestra u oculta opciones; la seguridad real la aplica el servidor (adminOnly) en cada pedido.
export const esAdmin = (rol) => rol === ROLES.ADMIN;
