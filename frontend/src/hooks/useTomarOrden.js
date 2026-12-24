import api from "../services/api";
import { invalidar } from "../services/cache";
import { capitalizarNombre } from "../utils/helpers";
import { tecnicoDeSesion } from "../utils/ordenFormato";
import useAvisos from "./useAvisos";

// «1 informe, 2 cotizaciones y 1 orden de compra»
function resumenDocumentos({ informes = 0, cotizaciones = 0, ordenesCompra = 0 }) {
  const partes = [
    informes && `${informes} ${informes === 1 ? "informe" : "informes"}`,
    cotizaciones && `${cotizaciones} ${cotizaciones === 1 ? "cotización" : "cotizaciones"}`,
    ordenesCompra && `${ordenesCompra} ${ordenesCompra === 1 ? "orden de compra" : "órdenes de compra"}`,
  ].filter(Boolean);
  return partes.length > 1 ? `${partes.slice(0, -1).join(", ")} y ${partes[partes.length - 1]}` : partes[0] || "";
}

// «Tomar esta OT»: el técnico guardado de la OT pasa a ser el usuario de la sesión (cualquiera, no uno específico). Pide confirmación y llama a
// PATCH /api/ordenes/:id/tomar (el servidor toma al usuario del token). Si la OT tiene documentos asociados (informe, cotizaciones, órdenes de
// compra), pregunta si también pasan a su nombre (por defecto NO: cada documento conserva su ejecutivo).
// `alTomar(orden, nombre)` refresca lo que esté en pantalla.
export default function useTomarOrden({ alTomar }) {
  const avisos = useAvisos();
  const tomar = async (orden) => {
    const numero = String(orden.numero_orden || orden.numeroOrden || "").split("-").pop();
    const yo = capitalizarNombre(tecnicoDeSesion());
    if (!(await avisos.confirmar(`La OT ${numero ? `N° ${numero} ` : ""}pasará a nombre de ${yo}.`, { aceptar: "Tomar OT" }))) return;
    try {
      let documentos = false;
      const asociados = (await api.get(`/api/ordenes/${orden.id}/documentos`)).data;
      const total = (asociados.informes || 0) + (asociados.cotizaciones || 0) + (asociados.ordenesCompra || 0);
      if (total > 0) {
        documentos = await avisos.confirmar(
          `Esta OT tiene ${resumenDocumentos(asociados)}. ¿Pasar también ${total === 1 ? "este documento" : "estos documentos"} a nombre de ${yo}?`,
          { aceptar: "Sí, pasarlos", cancelar: "No, dejarlos" }
        );
      }
      const { data } = await api.patch(`/api/ordenes/${orden.id}/tomar`, { documentos });
      ["/api/ordenes", "/api/cotizaciones", "/api/ordenes-compra", "/api/informes"].forEach(invalidar);
      avisos.exito(data.documentos ? `La OT y ${data.documentos} ${data.documentos === 1 ? "documento quedaron" : "documentos quedaron"} a tu nombre` : "La OT quedó a tu nombre");
      alTomar?.(orden, data.tecnicoAsignado);
    } catch (err) {
      console.error("Error al tomar la OT:", err);
      avisos.error("No se pudo tomar la OT");
    }
  };
  return { tomar };
}
