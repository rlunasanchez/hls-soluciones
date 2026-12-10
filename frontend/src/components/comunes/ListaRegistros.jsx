import AccionesRegistro from "./AccionesRegistro";

// Listado estándar de un mantenedor (Contactos, Direcciones, Equipos…): tabla en el computador y tarjetas en el celular, armadas
// desde las mismas columnas. columnas: [{ titulo, valor(registro), minuscula?, fila? }] (`minuscula`: no pasar a mayúsculas, para los
// correos; `fila: false`: esa columna no sale como fila de la tarjeta porque ya va en su encabezado). tarjeta: { titulo(registro),
// insignia?(registro) }. Los textos y columnas de cada módulo viven en su archivo `config*.js`.
function ListaRegistros({ columnas, tarjeta, filas, onVer, onEditar, onEliminar, puedeEliminar = true }) {
  const acciones = (registro) => (
    <AccionesRegistro registro={registro} onVer={onVer} onEditar={onEditar} onEliminar={onEliminar} puedeEliminar={puedeEliminar} />
  );
  const estilo = (columna) => (columna.minuscula ? { textTransform: "none" } : undefined);

  return (
    <>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              {columnas.map((c) => <th key={c.titulo}>{c.titulo}</th>)}
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((r) => (
              <tr key={r.id}>
                {columnas.map((c) => <td key={c.titulo} data-label={c.titulo} style={estilo(c)}>{c.valor(r)}</td>)}
                <td data-label="Acciones">{acciones(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="cards-table">
        {filas.map((r) => {
          const insignia = tarjeta.insignia?.(r);
          return (
            <div key={r.id} className="data-card">
              <div className="data-card-header">
                <strong>{tarjeta.titulo(r)}</strong>
                {String(insignia || "").trim() && <span className="badge badge-info">{insignia}</span>}
              </div>
              {columnas.filter((c) => c.fila !== false && c.valor(r)).map((c) => (
                <div key={c.titulo} className="data-card-row">
                  <span className="data-card-label">{c.titulo}</span>
                  <span className="data-card-value" style={estilo(c)}>{c.valor(r)}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "12px" }}>{acciones(r)}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default ListaRegistros;
