// Lo propio del mantenedor de Contactos para el listado estándar (ver components/comunes/ListaRegistros.jsx y hooks/useMantenedor.js).
export const COLUMNAS_CONTACTOS = [
  { titulo: "Nombre", valor: (c) => c.nombre },
  { titulo: "Cargo", valor: (c) => c.cargo, fila: false },
  { titulo: "Email", valor: (c) => c.email, minuscula: true },
  { titulo: "Fono", valor: (c) => c.fono },
];
export const TARJETA_CONTACTO = { titulo: (c) => c.nombre, insignia: (c) => c.cargo };
export const TEXTOS_CONTACTOS = {
  confirmarEliminar: "¿Eliminar este contacto?",
  vinculado: (cantidad, lista) => `Este contacto está vinculado a ${cantidad} cliente(s):\n\n${lista}\n\nSi lo eliminas, desaparece de todos ellos. ¿Eliminar de todos modos?`,
};
