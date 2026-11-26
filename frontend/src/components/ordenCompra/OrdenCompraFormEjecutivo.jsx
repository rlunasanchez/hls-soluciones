import DocEjecutivoCondiciones, { ALTO_IGUAL } from "../comunes/DocEjecutivoCondiciones";
import { upperInput } from "../../utils/helpers";
import { CONDICIONES_OC, ESTADOS_OC, TIPOS_COMPRA } from "../../utils/ordenCompraFormato";

const mayusculaInicial = (t) => t.charAt(0) + t.slice(1).toLowerCase();

// «Ejecutivo y Condiciones» de la Orden de Compra (el bloque común más estado, tipo de compra y centro de costo) y su
// «Comentario / Solicitud» (hasta 600 caracteres). El ejecutivo es quien tiene la sesión; los datos de HLS son fijos.
function OrdenCompraFormEjecutivo({ orden, setOrden, soloLectura }) {
  const cambiar = (campo, valor) => setOrden((prev) => ({ ...prev, [campo]: valor }));
  return (
    <DocEjecutivoCondiciones
      documento={orden} setDocumento={setOrden} soloLectura={soloLectura}
      condiciones={CONDICIONES_OC} tituloTexto="Comentario / Solicitud" maxTexto={600}
    >
      <div className="of-r3">
        <div className="of-f">
          <label>Estado</label>
          <select value={orden.estado} onChange={(e) => cambiar("estado", e.target.value)} disabled={soloLectura} style={ALTO_IGUAL}>
            {ESTADOS_OC.map((e) => <option key={e} value={e}>{mayusculaInicial(e)}</option>)}
          </select>
        </div>
        <div className="of-f">
          <label>Tipo de compra</label>
          <select value={orden.tipoCompra} onChange={(e) => cambiar("tipoCompra", e.target.value)} disabled={soloLectura} style={ALTO_IGUAL}>
            {TIPOS_COMPRA.map((t) => <option key={t} value={t}>{mayusculaInicial(t)}</option>)}
          </select>
        </div>
        <div className="of-f">
          <label>Centro de costo</label>
          <input type="text" value={orden.centroCosto} maxLength={100} onChange={(e) => cambiar("centroCosto", upperInput(e))} disabled={soloLectura} />
        </div>
      </div>
    </DocEjecutivoCondiciones>
  );
}

export default OrdenCompraFormEjecutivo;
