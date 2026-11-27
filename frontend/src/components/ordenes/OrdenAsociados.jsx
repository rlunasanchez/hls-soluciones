import OrdenDocumentosAsociados from "./OrdenDocumentosAsociados";

// Cotizaciones y órdenes de compra asociadas a la orden abierta: un chip desplegable de cada una (solo aparece el que tiene documentos).
function OrdenAsociados({ asociados, ordenIdActual, soloLectura }) {
  return (
    <>
      <OrdenDocumentosAsociados
        key={`cot-${ordenIdActual}`} titulo="Cotizaciones Asociadas" documentos={asociados.cotizaciones}
        ruta="/cotizaciones" tituloChip="Ver esta cotización" ordenIdActual={ordenIdActual} soloLectura={soloLectura}
        estadoNavegacion={(c, lectura, ordenId) => ({ cotizacionId: c.id, cotizacionSoloLectura: lectura, volverOrdenId: ordenId, volverOrdenSoloLectura: lectura })}
      />
      <OrdenDocumentosAsociados
        key={`oc-${ordenIdActual}`} titulo="Órdenes de Compra Asociadas" documentos={asociados.ordenesCompra}
        ruta="/orden-compra" tituloChip="Ver esta orden de compra" ordenIdActual={ordenIdActual} soloLectura={soloLectura}
        estadoNavegacion={(c, lectura, ordenId) => ({ ordenCompraId: c.id, ordenCompraSoloLectura: lectura, volverOrdenId: ordenId, volverOrdenSoloLectura: lectura })}
      />
    </>
  );
}

export default OrdenAsociados;
