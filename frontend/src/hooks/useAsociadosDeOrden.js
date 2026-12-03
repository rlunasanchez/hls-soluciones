import { useState, useEffect } from "react";
import api from "../services/api";

// Documentos de una lista que pertenecen a la orden abierta (solo lectura, para el contador y los chips de la cabecera).
function useDocumentosDeOrden(url, clave, ordenId) {
  const [documentos, setDocumentos] = useState([]);
  useEffect(() => {
    if (!ordenId) { setDocumentos([]); return undefined; }
    const controller = new AbortController();
    api.get(`${url}?orden_id=${ordenId}&limit=100`, { signal: controller.signal })
      .then((res) => setDocumentos(res.data[clave] || []))
      .catch((err) => { if (err.name !== "CanceledError") setDocumentos([]); });
    return () => controller.abort();
  }, [url, clave, ordenId]);
  return documentos;
}

// Cotizaciones, órdenes de compra e informes técnicos asociados a la orden abierta. Se vuelven a consultar cada vez que cambia la orden abierta.
export default function useAsociadosDeOrden(ordenId) {
  return {
    cotizaciones: useDocumentosDeOrden("/api/cotizaciones", "cotizaciones", ordenId),
    ordenesCompra: useDocumentosDeOrden("/api/ordenes-compra", "ordenes_compra", ordenId),
    informes: useDocumentosDeOrden("/api/informes", "informes_tecnicos", ordenId)
  };
}
