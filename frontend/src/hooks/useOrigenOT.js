import { useState } from "react";

// "Por dónde entré al formulario" de un documento comercial: desde una OT (Cancelar o Guardar vuelven a ella) o desde el listado.
// Desde el chip "Cotizaciones Asociadas" de una OT puntual se reabre la OT en el mismo modo (Ver/Editar). Lo usan la Cotización y la
// Orden de Compra. Devuelve el `origen` que espera useDocumentoFormulario y los setters para quien abre el formulario.
export default function useOrigenOT(navigate) {
  const [origenOT, setOrigenOT] = useState(false);
  const [ordenOrigen, setOrdenOrigen] = useState(null);
  const origen = {
    activo: origenOT,
    setActivo: setOrigenOT,
    limpiar: () => { setOrigenOT(false); setOrdenOrigen(null); },
    alCerrar: () => (origenOT
      ? () => navigate("/orden-trabajo", ordenOrigen ? { state: { verOrdenId: ordenOrigen.id, verOrdenSoloLectura: ordenOrigen.soloLectura } } : undefined)
      : null)
  };
  return { origen, setOrigenOT, setOrdenOrigen };
}
