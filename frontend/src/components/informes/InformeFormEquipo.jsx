import { upperInput } from "../../utils/helpers";
import { ALTO_IGUAL } from "../comunes/DocEjecutivoCondiciones";

// «Datos del equipo» del informe: los datos de la OT que lleva la carta (equipo, marca, modelo, serie, nivel de tinta, contador de
// páginas, N° de OT, fecha de ingreso y falla). Vienen de la OT y se pueden corregir.
function InformeFormEquipo({ informe, setInforme, soloLectura }) {
  const campo = (clave, etiqueta, { mayuscula = true, ...props } = {}) => (
    <div className="of-f">
      <label>{etiqueta}</label>
      <input
        type="text" value={informe[clave]} disabled={soloLectura} {...props}
        onChange={(e) => setInforme((prev) => ({ ...prev, [clave]: mayuscula ? upperInput(e) : e.target.value }))}
      />
    </div>
  );
  return (
    <div className="of-sec primary">
      <div className="of-st primary">Datos del equipo</div>
      <div className="of-r3">
        {campo("equipo", "Equipo")}
        {campo("marca", "Marca")}
        {campo("modelo", "Modelo")}
      </div>
      <div className="of-r3">
        {campo("serie", "Serie")}
        {campo("nivelTinta", "Nivel de tinta")}
        {campo("contadorPaginas", "Contador de páginas", { mayuscula: false })}
      </div>
      <div className="of-r3">
        <div className="of-f">
          <label>N° de OT</label>
          <input type="text" value={informe.ordenNumero} disabled />
        </div>
        <div className="of-f">
          <label>Fecha de ingreso</label>
          <input type="date" value={informe.fechaIngreso} disabled={soloLectura} style={ALTO_IGUAL}
            onChange={(e) => setInforme((prev) => ({ ...prev, fechaIngreso: e.target.value }))} />
        </div>
      </div>
      <div className="of-r3">
        {campo("guia", "Guía", { maxLength: 30 })}
        {campo("factura", "Factura", { maxLength: 30 })}
      </div>
      <div className="of-f">
        <label>Falla reportada</label>
        <textarea
          rows={2} value={informe.falla} disabled={soloLectura} style={{ resize: "vertical", fontFamily: "inherit" }}
          onChange={(e) => setInforme((prev) => ({ ...prev, falla: upperInput(e) }))}
        />
      </div>
    </div>
  );
}

export default InformeFormEquipo;
