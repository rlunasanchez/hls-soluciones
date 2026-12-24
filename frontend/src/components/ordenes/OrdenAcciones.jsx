import { FileText, FileSpreadsheet, ShoppingCart, FileDown, UserCheck } from "lucide-react";
import AccionesRegistro from "../comunes/AccionesRegistro";
import { esDeOtroTecnico } from "../../utils/ordenFormato";

// Menú «Acciones» de una OT de la lista: crear sus documentos (informe, cotización, orden de compra), el PDF y el menú estándar.
function OrdenAcciones({ orden, onVer, onEditar, onEliminar, onInforme, onCotizacion, onOrdenCompra, onPDF, onTomar }) {
  const extras = [
    { clase: "informe", Icono: FileText, texto: "Informe", onClick: () => onInforme(orden) },
    { clase: "cotizacion", Icono: FileSpreadsheet, texto: "Cotización", onClick: () => onCotizacion(orden) },
    { clase: "ordencompra", Icono: ShoppingCart, texto: "Orden de Compra", onClick: () => onOrdenCompra(orden) },
    { clase: "pdf", Icono: FileDown, texto: "PDF", onClick: () => onPDF(orden) },
    // Solo si la OT está a nombre de otro técnico
    ...(onTomar && esDeOtroTecnico(orden.tecnico_asignado) ? [{ clase: "reset", Icono: UserCheck, texto: "Tomar esta OT", onClick: () => onTomar(orden) }] : []),
  ];
  return <AccionesRegistro registro={orden} onVer={onVer} onEditar={onEditar} onEliminar={onEliminar} extras={extras} />;
}

export default OrdenAcciones;
