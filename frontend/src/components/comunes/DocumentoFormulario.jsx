import { X, Save, FileDown } from "lucide-react";
import OrdenFormCliente from "../ordenes/OrdenFormCliente";
import DocItems from "./DocItems";
import { capitalizarNombre } from "../../utils/helpers";
import { evitarEnvioConEnter } from "../../utils/teclado";

// Formulario de un documento comercial (Cotización u Orden de Compra; nuevo, ver o editar). El cliente (o proveedor), el contacto y
// la dirección son los mismos componentes de la OT; `form` es lo que devuelve useDocumentoFormulario.
// - nombre: "Cotización" / "Orden de Compra" (título y botón Guardar); `articulo`: "Nueva" / "Nuevo".
// - badge: texto opcional junto al título (p. ej. «Asociada a OT N° …»).
// - autor: { etiqueta, nombre } opcional; muestra en la cabecera, a la derecha, quien hizo el documento (como «Técnico: …» en la OT).
// - clienteProps: props extra del bloque de cliente (la OC: soloEmpresa y etiqueta «Proveedor»).
// - children: lo que va bajo el cliente en la columna izquierda (Ejecutivo y condiciones); itemsProps: opciones de DocItems.
// - derecha: contenido propio de la columna derecha en lugar de los ítems (el Informe Técnico no tiene ítems ni montos).
function DocumentoFormulario({ form, onPDF, nombre, articulo = "Nueva", badge = "", autor = null, clienteProps = {}, itemsProps = {}, derecha = null, children }) {
  const {
    documento, setDocumento, soloLectura, editingId, guardando,
    clienteSeleccionado, setClienteSeleccionado, clienteInactivo,
    busquedaCliente, setBusquedaCliente, mostrarDropdownClientes, setMostrarDropdownClientes,
    clienteDropdownRef, clientesFiltrados, seleccionarCliente,
    cerrarFormulario, guardarDocumento
  } = form;

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "12px" }}>
      <div className="of-wrap">
        <form onSubmit={guardarDocumento} onKeyDown={evitarEnvioConEnter} className="of-form" noValidate>
          <div className="of-head">
            <h2>
              {soloLectura ? `Ver ${nombre}` : editingId ? `Editar ${nombre}` : `${articulo} ${nombre}`}
              {badge && (
                <span style={{ marginLeft: 8, fontWeight: 600, fontSize: "0.75rem", color: "var(--white)", background: "rgba(255,255,255,0.22)", padding: "2px 8px", borderRadius: 999 }}>
                  {badge}
                </span>
              )}
            </h2>
            {autor?.nombre ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontWeight: 600, fontSize: "0.75rem", color: "var(--white)", background: "rgba(255,255,255,0.22)", padding: "2px 8px", borderRadius: 999 }}>
                  {autor.etiqueta}: {capitalizarNombre(autor.nombre)}
                </span>
                <button type="button" className="of-head-close" onClick={cerrarFormulario}><X size={18} /></button>
              </div>
            ) : (
              <button type="button" className="of-head-close" onClick={cerrarFormulario}><X size={18} /></button>
            )}
          </div>

          <div className="of-cols of-cols-cot">
            <div className="of-col-left" style={{ minWidth: 0 }}>
              <OrdenFormCliente
                busquedaCliente={busquedaCliente} setBusquedaCliente={setBusquedaCliente}
                mostrarDropdownClientes={mostrarDropdownClientes} setMostrarDropdownClientes={setMostrarDropdownClientes}
                clienteSeleccionado={clienteSeleccionado} setClienteSeleccionado={setClienteSeleccionado}
                clientesFiltrados={clientesFiltrados} clienteDropdownRef={clienteDropdownRef}
                seleccionarCliente={seleccionarCliente} clienteInactivo={clienteInactivo}
                nuevaOrden={documento} setNuevaOrden={setDocumento} readOnly={soloLectura}
                {...clienteProps}
              />
              {children}
            </div>
            <div className="of-col-right" style={{ minWidth: 0 }}>
              {derecha ?? <DocItems documento={documento} setDocumento={setDocumento} soloLectura={soloLectura} {...itemsProps} />}
            </div>
          </div>

          <div className="of-sub">
            <button type="button" className="of-btn-c" onClick={cerrarFormulario}>
              <X size={16} /> {soloLectura ? "Cerrar" : "Cancelar"}
            </button>
            {!soloLectura && (
              <button type="button" className="of-btn-s" onClick={(e) => guardarDocumento(e, true)} disabled={guardando}>
                <Save size={16} /> {guardando ? "Guardando..." : (editingId ? "Guardar Cambios" : "Guardar")}
              </button>
            )}
            {!soloLectura && (
              <button type="submit" className="of-btn-p" disabled={guardando}>
                <Save size={16} /> {guardando ? "Guardando..." : (editingId ? "Cerrar" : `Guardar ${nombre}`)}
              </button>
            )}
            {editingId && (
              <button type="button" className="of-btn-c" onClick={onPDF}>
                <FileDown size={16} /> PDF
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default DocumentoFormulario;
