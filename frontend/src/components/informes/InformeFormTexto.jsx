import { upperInput } from "../../utils/helpers";
import { ALTO_IGUAL } from "../comunes/DocEjecutivoCondiciones";

// «Informe» de la carta: fecha, a quién va dirigido (atención) y la conclusión, que escribe el usuario (sin plantilla; se imprime como se escribe).
// El ejecutivo que firma es quien tiene la sesión.
function InformeFormTexto({ informe, setInforme, soloLectura }) {
  const cambiar = (clave, valor) => setInforme((prev) => ({ ...prev, [clave]: valor }));
  return (
    <div className="of-sec success" style={{ marginTop: 8 }}>
      <div className="of-st primary">Informe</div>
      <div className="of-r3">
        <div className="of-f">
          <label>Fecha</label>
          <input type="date" value={informe.fechaEmision} disabled={soloLectura} required style={ALTO_IGUAL} onChange={(e) => cambiar("fechaEmision", e.target.value)} />
        </div>
        <div className="of-f">
          <label>Atención</label>
          <input type="text" value={informe.atencion} disabled={soloLectura} maxLength={200} onChange={(e) => cambiar("atencion", upperInput(e))} />
        </div>
        <div className="of-f">
          <label>Ejecutivo</label>
          <input type="text" value={informe.ejecutivo} disabled />
        </div>
      </div>
      <div className="of-f">
        <label>Conclusión</label>
        <textarea
          aria-label="Conclusión" rows={9} value={informe.conclusion} disabled={soloLectura}
          style={{ resize: "vertical", fontFamily: "inherit" }} onChange={(e) => cambiar("conclusion", e.target.value)}
        />
      </div>
    </div>
  );
}

export default InformeFormTexto;
