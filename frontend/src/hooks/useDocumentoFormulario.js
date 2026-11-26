import { useState, useRef, useCallback, useEffect } from "react";
import api from "../services/api";
import { invalidar } from "../services/cache";
import { parseToken } from "../utils/helpers";
import { clienteDeOrden } from "../utils/clientesApi";
import { datosAlElegirCliente } from "../utils/ordenFormato";
import useBusquedaApi from "./useBusquedaApi";
import useClicFuera from "./useClicFuera";

// Estado y acciones del formulario de un documento comercial (Cotización u Orden de Compra; nuevo, ver o editar): el formulario, el
// cliente (o proveedor) elegido con su buscador en el servidor, de dónde se entró (listado u OT) y guardar.
// cfg = { ruta ("/api/cotizaciones"), vacio(), aFormulario(doc, tipoCliente), aPayload(form), buscarClientes (query del buscador, p. ej. "tipo=EMPRESA"),
//         invalidarRutas, textos: { guardada, actualizada, errorGuardar }, navigate, alGuardar(eraNuevo) }.
// `alGuardar` refresca el listado. «Volver a la OT» (origenOT) solo lo usa la Cotización.
export default function useDocumentoFormulario(cfg) {
  const { ruta, vacio, aFormulario, aPayload, textos, navigate, alGuardar, invalidarRutas = [], buscarClientes = "" } = cfg;
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [soloLectura, setSoloLectura] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const guardandoRef = useRef(false);
  const [documento, setDocumento] = useState(vacio);

  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [clienteInactivo, setClienteInactivo] = useState(false);
  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [mostrarDropdownClientes, setMostrarDropdownClientes] = useState(false);
  const clienteDropdownRef = useRef(null);
  useClicFuera(clienteDropdownRef, useCallback(() => setMostrarDropdownClientes(false), []));
  const [resultadosCliente] = useBusquedaApi("/api/clientes", busquedaCliente, { extra: buscarClientes });
  const clientesFiltrados = busquedaCliente.length >= 2 ? resultadosCliente : [];

  // "Por dónde entré al formulario": desde la OT (Cancelar/Guardar vuelven a ella) o desde el listado.
  const [origenOT, setOrigenOT] = useState(false);
  const [ordenOrigen, setOrdenOrigen] = useState(null);

  // Nombre y email del ejecutivo salen de la BD (/perfil) para reflejar los cambios de Usuarios sin
  // cerrar sesión; si falla, del token.
  const perfilRef = useRef(null);
  const cargarPerfil = useCallback(async () => {
    if (perfilRef.current) return perfilRef.current;
    try {
      perfilRef.current = (await api.get("/api/auth/perfil")).data;
    } catch {
      const t = parseToken();
      perfilRef.current = { usuario: t.usuario, nombre: t.nombre, email: t.email };
    }
    return perfilRef.current;
  }, []);
  useEffect(() => { cargarPerfil(); }, [cargarPerfil]);

  const nuevoDocumento = () => {
    const base = vacio();
    const p = perfilRef.current;
    if (p) {
      base.ejecutivo = p.nombre || p.usuario || base.ejecutivo;
      base.ejecutivoEmail = p.email || base.ejecutivoEmail;
    }
    return base;
  };

  // Si en el formulario se registra o cambia el cliente, el documento queda con su id.
  useEffect(() => {
    if (clienteSeleccionado?.id) setDocumento((prev) => (prev.clienteId === clienteSeleccionado.id ? prev : { ...prev, clienteId: clienteSeleccionado.id }));
  }, [clienteSeleccionado?.id]);

  const limpiarFormulario = () => {
    setEditingId(null);
    setSoloLectura(false);
    setClienteSeleccionado(null);
    setClienteInactivo(false);
    setBusquedaCliente("");
    setOrigenOT(false);
    setOrdenOrigen(null);
  };

  // Abre el formulario con un documento ya armado y su cliente (nuevo desde la OT o desde Clientes).
  const abrirConDatos = ({ datos, cliente = null, desdeOT = false }) => {
    limpiarFormulario();
    setClienteSeleccionado(cliente);
    setOrigenOT(desdeOT);
    setDocumento(datos);
    setMostrarFormulario(true);
  };

  const abrirNuevo = async () => {
    await cargarPerfil();
    abrirConDatos({ datos: nuevoDocumento() });
  };

  const cargarDocumento = async (fila, readOnly) => {
    const c = (await api.get(`${ruta}/${fila.id}`)).data;
    const { cliente, inactivo } = await clienteDeOrden({ cliente_id: c.cliente_id, cliente: c.cliente });
    limpiarFormulario();
    setEditingId(c.id);
    setSoloLectura(readOnly);
    setClienteSeleccionado(cliente);
    setClienteInactivo(inactivo);
    setDocumento(aFormulario(c, cliente?.tipo));
    setMostrarFormulario(true);
  };

  // Elegir un cliente: se llevan sus datos propios; el contacto y la dirección se eligen aparte
  // (una persona trae la suya). Mismas reglas que la OT (datosAlElegirCliente).
  const seleccionarCliente = (cliente) => {
    const mismoCliente = clienteSeleccionado?.id === cliente.id;
    setClienteSeleccionado(cliente);
    setClienteInactivo(false);
    setBusquedaCliente("");
    setMostrarDropdownClientes(false);
    setDocumento((prev) => ({ ...prev, clienteId: cliente.id, ...datosAlElegirCliente(cliente, { editando: true, mismoCliente }) }));
  };

  const cerrarFormulario = () => {
    const vuelveAOT = origenOT;
    const destino = ordenOrigen;
    setMostrarFormulario(false);
    setDocumento(vacio());
    limpiarFormulario();
    if (vuelveAOT) {
      // Desde el chip "Cotizaciones Asociadas" de una OT puntual se reabre en el mismo modo (Ver/Editar).
      navigate("/orden-trabajo", destino ? { state: { verOrdenId: destino.id, verOrdenSoloLectura: destino.soloLectura } } : undefined);
    }
  };

  const guardarDocumento = async (e, mantener = false) => {
    e.preventDefault();
    if (guardandoRef.current) return;
    const eraNuevo = !editingId;
    guardandoRef.current = true;
    setGuardando(true);
    try {
      const payload = aPayload(documento);
      let idActual = editingId;
      if (editingId) {
        await api.put(`${ruta}/${editingId}`, payload);
      } else {
        idActual = (await api.post(ruta, payload)).data.id;
        setEditingId(idActual);
      }
      // Otras listas que dependen de este documento (el listado de OT marca las órdenes con cotizaciones) están en caché: se invalidan.
      invalidarRutas.forEach(invalidar);
      if (mantener) {
        const origenAntes = origenOT;
        await cargarDocumento({ id: idActual }, false);
        setOrigenOT(origenAntes);
      } else {
        alert(eraNuevo ? textos.guardada : textos.actualizada);
        const vuelveAOT = origenOT;
        cerrarFormulario();
        if (!vuelveAOT) alGuardar(eraNuevo);
      }
    } catch (err) {
      console.error("Error al guardar:", err);
      alert(err.response?.data?.msg || textos.errorGuardar);
    } finally {
      guardandoRef.current = false;
      setGuardando(false);
    }
  };

  return {
    mostrarFormulario, editingId, soloLectura, guardando,
    documento, setDocumento,
    clienteSeleccionado, setClienteSeleccionado, clienteInactivo,
    busquedaCliente, setBusquedaCliente, mostrarDropdownClientes, setMostrarDropdownClientes,
    clienteDropdownRef, clientesFiltrados, seleccionarCliente,
    setOrigenOT, setOrdenOrigen, cargarPerfil, nuevoDocumento,
    abrirNuevo, abrirConDatos, cargarDocumento, cerrarFormulario, guardarDocumento
  };
}
