// Lo propio del mantenedor de Equipos para el listado estándar (ver components/comunes/ListaRegistros.jsx y hooks/useMantenedor.js).
export const COLUMNAS_EQUIPOS = [
  { titulo: "Equipo", valor: (e) => e.equipo },
  { titulo: "Marca", valor: (e) => e.marca, fila: false },
  { titulo: "Modelo", valor: (e) => e.modelo, fila: false },
];
export const TARJETA_EQUIPO = { titulo: (e) => e.equipo, insignia: (e) => `${e.marca || ""} ${e.modelo || ""}` };
export const TEXTOS_EQUIPOS = { confirmarEliminar: "¿Eliminar este equipo?" };   // un equipo no se vincula a clientes: no hay confirmación por vínculos
