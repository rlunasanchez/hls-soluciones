// Cola para numerar de a uno (OT, cotización, orden de compra, informe): como el número o el folio es
// "último + 1", dos guardados simultáneos calculaban el mismo. Cada tarea espera a que termine la anterior;
// si una falla, la siguiente igual corre. Es por proceso: con otro proceso lo cubre el reintento
// (`esNumeroRepetido`). Mismo archivo en `main` y `deploy/cloud`.
export function crearCola() {
  let cola = Promise.resolve();
  return (tarea) => {
    const turno = cola.then(tarea, tarea);
    cola = turno.catch(() => {});
    return turno;
  };
}
