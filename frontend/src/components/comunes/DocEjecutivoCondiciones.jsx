import { upperInput } from "../../utils/helpers";

// Los campos de fecha y las listas salen 2 px más altos que los de texto (25 px contra 23,06 px). Con este alto
// quedan iguales a los de Cliente, Contacto y Dirección; el largo no cambia.
export const ALTO_IGUAL = { height: "23.06px" };

// «Ejecutivo y Condiciones» de un documento comercial (ejecutivo, fono y email; emisión, válido hasta y condición) y, aparte, su
// caja de texto (Glosa en la cotización, «Comentario / Solicitud» en la OC). «Ejecutivo y Condiciones» conserva el fondo celeste
// (of-sec success) con el título de las otras cajas (of-caja-titulo); la caja de texto va en su propia sección. Las dos llevan un
// of-caja transparente para tener la misma sangría que Cliente, Contacto y Dirección.
// - condiciones: opciones de «Condición»; children: filas de campos propias del documento (la OC agrega estado, tipo de compra…).
function DocEjecutivoCondiciones({ documento, setDocumento, soloLectura, condiciones, tituloTexto = "Glosa", maxTexto, children }) {
  const cambiar = (campo, valor) => setDocumento((prev) => ({ ...prev, [campo]: valor }));
  return (
    <>
      <div className="of-sec success" style={{ marginTop: 8 }}>
        <div className="of-caja" style={{ background: "transparent", borderColor: "transparent", marginBottom: 0 }}>
        <div className="of-caja-titulo">Ejecutivo y Condiciones</div>
        {/* Líneas de tres campos: ejecutivo, fono y email; emisión, válido hasta y condición */}
        <div className="of-r3">
          <div className="of-f">
            <label>Ejecutivo</label>
            <input type="text" value={documento.ejecutivo} disabled />
          </div>
          <div className="of-f">
            <label>Fono Ejecutivo</label>
            <input type="tel" value={documento.ejecutivoFono} onChange={(e) => cambiar("ejecutivoFono", e.target.value.replace(/[^0-9+]/g, ""))} disabled={soloLectura} />
          </div>
          <div className="of-f">
            <label>Email Ejecutivo</label>
            <input type="email" value={documento.ejecutivoEmail} onChange={(e) => cambiar("ejecutivoEmail", e.target.value)} disabled={soloLectura} />
          </div>
        </div>
        <div className="of-r3">
          <div className="of-f">
            <label>Emisión</label>
            <input type="date" value={documento.fechaEmision} onChange={(e) => cambiar("fechaEmision", e.target.value)} disabled={soloLectura} required style={ALTO_IGUAL} />
          </div>
          <div className="of-f">
            <label>Válido hasta</label>
            <input type="date" value={documento.fechaValidoHasta} onChange={(e) => cambiar("fechaValidoHasta", e.target.value)} disabled={soloLectura} style={ALTO_IGUAL} />
          </div>
          <div className="of-f">
            <label>Condición</label>
            <select value={documento.condicion} onChange={(e) => cambiar("condicion", e.target.value)} disabled={soloLectura} style={ALTO_IGUAL}>
              {condiciones.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="of-r3">
          <div className="of-f">
            <label>Guía</label>
            <input type="text" value={documento.guia} onChange={(e) => cambiar("guia", upperInput(e))} disabled={soloLectura} maxLength={30} />
          </div>
          <div className="of-f">
            <label>Factura</label>
            <input type="text" value={documento.factura} onChange={(e) => cambiar("factura", upperInput(e))} disabled={soloLectura} maxLength={30} />
          </div>
        </div>
        {children}
        </div>
      </div>

      <div className="of-sec primary" style={{ marginTop: 8 }}>
        <div className="of-caja" style={{ background: "transparent", borderColor: "transparent", marginBottom: 0 }}>
          <div className="of-caja-titulo">{tituloTexto}</div>
          <div className="of-f">
            <textarea
              aria-label={tituloTexto}
              value={documento.glosa}
              onChange={(e) => cambiar("glosa", e.target.value)}
              rows={3}
              maxLength={maxTexto}
              disabled={soloLectura}
              style={{ resize: "vertical", fontFamily: "inherit" }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default DocEjecutivoCondiciones;
