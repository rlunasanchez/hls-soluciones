import { FileDown, Copy } from "lucide-react";
import AccionesRegistro from "./AccionesRegistro";

// Menú "Acciones" de una fila de un listado de documentos (PDF, Ver, Editar, Eliminar). Lo usan Cotizaciones y Orden de Compra.
// `onDuplicar` (opcional) agrega «Duplicar»: crea un documento nuevo con los mismos datos (solo lo pasa la lista de Cotizaciones, para las sueltas).
function MenuAcciones({ fila, onVer, onEditar, onEliminar, onPDF, onDuplicar }) {
  const extras = [
    { clase: "pdf", Icono: FileDown, texto: "PDF", onClick: () => onPDF(fila) },
    ...(onDuplicar ? [{ clase: "cotizacion", Icono: Copy, texto: "Duplicar", onClick: () => onDuplicar(fila) }] : [])
  ];
  return <AccionesRegistro registro={fila} onVer={onVer} onEditar={onEditar} onEliminar={onEliminar} extras={extras} />;
}

export default MenuAcciones;
