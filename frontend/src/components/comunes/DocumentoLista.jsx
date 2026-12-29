import { Check } from "lucide-react";
import BarraFiltros from "./BarraFiltros";
import MenuAcciones from "./MenuAcciones";
import { clp } from "../../utils/montosDocumento";
import { fechaDia } from "../../utils/fechas";

// Listado de documentos comerciales (Cotizaciones u Orden de Compra): barra de filtros, tabla y tarjetas móviles.
// - textos: { nueva ("Nueva Cotización"), cargando, vacio, Icono }; etiquetaTercero: "Cliente" / "Proveedor".
// - filtros: [{ valor, onChange, placeholder }]; marcaOT: muestra el punto «Con OT» (solo cotizaciones).
// - columnaExtra: { titulo, valor(fila) } para una columna propia (la OC: su Estado).
// - onDuplicar(fila): agrega «Duplicar» al menú de las filas sin OT (solo Cotizaciones).
// - sinTotal: sin la columna Total (el Informe Técnico no tiene montos). Sin `textos.nueva` no hay botón «Nuevo» (el informe se crea desde la OT).
function DocumentoLista({
  filas, loading, textos, etiquetaTercero = "Cliente", filtros, onLimpiar, onNueva,
  paginaActual, totalPaginas, onPageChange, onVer, onEditar, onEliminar, onPDF,
  marcaOT = false, columnaExtra = null, sinTotal = false, onDuplicar = null
}) {
  const { Icono } = textos;
  // «Duplicar» solo en los documentos sueltos (sin OT asociada).
  const acciones = (fila) => <MenuAcciones fila={fila} onVer={onVer} onEditar={onEditar} onEliminar={onEliminar} onPDF={onPDF} onDuplicar={onDuplicar && !fila.orden_id ? onDuplicar : null} />;
  const puntoOT = (fila) => (
    <span className="ot-dot" title={`Asociada a OT ${fila.orden_numero || `#${fila.orden_id}`}`}><Check size={14} strokeWidth={3} aria-label="Asociada a una OT" /></span>
  );

  return (
    <>
      <BarraFiltros
        acciones={textos.nueva ? [{ texto: textos.nueva, onClick: onNueva }] : []}
        campos={filtros}
        onLimpiar={onLimpiar} paginaActual={paginaActual} totalPaginas={totalPaginas} onPageChange={onPageChange}
      />

      {loading ? (
        <div className="empty-state">
          <Icono size={48} />
          <p>{textos.cargando}</p>
        </div>
      ) : filas.length === 0 ? (
        <div className="empty-state">
          <Icono size={48} />
          <p>{textos.vacio}</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>{etiquetaTercero}</th>
                  <th>Emisión</th>
                  <th>Ejecutivo</th>
                  {columnaExtra && <th>{columnaExtra.titulo}</th>}
                  {!sinTotal && <th>Total</th>}
                  {marcaOT && <th className="col-ot-dot" title="Tiene una OT asociada">Con OT</th>}
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((fila) => (
                  <tr key={fila.id}>
                    <td data-label="Folio"><span className="codigo-badge">{fila.folio}</span></td>
                    <td data-label={etiquetaTercero}>{fila.cliente}</td>
                    <td data-label="Emisión">{fechaDia(fila.fecha_emision)}</td>
                    <td data-label="Ejecutivo">{fila.ejecutivo}</td>
                    {columnaExtra && <td data-label={columnaExtra.titulo}>{columnaExtra.valor(fila)}</td>}
                    {!sinTotal && <td data-label="Total">{clp(fila.total)} CLP</td>}
                    {marcaOT && <td className="col-ot-dot" data-label="OT">{fila.orden_id && puntoOT(fila)}</td>}
                    <td data-label="Acciones">{acciones(fila)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cards-table">
            {filas.map((fila) => (
              <div key={fila.id} className="data-card">
                <div className="data-card-header">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <strong>Folio {fila.folio}</strong>
                    {marcaOT && fila.orden_id && puntoOT(fila)}
                  </span>
                </div>
                <div className="data-card-row">
                  <span className="label">{etiquetaTercero}</span>
                  <span className="value">{fila.cliente}</span>
                </div>
                <div className="data-card-row">
                  <span className="label">Emisión</span>
                  <span className="value">{fechaDia(fila.fecha_emision)}</span>
                </div>
                <div className="data-card-row">
                  <span className="label">Ejecutivo</span>
                  <span className="value">{fila.ejecutivo}</span>
                </div>
                {columnaExtra && (
                  <div className="data-card-row">
                    <span className="label">{columnaExtra.titulo}</span>
                    <span className="value">{columnaExtra.valor(fila)}</span>
                  </div>
                )}
                {!sinTotal && (
                  <div className="data-card-row">
                    <span className="label">Total</span>
                    <span className="value">{clp(fila.total)} CLP</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                  {acciones(fila)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default DocumentoLista;
