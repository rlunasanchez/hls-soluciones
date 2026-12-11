import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import api from "../services/api";
import { getCached } from "../services/cache";
import { rangoVisible, agruparPorDia } from "../utils/calendario";

// Notas de la agenda del inicio para el mes que se está viendo, agrupadas por día. Una respuesta vieja nunca pisa a una más nueva (se
// cambia de mes rápido). Las escrituras recargan solas (el interceptor de api.js ya invalida el caché de /api/apuntes).
export default function useCalendarioMes(anio, mes) {
  const { desde, hasta } = rangoVisible(anio, mes);
  const [apuntes, setApuntes] = useState([]);
  const [error, setError] = useState(false);
  const secuencia = useRef(0);

  const recargar = useCallback(async () => {
    const mia = ++secuencia.current;
    try {
      const { data } = await getCached(`/api/apuntes?desde=${desde}&hasta=${hasta}`);
      if (mia !== secuencia.current) return;
      // Un servidor sin esta ruta (sin reiniciar tras actualizar) responde con una página en vez de una lista: se trata como error,
      // nunca como datos, para que la agenda falle en silencio y el inicio siga funcionando.
      if (!Array.isArray(data)) throw new Error("Respuesta no válida del servidor");
      setApuntes(data);
      setError(false);
    } catch {
      if (mia === secuencia.current) setError(true);
    }
  }, [desde, hasta]);

  useEffect(() => { recargar(); }, [recargar]);

  const porDia = useMemo(() => agruparPorDia(apuntes), [apuntes]);

  // Crea (sin id) o cambia (con id) una nota propia o compartida: { id?, fecha, titulo, texto, hora, compartida }
  const guardarApunte = async ({ id, fecha, titulo, texto, hora, compartida }) => {
    if (id) await api.put(`/api/apuntes/${id}`, { titulo, texto, hora, compartida });
    else await api.post("/api/apuntes", { fecha, titulo, texto, hora, compartida });
    await recargar();
  };
  const marcarHecho = async (id, hecho) => {
    await api.patch(`/api/apuntes/${id}/hecho`, { hecho: hecho ? 1 : 0 });
    await recargar();
  };
  const eliminarApunte = async (id) => {
    await api.delete(`/api/apuntes/${id}`);
    await recargar();
  };

  return { porDia, error, guardarApunte, marcarHecho, eliminarApunte };
}
