import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList } from "lucide-react";
import api from "../services/api";
import { tecnicoDeSesion } from "../utils/ordenFormato";
import '../styles/OrdenTrabajo.css';
import "../styles/ordenes-componentes.css";
import HeaderModulo from "../components/comunes/HeaderModulo";
import OrdenLista from "../components/ordenes/OrdenLista";
import OrdenFormDatos from "../components/ordenes/OrdenFormDatos";
import OrdenFormCliente from "../components/ordenes/OrdenFormCliente";
import OrdenFormEquipo from "../components/ordenes/OrdenFormEquipo";
import OrdenFormInsumos from "../components/ordenes/OrdenFormInsumos";
import OrdenFormAveria from "../components/ordenes/OrdenFormAveria";
import ModalOpcionesPDF from "../components/ordenes/ModalOpcionesPDF";
import OrdenFormCabecera from "../components/ordenes/OrdenFormCabecera";
import OrdenAsociados from "../components/ordenes/OrdenAsociados";
import OrdenFormBotones from "../components/ordenes/OrdenFormBotones";
import OrdenFormObservaciones from "../components/ordenes/OrdenFormObservaciones";
import useAsociadosDeOrden from "../hooks/useAsociadosDeOrden";
import useOrdenDesdeNavegacion from "../hooks/useOrdenDesdeNavegacion";
import useGuardarOrden from "../hooks/useGuardarOrden";
import useTomarOrden from "../hooks/useTomarOrden";
import useAdjuntosOrden from "../hooks/useAdjuntosOrden";
import useOrdenesListado from "../hooks/useOrdenesListado";
import useOrdenFormulario from "../hooks/useOrdenFormulario";
import useAvisos from "../hooks/useAvisos";
import { evitarEnvioConEnter } from "../utils/teclado";


function OrdenTrabajo() {
  const avisos = useAvisos();
  const navigate = useNavigate();
  const [ordenParaPDF, setOrdenParaPDF] = useState(null);

  // Listado de órdenes: carga, filtros y paginación
  const {
    loading, fetchOrdenes, ordenesPag, totalPaginas, paginaActual, setPaginaActual,
    filtroNumeroOrden, setFiltroNumeroOrden, filtroCliente, setFiltroCliente, filtroSerie, setFiltroSerie,
    filtroEstado, setFiltroEstado, filtroGarantia, setFiltroGarantia,
    filtroFechaDesde, setFiltroFechaDesde, filtroFechaHasta, setFiltroFechaHasta
  } = useOrdenesListado();

  // Formulario: estado y acciones (abrir, elegir cliente, limpiar, cerrar). Si se vino de Clientes o Cotizaciones, al cerrar se vuelve a Clientes;
  // si no, se refresca la lista para reflejar lo guardado con "Guardar Cambios".
  const {
    mostrarFormulario, setMostrarFormulario, editingId, setEditingId, ordenIdActual,
    clienteSeleccionado, setClienteSeleccionado, clienteFijo, equipoFijo, clienteInactivo, soloLectura, setSoloLectura,
    busquedaCliente, setBusquedaCliente, mostrarDropdownClientes, setMostrarDropdownClientes, clienteDropdownRef, clientesFiltrados,
    insumos, setInsumos, insumosVisibles, setInsumosVisibles, nuevaOrden, setNuevaOrden, equipos,
    abrirNuevaOrden, editarOrden, verOrden, seleccionarCliente, resetFormulario, cerrarFormulario
  } = useOrdenFormulario({
    alCerrar: (vinoDeOtraPantalla) => { if (vinoDeOtraPantalla) navigate("/clientes"); else fetchOrdenes(); }
  });
  const {
    equipoExistente, refrescarEquipo,
    busquedaModelo, setBusquedaModelo, mostrarDropdownModelo, setMostrarDropdownModelo,
    equiposModeloFiltrados, equipoModeloDropdownRef, seleccionarEquipoPorModelo, registrarEquipoEnMantenedor
  } = equipos;

  const asociados = useAsociadosDeOrden(ordenIdActual);

  // Adjuntos de la orden abierta (archivos aparte de la OT; los antiguos se migran al abrirla en Editar)
  const adjuntos = useAdjuntosOrden({
    ordenId: ordenIdActual, activo: mostrarFormulario, soloLectura, antiguos: nuevaOrden.adjuntosAntiguos,
    alMigrar: () => setNuevaOrden((prev) => ({ ...prev, adjuntosAntiguos: [] }))
  });

  // Abrir lo que viene desde Clientes o Cotizaciones (orden a editar, volver a una OT, OT nueva de un cliente)
  useOrdenDesdeNavegacion({ setMostrarFormulario, setEditingId, editarOrden, verOrden, abrirNuevaOrden });

  const eliminarOrden = async (id) => {
    if (!(await avisos.confirmar("¿Está seguro de eliminar esta orden de trabajo?", { aceptar: "Eliminar", peligro: true }))) return;
    try {
      await api.delete(`/api/ordenes/${id}`);
      fetchOrdenes();
    } catch (err) {
      console.error("Error al eliminar orden:", err);
      avisos.error("Error al eliminar la orden");
    }
  };

  // «Tomar esta OT»: el técnico pasa a ser quien tiene la sesión; se refresca el listado y, si está abierta, la cabecera del formulario
  const { tomar } = useTomarOrden({
    alTomar: (orden, nombre) => {
      fetchOrdenes();
      if (orden.id === editingId) setNuevaOrden((prev) => ({ ...prev, tecnicoAsignado: nombre }));
    }
  });

  // Guardar la orden, y generar su PDF o ir a crear una cotización
  const { guardando, guardarOrden, generarPDFOrdenActual, irAInformeOrdenActual, irACotizacionOrdenActual, irAOrdenCompraOrdenActual } = useGuardarOrden({
    nuevaOrden, insumos, clienteSeleccionado, editingId, setEditingId, editarOrden,
    abrirPDF: setOrdenParaPDF,
    subirAdjuntos: adjuntos.subirPendientes,
    irACotizacion: (orden) => navigate('/cotizaciones', { state: { orden } }),
    irAOrdenCompra: (orden) => navigate('/orden-compra', { state: { orden } }),
    irAInforme: (orden) => navigate('/informes', { state: { orden } }),
    // Guardar (a diferencia de Cancelar/X) siempre deja en el mantenedor de OT, aunque se haya creado
    // desde Clientes — para eso está el listado de OT. Una orden nueva queda primera (el backend ordena
    // por id DESC): saltar a la página 1 para verla. Al editar se conserva la página del usuario.
    alTerminar: (eraOrdenNueva) => {
      setMostrarFormulario(false);
      resetFormulario();
      setSoloLectura(false);
      window.history.replaceState({}, document.title);
      if (eraOrdenNueva) setPaginaActual(1);
      fetchOrdenes();
    }
  });

  return (
    <div className="container" style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <HeaderModulo titulo="Orden de Trabajo" Icono={ClipboardList} />

      {!mostrarFormulario ? (
          <div className="ot-list-wrap">
          <OrdenLista
            ordenes={ordenesPag}
            loading={loading}
            filtroNumeroOrden={filtroNumeroOrden}
            onFiltroChange={setFiltroNumeroOrden}
            filtroCliente={filtroCliente}
            onFiltroClienteChange={setFiltroCliente}
            filtroSerie={filtroSerie}
            onFiltroSerieChange={setFiltroSerie}
            filtroEstado={filtroEstado}
            onFiltroEstadoChange={setFiltroEstado}
            filtroGarantia={filtroGarantia}
            onFiltroGarantiaChange={setFiltroGarantia}
            filtroFechaDesde={filtroFechaDesde}
            onFiltroFechaDesdeChange={setFiltroFechaDesde}
            filtroFechaHasta={filtroFechaHasta}
            onFiltroFechaHastaChange={setFiltroFechaHasta}
            onLimpiar={() => { setFiltroNumeroOrden(""); setFiltroCliente(""); setFiltroSerie(""); setFiltroEstado("todos"); setFiltroGarantia("todos"); setFiltroFechaDesde(""); setFiltroFechaHasta(""); }}
            onNueva={() => abrirNuevaOrden()}
            paginaActual={paginaActual}
            totalPaginas={totalPaginas}
            onPageChange={setPaginaActual}
            onVer={verOrden}
            onEditar={editarOrden}
            onEliminar={eliminarOrden}
            onInforme={(orden) => navigate('/informes', { state: { orden } })}
            onCotizacion={(orden) => navigate('/cotizaciones', { state: { orden } })}
            onOrdenCompra={(orden) => navigate('/orden-compra', { state: { orden } })}
            onPDF={setOrdenParaPDF}
            onTomar={tomar}
          />
          </div>
        ) : (
          /* Formulario para crear orden */
          <>
          <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '12px' }}>
            <div className="of-wrap">
              <OrdenFormCabecera
                soloLectura={soloLectura} editingId={editingId}
                tecnico={ordenIdActual ? nuevaOrden.tecnicoAsignado : tecnicoDeSesion()}
                cantidadCotizaciones={asociados.cotizaciones.length} cantidadOrdenesCompra={asociados.ordenesCompra.length} cantidadInformes={asociados.informes.length} onCerrar={cerrarFormulario}
              />
            <form onSubmit={guardarOrden} onKeyDown={evitarEnvioConEnter} className="of-form" noValidate>
              <div className="of-col-full">
                <OrdenFormDatos
                  nuevaOrden={nuevaOrden}
                  setNuevaOrden={setNuevaOrden}
                  readOnly={soloLectura}
                />
              </div>

              <div className="of-cols">
                <div className="of-col-left">
                <OrdenFormCliente
                  busquedaCliente={busquedaCliente}
                  setBusquedaCliente={setBusquedaCliente}
                  mostrarDropdownClientes={mostrarDropdownClientes}
                  setMostrarDropdownClientes={setMostrarDropdownClientes}
                  clienteSeleccionado={clienteSeleccionado}
                  clientesFiltrados={clientesFiltrados}
                  clienteDropdownRef={clienteDropdownRef}
                  seleccionarCliente={seleccionarCliente}
                  nuevaOrden={nuevaOrden}
                  setNuevaOrden={setNuevaOrden}
                  clienteInactivo={clienteInactivo}
                  clienteFijo={clienteFijo}
                  readOnly={soloLectura}
                  setClienteSeleccionado={setClienteSeleccionado}
                  adjuntos={adjuntos}
                />

                <OrdenAsociados asociados={asociados} ordenIdActual={ordenIdActual} soloLectura={soloLectura} />
                </div>

                <div className="of-col-right">
                <OrdenFormEquipo
                  busquedaModelo={busquedaModelo}
                  setBusquedaModelo={setBusquedaModelo}
                  mostrarDropdownModelo={mostrarDropdownModelo}
                  setMostrarDropdownModelo={setMostrarDropdownModelo}
                  equiposModeloFiltrados={equiposModeloFiltrados}
                  equipoModeloDropdownRef={equipoModeloDropdownRef}
                  seleccionarEquipoPorModelo={seleccionarEquipoPorModelo}
                  nuevaOrden={nuevaOrden}
                  setNuevaOrden={setNuevaOrden}
                  readOnly={soloLectura}
                  equipoFijo={equipoFijo}
                  editingId={editingId}
                  onRegistrarEquipo={registrarEquipoEnMantenedor}
                  equipoExistente={equipoExistente}
                  onEquipoCambiado={refrescarEquipo}
                />

                <OrdenFormInsumos
                  insumos={insumos}
                  insumosVisibles={insumosVisibles}
                  setInsumosVisibles={setInsumosVisibles}
                  setInsumos={setInsumos}
                  readOnly={soloLectura}
                />

                  <OrdenFormAveria
                    nuevaOrden={nuevaOrden}
                    setNuevaOrden={setNuevaOrden}
                    readOnly={soloLectura}
                  />

                  <OrdenFormObservaciones
                    nuevaOrden={nuevaOrden}
                    setNuevaOrden={setNuevaOrden}
                    readOnly={soloLectura}
                  />
                </div>
              </div>

              <OrdenFormBotones
                soloLectura={soloLectura} editingId={editingId} guardando={guardando}
                onCerrar={cerrarFormulario} onGuardarCambios={(e) => guardarOrden(e, true)}
                onPDF={generarPDFOrdenActual} onInforme={irAInformeOrdenActual} onCotizacion={irACotizacionOrdenActual} onOrdenCompra={irAOrdenCompraOrdenActual}
                onTomar={() => tomar({ id: editingId, numeroOrden: nuevaOrden.numeroOrden })} tecnicoGuardado={nuevaOrden.tecnicoAsignado}
              />
            </form>
            </div>
          </div></>
        )}

      {ordenParaPDF && (
        <ModalOpcionesPDF orden={ordenParaPDF} onClose={() => setOrdenParaPDF(null)} />
      )}
    </div>
  );
}

export default OrdenTrabajo;