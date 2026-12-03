// ¿El error de la base es "el número ya existe"? Pasa cuando dos guardados simultáneos calculan el mismo
// "último + 1" (número de la OT o folio de una cotización, orden de compra o informe). `columna` es la que
// se repitió (por defecto `numero_orden`; los documentos comerciales usan `folio`). Sirve para MySQL
// (ER_DUP_ENTRY) y PostgreSQL (23505); el archivo es el mismo en las dos ramas.
export const esNumeroRepetido = (err, columna = "numero_orden") => {
  const columnaEnTexto = new RegExp(columna);
  return (
    (err?.code === "ER_DUP_ENTRY" && columnaEnTexto.test(err.message || ""))
    || (err?.code === "23505" && columnaEnTexto.test(`${err.constraint || ""} ${err.detail || ""}`))
  );
};
