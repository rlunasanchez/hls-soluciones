import { FileDown } from "lucide-react";
import AccionesRegistro from "./AccionesRegistro";

// Menú "Acciones" de una fila de un listado de documentos (PDF, Ver, Editar, Eliminar). Lo usan Cotizaciones y Orden de Compra.
function MenuAcciones({ fila, onVer, onEditar, onEliminar, onPDF }) {
  const extras = [{ clase: "pdf", Icono: FileDown, texto: "PDF", onClick: () => onPDF(fila) }];
  return <AccionesRegistro registro={fila} onVer={onVer} onEditar={onEditar} onEliminar={onEliminar} extras={extras} />;
}

export default MenuAcciones;
