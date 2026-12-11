// Validación de una nota de la agenda del inicio (mismo archivo en `main` y `deploy/cloud`, sin SQL). Devuelve { datos } con los
// valores limpios o { error } con el mensaje para el usuario. El detalle (`texto`) es opcional; la hora, vacía o HH:MM; `compartida` (0/1) dice si todos los usuarios ven la nota.
export const MAX_TITULO = 100;
export const MAX_DETALLE = 1000;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const comoTexto = (v) => (typeof v === "string" ? v : "");

export function validarApunte(cuerpo) {
  const titulo = comoTexto(cuerpo?.titulo).trim();
  const texto = comoTexto(cuerpo?.texto).trim();
  const hora = cuerpo?.hora ? String(cuerpo.hora).slice(0, 5) : null;
  if (titulo.length < 1 || titulo.length > MAX_TITULO) return { error: `El título debe tener entre 1 y ${MAX_TITULO} caracteres` };
  if (texto.length > MAX_DETALLE) return { error: `El detalle no puede pasar de ${MAX_DETALLE} caracteres` };
  if (hora !== null && !HORA.test(hora)) return { error: "La hora no es válida (use HH:MM)" };
  const compartida = cuerpo?.compartida === true || cuerpo?.compartida === 1 || cuerpo?.compartida === "1" ? 1 : 0;
  return { datos: { titulo, texto, hora, compartida } };
}
