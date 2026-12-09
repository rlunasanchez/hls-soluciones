// Respuesta estándar cuando una ruta falla por un error inesperado: lo deja en el log del servidor y responde 500 sin mostrar detalles.
export const errorServidor = (res, err, msg = "Error del servidor") => {
  console.error(err);
  return res.status(500).json({ msg });
};
