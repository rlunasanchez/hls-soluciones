import { Check } from "lucide-react";

// Marca (check) de la lista de OT que indica que tiene documentos asociados (cotizaciones, órdenes de compra o informes):
// `clase` es cot-dot, oc-dot o inf-dot (el color de su módulo) y `texto` lo que dice al pasar el cursor, p. ej. «cotización(es) asociada(s)».
function PuntoAsociado({ cantidad, clase, texto }) {
  return cantidad > 0 ? <span className={clase} title={`${cantidad} ${texto}`}><Check size={14} strokeWidth={3} aria-label={texto} /></span> : null;
}

export default PuntoAsociado;
