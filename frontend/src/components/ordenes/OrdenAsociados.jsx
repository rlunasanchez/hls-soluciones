import OrdenDocumentosAsociados from "./OrdenDocumentosAsociados";

// Documentos que se crean desde una OT: su lista en `asociados` (useAsociadosDeOrden), el título del chip, la pantalla que los abre y el
// prefijo de lo que esa pantalla espera en el estado de navegación ({prefijo}Id y {prefijo}SoloLectura; ver los hooks use*DesdeNavegacion).
const TIPOS = [
  { clave: "cotizaciones", titulo: "Cotizaciones Asociadas", ruta: "/cotizaciones", tituloChip: "Ver esta cotización", prefijo: "cotizacion" },
  { clave: "ordenesCompra", titulo: "Órdenes de Compra Asociadas", ruta: "/orden-compra", tituloChip: "Ver esta orden de compra", prefijo: "ordenCompra" },
  { clave: "informes", titulo: "Informes Asociados", ruta: "/informes", tituloChip: "Ver este informe", prefijo: "informe" }
];

// Cotizaciones, órdenes de compra e informes asociados a la orden abierta: un chip desplegable de cada tipo (solo aparece el que tiene documentos).
function OrdenAsociados({ asociados, ordenIdActual, soloLectura }) {
  return (
    <>
      {TIPOS.map(({ clave, titulo, ruta, tituloChip, prefijo }) => (
        <OrdenDocumentosAsociados
          key={`${clave}-${ordenIdActual}`} titulo={titulo} documentos={asociados[clave]} ruta={ruta} tituloChip={tituloChip}
          ordenIdActual={ordenIdActual} soloLectura={soloLectura}
          estadoNavegacion={(c, lectura, ordenId) => ({ [`${prefijo}Id`]: c.id, [`${prefijo}SoloLectura`]: lectura, volverOrdenId: ordenId, volverOrdenSoloLectura: lectura })}
        />
      ))}
    </>
  );
}

export default OrdenAsociados;
