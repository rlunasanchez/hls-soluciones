import { useContext } from "react";
import { AvisosContext } from "../components/comunes/AvisosProvider";

// Avisos y confirmaciones estándar del sistema (nunca los cuadros nativos del navegador):
//   const avisos = useAvisos();
//   avisos.exito("Cliente creado");  avisos.aviso("Ingrese el RUT.");  avisos.error(err.response?.data?.msg || "Error al guardar");
//   if (!(await avisos.confirmar("¿Eliminar este cliente?", { aceptar: "Eliminar", peligro: true }))) return;
//   const clave = await avisos.pedirTexto("Nueva contraseña:", { aceptar: "Restablecer", tipo: "password" });   // null si se cancela
export default function useAvisos() {
  const avisos = useContext(AvisosContext);
  if (!avisos) throw new Error("useAvisos debe usarse dentro de AvisosProvider (está montado en main.jsx)");
  return avisos;
}
