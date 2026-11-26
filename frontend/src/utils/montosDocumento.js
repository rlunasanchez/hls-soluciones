// Montos y formato de números comunes a los documentos comerciales (Cotización y Orden de Compra), en el formulario y en el PDF.
// Funciones puras, sin imports: el PDF y las pruebas las cargan solas.

export const clp = (n) => Math.round(Number(n) || 0).toLocaleString("es-CL");
export const soloDigitos = (v) => String(v || "").replace(/[^0-9]/g, "");
export const clpInput = (v) => {
  const digitos = soloDigitos(v);
  return digitos ? Number(digitos).toLocaleString("es-CL") : "";
};

// Vista previa de los montos en el formulario, con la MISMA regla que el servidor (backend/utils/cotizacionTotales.js),
// que es quien los calcula y guarda al grabar: total de cada ítem redondeado, neto = suma de los ítems, IVA redondeado.
// El PDF no calcula: lee los montos guardados. ivaPorcentaje 0 = documento exento.
export function calcularTotales(items, ivaPorcentaje = 19) {
  const neto = (Array.isArray(items) ? items : []).reduce((suma, i) => {
    const cantidad = Math.max(0, Number(i.cantidad) || 0);
    const unitario = Math.max(0, Math.round(Number(i.neto) || 0));
    const descuentoPct = Math.min(100, Math.max(0, Number(i.descuento) || 0));
    return suma + Math.round(cantidad * unitario * (1 - descuentoPct / 100));
  }, 0);
  const iva = Math.round((neto * ivaPorcentaje) / 100);
  return { neto, iva, total: neto + iva };
}
