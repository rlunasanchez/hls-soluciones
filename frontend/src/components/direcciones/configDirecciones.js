// Lo propio del mantenedor de Direcciones para el listado estándar (ver components/comunes/ListaRegistros.jsx y hooks/useMantenedor.js).
export const COLUMNAS_DIRECCIONES = [
  { titulo: "Dirección", valor: (d) => d.direccion },
  { titulo: "Ciudad", valor: (d) => d.ciudad },
  { titulo: "Comuna", valor: (d) => d.comuna, fila: false },
];
export const TARJETA_DIRECCION = { titulo: (d) => d.direccion, insignia: (d) => d.comuna };
export const TEXTOS_DIRECCIONES = {
  confirmarEliminar: "¿Eliminar esta dirección?",
  vinculado: (cantidad, lista) => `Esta dirección está vinculada a ${cantidad} cliente(s):\n\n${lista}\n\nSi la eliminas, desaparece de todos ellos. ¿Eliminar de todos modos?`,
};
