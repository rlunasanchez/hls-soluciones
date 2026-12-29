import { useState, useRef, useCallback, useEffect } from "react";
import api from "../services/api";
import { invalidar } from "../services/cache";
import { cargarPerfilSesion } from "../utils/perfilSesion";
import { clienteDeOrden } from "../utils/clientesApi";
import { datosAlElegirCliente } from "../utils/ordenFormato";
import useBusquedaApi from "./useBusquedaApi";
import useClicFuera from "./useClicFuera";
import useAvisos from "./useAvisos";

// Estado y acciones del formulario de un documento comercial (Cotización u Orden de Compra; nuevo, ver o editar): el formulario, el
// cliente (o proveedor) elegido con su buscador en el servidor, de dónde se entró (listado u OT) y guardar.
// cfg = { ruta ("/api/cotizaciones"), vacio(), aFormulario(doc, tipoCliente), aPayload(form), buscarClientes (query del buscador, p. ej. "tipo=EMPRESA"),
//         invalidarRutas, textos: { guardada, actualizada, errorGuardar, duplicada(folio) }, origen, alGuardar(eraNuevo),
//         duplicar(form, base) (opcional: arma el formulario de la copia con «Duplicar»; solo la cotización lo usa) }.
// `alGuardar` refresca el listado. `origen` (opcional) permite que una pantalla vuelva a donde estaba al cerrar (la Cotización vuelve a la OT):
// { activo, setActivo(bool), limpiar(), alCerrar() -> función que navega, o null }. Ver useCotizacionFormulario.
export default function useDocumentoFormulario(cfg) {
  const avisos = useAvisos();
  const { ruta, vacio, aFormulario, aPayload, textos, alGuardar, origen, invalidarRutas = [], buscarClientes = "", duplicar } = cfg;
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

  // Nombre y email del ejecutivo salen de la BD (/perfil) para reflejar los cambios de Usuarios sin
  // cerrar sesión; si falla, del token.
  const perfilRef = useRef(null);
  const cargarPerfil = useCallback(async () => {
    if (perfilRef.current) return perfilRef.current;
    perfilRef.current = await cargarPerfilSesion();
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
    origen?.limpiar();
  };

  // Abre el formulario con un documento ya armado y su cliente (nuevo desde la OT o desde Clientes). `conOrigen`: al cerrar vuelve al origen.
  const abrirConDatos = ({ datos, cliente = null, conOrigen = false }) => {
    limpiarFormulario();
    setClienteSeleccionado(cliente);
    origen?.setActivo(conOrigen);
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

  // «Duplicar»: abre un documento NUEVO con los mismos datos (cliente, contacto, dirección e ítems) de uno guardado. No se guarda nada hasta pulsar
  // Guardar, así que el folio nuevo lo asigna el servidor entonces y cancelar no gasta un folio.
  const duplicarDocumento = async (fila) => {
    try {
      const c = (await api.get(`${ruta}/${fila.id}`)).data;
      const { cliente, inactivo } = await clienteDeOrden({ cliente_id: c.cliente_id, cliente: c.cliente });
      await cargarPerfil();
      // El folio que recibirá (el servidor lo confirma al guardar); si no se puede consultar, el aviso va sin número.
      const folio = await api.get(`${ruta}/siguiente-folio`).then((r) => r.data.folio).catch(() => null);
      abrirConDatos({ datos: duplicar(aFormulario(c, cliente?.tipo), nuevoDocumento()), cliente });
      setClienteInactivo(inactivo);
      avisos.aviso(textos.duplicada(folio));
    } catch (err) {
      console.error("Error al duplicar:", err);
      avisos.error(err.response?.data?.msg || "No se pudo duplicar");
    }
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
    const volver = origen?.alCerrar();   // se prepara antes de limpiar el origen
    setMostrarFormulario(false);
    setDocumento(vacio());
    limpiarFormulario();
    volver?.();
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
        const origenAntes = !!origen?.activo;
        await cargarDocumento({ id: idActual }, false);
        origen?.setActivo(origenAntes);
      } else {
        avisos.exito(eraNuevo ? textos.guardada : textos.actualizada);
        const vuelveAlOrigen = !!origen?.activo;
        cerrarFormulario();
        if (!vuelveAlOrigen) alGuardar(eraNuevo);
      }
    } catch (err) {
      console.error("Error al guardar:", err);
      avisos.error(err.response?.data?.msg || textos.errorGuardar);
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
    cargarPerfil, nuevoDocumento,
    abrirNuevo, abrirConDatos, cargarDocumento, duplicarDocumento, cerrarFormulario, guardarDocumento
  };
}
