import { useState, useEffect, useRef, useCallback } from "react";
import api from "../services/api";
import useBusquedaApi from "./useBusquedaApi";
import useEquiposOT from "./useEquiposOT";
import useClicFuera from "./useClicFuera";
import { clienteDeOrden } from "../utils/clientesApi";
import { verificarEquipo } from "../utils/equiposApi";
import { hoyIso } from "../utils/fechas";
import { ordenAFormulario, insumosDeOrden, ordenVacia, insumosVacios, ordenParaCliente, tecnicoDeSesion, datosAlElegirCliente } from "../utils/ordenFormato";

// Estado y acciones del formulario de la OT: abrir una orden nueva o guardada (editar / ver), elegir cliente,
// limpiar y cerrar. La pantalla (OrdenTrabajo.jsx) solo lo dibuja. `alCerrar(vinoDeOtraPantalla)` lo decide la pantalla.
export default function useOrdenFormulario({ alCerrar }) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editingId, setEditingId] = useState(null);
  // Id de la orden abierta en Editar o en Ver (editingId queda en null en Ver): sirve para consultar sus documentos y adjuntos asociados.
  const [ordenIdActual, setOrdenIdActual] = useState(null);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [clienteFijo, setClienteFijo] = useState(false);
  const [equipoFijo, setEquipoFijo] = useState(false);
  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [mostrarDropdownClientes, setMostrarDropdownClientes] = useState(false);
  const [clienteInactivo, setClienteInactivo] = useState(false);
  const [soloLectura, setSoloLectura] = useState(false);
  const [insumos, setInsumos] = useState(insumosVacios);   // se muestran de a 2; hasta MAX_INSUMOS
  const [insumosVisibles, setInsumosVisibles] = useState(2);
  const [nuevaOrden, setNuevaOrden] = useState(() => ordenVacia(tecnicoDeSesion()));
  const clienteDropdownRef = useRef(null);

  // Equipos: lista del mantenedor, buscador por modelo, elegir y registrar equipo
  const equipos = useEquiposOT({ nuevaOrden, setNuevaOrden });

  // Si el cliente de la OT ya está seleccionado (se registró de nuevo o se eligió otro), deja de estar "desactivado".
  useEffect(() => {
    if (clienteSeleccionado) setClienteInactivo(false);
  }, [clienteSeleccionado]);

  useClicFuera(clienteDropdownRef, useCallback(() => setMostrarDropdownClientes(false), []));

  // Buscador de cliente: consulta al servidor desde 2 caracteres (hasta 10 resultados). null mientras responde.
  const [resultadosCliente] = useBusquedaApi("/api/clientes", busquedaCliente);
  const clientesFiltrados = busquedaCliente.length >= 2 ? resultadosCliente : [];

  const siguienteNumeroOrden = async () => {
    try {
      const res = await api.get("/api/ordenes/siguiente-numero");
      return res.data.numeroOrden;
    } catch {
      return `OT-${new Date().getFullYear()}-0001`;
    }
  };

  // Abre una OT nueva, en blanco o (clienteInicial) con los datos de un cliente que viene desde Clientes.
  const abrirNuevaOrden = async (clienteInicial = null) => {
    const numeroOt = await siguienteNumeroOrden();
    setNuevaOrden({
      ...ordenVacia(tecnicoDeSesion()),
      ...(clienteInicial ? ordenParaCliente(clienteInicial) : {}),
      numeroOrden: numeroOt,
      fecha: hoyIso()
    });
    setEditingId(null);
    setOrdenIdActual(null);
    setSoloLectura(false);
    setClienteSeleccionado(clienteInicial);
    setClienteFijo(false);
    setEquipoFijo(false);
    setClienteInactivo(false);
    setBusquedaCliente("");
    equipos.setBusquedaModelo("");
    equipos.setEquiposModeloSugeridos([]);
    setInsumos(insumosVacios());
    setInsumosVisibles(2);
    setMostrarFormulario(true);
  };

  // Abre una orden guardada. modo "editar" la deja editable; "ver", en solo lectura.
  // El listado no trae los adjuntos (pesados): la orden completa se pide recién al abrirla.
  const cargarOrden = async (ordenListado, modo) => {
    const { data: orden } = await api.get(`/api/ordenes/${ordenListado.id}`);
    // ¿El equipo de la OT está en el mantenedor? Se comprueba antes de abrirla para que sus campos aparezcan ya bloqueados.
    const equipoDelMantenedor = await verificarEquipo(orden);

    setSoloLectura(modo === "ver");
    setEditingId(modo === "editar" ? orden.id : null);
    setOrdenIdActual(orden.id);
    setClienteFijo(false);
    setEquipoFijo(false);
    setMostrarFormulario(true);

    // Los campos de la OT son una copia (snapshot): no se pisan con datos frescos del cliente/equipo
    setNuevaOrden(ordenAFormulario(orden));
    equipos.refrescarEquipo(equipoDelMantenedor);

    // Cliente asociado: se busca en el servidor por id o, si ese id ya no existe (se borró y se registró de nuevo), por nombre.
    const { cliente: seleccionado, inactivo } = await clienteDeOrden(orden);
    setClienteSeleccionado(seleccionado);
    setClienteInactivo(inactivo);
    setBusquedaCliente("");

    const { insumos: lista, visibles } = insumosDeOrden(orden);
    setInsumos(lista);
    setInsumosVisibles(visibles);
  };

  const editarOrden = (orden) => cargarOrden(orden, "editar");
  const verOrden = (orden) => cargarOrden(orden, "ver");

  // Elegir cliente y cargar sus datos (qué campos cambian: ver datosAlElegirCliente)
  const seleccionarCliente = (cliente) => {
    const mismoCliente = clienteSeleccionado?.id === cliente.id;
    setClienteSeleccionado(cliente);
    setClienteInactivo(false);
    setBusquedaCliente("");
    setMostrarDropdownClientes(false);
    if (!editingId) equipos.setBusquedaModelo("");   // OT desde cero: además se limpia el equipo elegido
    setNuevaOrden((prev) => ({ ...prev, ...datosAlElegirCliente(cliente, { editando: !!editingId, mismoCliente }) }));
  };

  const resetFormulario = () => {
    setNuevaOrden(ordenVacia(tecnicoDeSesion()));
    setInsumos(insumosVacios());
    setInsumosVisibles(2);
    setClienteSeleccionado(null);
    setClienteFijo(false);
    setEquipoFijo(false);
    setBusquedaCliente("");
    equipos.setBusquedaModelo("");
    equipos.setEquiposModeloSugeridos([]);
    equipos.setMostrarDropdownModelo(false);
    setClienteInactivo(false);
    setEditingId(null);
  };

  // Cierra el formulario (X o Cancelar/Cerrar) y avisa a la pantalla si se había llegado desde Clientes o Cotizaciones.
  const cerrarFormulario = () => {
    const navState = window.history.state?.usr;
    const vinoDeOtraPantalla = !!(navState?.cliente || navState?.orden);
    setMostrarFormulario(false);
    resetFormulario();
    setOrdenIdActual(null);
    setSoloLectura(false);
    window.history.replaceState({}, document.title);
    alCerrar(vinoDeOtraPantalla);
  };

  return {
    mostrarFormulario, setMostrarFormulario, editingId, setEditingId, ordenIdActual,
    clienteSeleccionado, setClienteSeleccionado, clienteFijo, equipoFijo, clienteInactivo, soloLectura, setSoloLectura,
    busquedaCliente, setBusquedaCliente, mostrarDropdownClientes, setMostrarDropdownClientes, clienteDropdownRef, clientesFiltrados,
    insumos, setInsumos, insumosVisibles, setInsumosVisibles, nuevaOrden, setNuevaOrden, equipos,
    abrirNuevaOrden, editarOrden, verOrden, seleccionarCliente, resetFormulario, cerrarFormulario
  };
}
