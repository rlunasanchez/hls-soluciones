import DocEjecutivoCondiciones from "../comunes/DocEjecutivoCondiciones";

const CONDICIONES = [
  "Contado - CLP", "Crédito 30 días", "Crédito 60 días", "Transferencia Bancaria",
  "Contra entrega", "Transferencia previa", "Orden de compra 30 días"
];

// «Ejecutivo y Condiciones» de la cotización y su «Glosa»: el bloque común de los documentos comerciales con las condiciones de la cotización.
function CotizacionFormEjecutivo({ cotizacion, setCotizacion, soloLectura }) {
  return (
    <DocEjecutivoCondiciones
      documento={cotizacion} setDocumento={setCotizacion} soloLectura={soloLectura}
      condiciones={CONDICIONES} tituloTexto="Glosa"
    />
  );
}

export default CotizacionFormEjecutivo;
