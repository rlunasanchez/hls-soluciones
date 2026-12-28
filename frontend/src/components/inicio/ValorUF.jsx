import useValorUF from "../../hooks/useValorUF";
import { fechaDia } from "../../utils/fechas";

// «Valor UF hoy: $41.654,38» para el encabezado del inicio; la fecha del valor sale al pasar el cursor. No dibuja nada si no hay valor.
export default function ValorUF() {
  const uf = useValorUF();
  if (!uf) return null;
  return (
    <span style={{ color: "white", fontSize: "0.95rem", whiteSpace: "nowrap" }} title={`UF del ${fechaDia(uf.fecha)}`}>
      Valor UF hoy: <b>${uf.valor.toLocaleString("es-CL", { minimumFractionDigits: 2 })}</b>
    </span>
  );
}
