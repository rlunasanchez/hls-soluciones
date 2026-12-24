import api from "../services/api";
import { invalidar } from "../services/cache";
import { imprimirHtml } from "../utils/imprimir";
import useAvisos from "./useAvisos";

// Eliminar y generar el PDF de un documento comercial desde su pantalla (Cotizaciones u Orden de Compra).
// cfg = { ruta, generarHtml(doc), titulo(doc), alEliminar(), invalidarRutas, textos: { confirmarEliminar, errorEliminar, errorPDF } }.
export default function useDocumentoPagina({ ruta, generarHtml, titulo, alEliminar, invalidarRutas = [], textos }) {
  const avisos = useAvisos();
  const eliminar = async (id) => {
    if (!(await avisos.confirmar(textos.confirmarEliminar, { aceptar: "Eliminar", peligro: true }))) return;
    try {
      await api.delete(`${ruta}/${id}`);
      invalidarRutas.forEach(invalidar);
      alEliminar();
    } catch (err) {
      console.error("Error al eliminar:", err);
      avisos.error(textos.errorEliminar);
    }
  };

  // El PDF se arma con el documento completo del servidor (ítems y montos guardados), no con la fila del listado.
  const generarPDF = async (id) => {
    if (!id) return;
    try {
      const doc = (await api.get(`${ruta}/${id}`)).data;
      imprimirHtml(generarHtml(doc), titulo(doc));
    } catch (err) {
      console.error("Error al generar el PDF:", err);
      avisos.error(textos.errorPDF);
    }
  };

  return { eliminar, generarPDF };
}
