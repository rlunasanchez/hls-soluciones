import api from "../services/api";
import { invalidar } from "../services/cache";
import { capitalizarNombre } from "../utils/helpers";
import { tecnicoDeSesion } from "../utils/ordenFormato";
import useAvisos from "./useAvisos";

// «Tomar esta OT»: el técnico guardado de la OT pasa a ser el usuario de la sesión (cualquiera, no uno específico). Pide confirmación y llama a
// PATCH /api/ordenes/:id/tomar (el servidor toma al usuario del token). `alTomar(orden, nombre)` refresca lo que esté en pantalla.
export default function useTomarOrden({ alTomar }) {
  const avisos = useAvisos();
  const tomar = async (orden) => {
    const numero = String(orden.numero_orden || orden.numeroOrden || "").split("-").pop();
    const yo = tecnicoDeSesion();
    if (!(await avisos.confirmar(`La OT ${numero ? `N° ${numero} ` : ""}pasará a nombre de ${capitalizarNombre(yo)}.`, { aceptar: "Tomar OT" }))) return;
    try {
      const { data } = await api.patch(`/api/ordenes/${orden.id}/tomar`);
      invalidar("/api/ordenes");
      avisos.exito("La OT quedó a tu nombre");
      alTomar?.(orden, data.tecnicoAsignado);
    } catch (err) {
      console.error("Error al tomar la OT:", err);
      avisos.error("No se pudo tomar la OT");
    }
  };
  return { tomar };
}
