import { useEffect, useState } from "react";
import api from "../services/api";

// Valor de la UF de hoy ({ fecha, valor }) que entrega el servidor (GET /api/indicadores/uf). Si no se puede obtener queda null y no se muestra nada.
export default function useValorUF() {
  const [uf, setUf] = useState(null);
  useEffect(() => {
    let vigente = true;
    api.get("/api/indicadores/uf").then(({ data }) => { if (vigente) setUf(data); }).catch(() => {});
    return () => { vigente = false; };
  }, []);
  return uf;
}
