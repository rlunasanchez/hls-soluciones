import { ClipboardList, FileSpreadsheet } from "lucide-react";
import AccionesRegistro from "../comunes/AccionesRegistro";
import { parseToken } from "../../utils/helpers";
import { esAdmin } from "../../utils/roles";

// Menú «Acciones» de un cliente: crear una OT o una cotización con sus datos, y el menú estándar (Eliminar solo para el administrador).
function ClienteAcciones({ cliente, onVer, onEditar, onEliminar, onOT, onCotizacion }) {
  const { rol } = parseToken();
  const extras = [
    { clase: "ot", Icono: ClipboardList, texto: "OT", onClick: () => onOT(cliente) },
    { clase: "cotizacion", Icono: FileSpreadsheet, texto: "Cotización", onClick: () => onCotizacion(cliente) },
  ];
  return <AccionesRegistro registro={cliente} onVer={onVer} onEditar={onEditar} onEliminar={onEliminar} puedeEliminar={esAdmin(rol)} extras={extras} />;
}

export default ClienteAcciones;
