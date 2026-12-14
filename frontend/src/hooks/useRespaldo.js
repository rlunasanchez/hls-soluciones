import api from "../services/api";
import useAvisos from "./useAvisos";
import useGuardar from "./useGuardar";
import { hoyIso } from "../utils/fechas";

// Respaldo de la base de datos (botón de Usuarios, solo administradores; v2.301): pide el archivo .sql.gz al servidor (POST /api/respaldo) y lo entrega
// al navegador como una descarga. El contenido nunca se muestra ni se guarda en la aplicación. El servidor exige sesión de administrador, limita el
// uso y deja fuera los usuarios (con sus contraseñas) y los archivos adjuntos.
const nombreDelArchivo = (cabecera) => /filename="([^"]+)"/.exec(cabecera || "")?.[1] || `respaldo-hls-${hoyIso()}.sql.gz`;

// Con responseType "blob" el mensaje de error del servidor también llega como Blob: se lee su texto.
async function mensajeDeError(err) {
  const datos = err.response?.data;
  if (datos instanceof Blob) {
    try { return JSON.parse(await datos.text()).msg || null; } catch { return null; }
  }
  return datos?.msg || null;
}

export default function useRespaldo() {
  const avisos = useAvisos();
  const [respaldando, guardar] = useGuardar();

  const respaldar = async () => {
    if (respaldando) return;
    const acepta = await avisos.confirmar(
      "Se descargará un archivo con todos los datos del sistema (clientes, órdenes, cotizaciones, agenda…), sin los usuarios ni su inicio de sesión y sin archivos adjuntos. Guárdelo en un lugar seguro.",
      { aceptar: "Descargar respaldo" }
    );
    if (!acepta) return;
    guardar(async () => {
      try {
        const res = await api.post("/api/respaldo", null, { responseType: "blob" });
        const enlace = document.createElement("a");
        const url = URL.createObjectURL(res.data);
        enlace.href = url;
        enlace.download = nombreDelArchivo(res.headers["content-disposition"]);
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        avisos.exito("Respaldo descargado. Guárdelo en un lugar seguro.");
      } catch (err) {
        avisos.error((await mensajeDeError(err)) || "No se pudo generar el respaldo");
      }
    });
  };

  return { respaldando, respaldar };
}
