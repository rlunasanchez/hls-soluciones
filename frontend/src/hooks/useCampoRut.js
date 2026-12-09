import { useState } from "react";
import { upperInput, formatearRutInput, validarRUT, mensajeErrorRut } from "../utils/helpers";

// El campo RUT de los formularios (Cliente y datos del cliente de los documentos): se formatea con puntos mientras se escribe, se valida
// al salir del campo y el aviso se quita solo cuando el RUT queda bien. `alCambiarValor(rut)` guarda el RUT formateado donde corresponda.
export default function useCampoRut(alCambiarValor) {
  const [rutError, setRutError] = useState("");

  const alCambiar = (e) => {
    const val = formatearRutInput(upperInput(e, /[^0-9K-]/g));
    alCambiarValor(val);
    if (rutError && val.length >= 9 && validarRUT(val)) setRutError("");
  };
  const alSalir = (e) => setRutError(mensajeErrorRut(e.target.value));

  return { rutError, alCambiar, alSalir, limpiarError: () => setRutError("") };
}
