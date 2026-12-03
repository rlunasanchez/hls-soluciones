import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import api from "../services/api";
import { getCached } from "../services/cache";
import { rangoVisible, agruparPorDia } from "../utils/calendario";

// Datos del calendario del inicio para el mes que se está viendo: las fechas del sistema (OT, cotizaciones y órdenes de compra) y los
// apuntes del usuario, agrupados por día. Una respuesta vieja nunca pisa a una más nueva (se cambia de mes rápido). Las escrituras de
// apuntes recargan solas (el interceptor de api.js ya invalida el caché de /api/apuntes).
export default function useCalendarioMes(anio, mes) {
  const { desde, hasta } = rangoVisible(anio, mes);
  const [datos, setDatos] = useState({ eventos: [], apuntes: [] });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const secuencia = useRef(0);

  const recargar = useCallback(async () => {
    const mia = ++secuencia.current;
    const consulta = `desde=${desde}&hasta=${hasta}`;
    try {
      const [eventos, apuntes] = await Promise.all([getCached(`/api/calendario?${consulta}`), getCached(`/api/apuntes?${consulta}`)]);
      if (mia !== secuencia.current) return;
      // Un servidor sin estas rutas (sin reiniciar tras actualizar) responde con una página en vez de una lista: se trata como error,
      // nunca como datos, para que el calendario falle en silencio y el inicio siga funcionando.
      if (!Array.isArray(eventos.data) || !Array.isArray(apuntes.data)) throw new Error("Respuesta no válida del servidor");
      setDatos({ eventos: eventos.data, apuntes: apuntes.data });
      setError(false);
    } catch {
      if (mia === secuencia.current) setError(true);
    } finally {
      if (mia === secuencia.current) setCargando(false);
    }
  }, [desde, hasta]);

  useEffect(() => { recargar(); }, [recargar]);

  const porDia = useMemo(() => agruparPorDia(datos.eventos, datos.apuntes), [datos]);

  // Crea (sin id) o cambia el texto (con id) de un apunte propio
  const guardarApunte = async ({ id, fecha, texto }) => {
    if (id) await api.put(`/api/apuntes/${id}`, { texto });
    else await api.post("/api/apuntes", { fecha, texto });
    await recargar();
  };
  const eliminarApunte = async (id) => {
    await api.delete(`/api/apuntes/${id}`);
    await recargar();
  };

  return { porDia, cargando, error, guardarApunte, eliminarApunte };
}
