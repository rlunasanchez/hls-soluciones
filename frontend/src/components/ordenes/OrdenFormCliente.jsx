import { useState, useEffect } from "react";
import { Link2 } from "lucide-react";
import CampoCatalogo from "../comunes/CampoCatalogo";
import OrdenAdjuntos from "./OrdenAdjuntos";
import OrdenInfoInterna from "./OrdenInfoInterna";
import OrdenBuscadorCliente from "./OrdenBuscadorCliente";
import OrdenDatosCliente from "./OrdenDatosCliente";
import OrdenDatosContacto from "./OrdenDatosContacto";
import OrdenDatosDireccion from "./OrdenDatosDireccion";
import useClienteOT from "./useClienteOT";
import "../../styles/Clientes.css";
import "../../styles/campo-catalogo.css";
import "../../styles/botones.css";
import { toUpper, normalizarRut } from "../../utils/helpers";
import api from "../../services/api";
import { clientePorId } from "../../utils/clientesApi";

function OrdenFormCliente({
  busquedaCliente, setBusquedaCliente,
  mostrarDropdownClientes, setMostrarDropdownClientes,
  clienteSeleccionado,
  clientesFiltrados,
  clienteDropdownRef,
  seleccionarCliente,
  nuevaOrden, setNuevaOrden,
  clienteInactivo = false,
  clienteFijo = false,
  readOnly = false,
  setClienteSeleccionado,
  adjuntos,
  soloEmpresa = false,   // Orden de Compra: el proveedor siempre es una empresa
  etiqueta = "Cliente"   // «Proveedor» en la Orden de Compra
}) {
  const contactosDisponibles = (() => {
    if (!clienteSeleccionado) return [];
    const principalNombre = String(clienteSeleccionado.contacto_nombre || "").toUpperCase().trim();
    const extras = String(clienteSeleccionado.contactos || "")
      .split(";;")
      .map((c) => {
        const p = c.split("|");
        return { nombre: (p[0] || "").toUpperCase().trim(), email: p[1] || "", fono: p[2] || "", cargo: p[3] || "" };
      })
      .filter((c) => c.nombre)
      // El principal ya no viene repetido en la lista, pero por si acaso se descarta por NOMBRE.
      // No por correo: contactos distintos pueden compartir el mismo email.
      .filter((c) => !(principalNombre && c.nombre.toUpperCase().trim() === principalNombre));
    const principal = principalNombre
      ? [{
          nombre: principalNombre,
          email: clienteSeleccionado.contacto_email || "",
          fono: clienteSeleccionado.contacto_fono || "",
          cargo: clienteSeleccionado.contacto_cargo || "",
          principal: true
        }]
      : [];
    return [...principal, ...extras];
  })();

  const normTxt = (s) => String(s || "").toUpperCase().trim();

  // Ver / editar / registrar el cliente desde la OT (modales y sus funciones de guardado)
  const { botonesEditarCliente, abrirRegistrarCliente, abrirDetalleCliente, modalesCliente } = useClienteOT({
    nuevaOrden, setNuevaOrden, clienteSeleccionado, setClienteSeleccionado,
    setBusquedaCliente, normTxt
  });

  // Contacto y dirección de la OT: se eligen (o se corrigen en su ficha) con CampoCatalogo.
  // La OT muestra un contacto y una dirección; si lo elegido estaba entre los "adicionales"
  // de una OT antigua, se saca de ahí.
  // Los campos del contacto / la dirección solo se bloquean cuando el dato viene del buscador o de una OT
  // guardada. Mientras se escribe a mano nunca se bloquean (si no, un registro más corto que lo escrito, o
  // sin ciudad y comuna, dejaba el formulario trabado a la mitad).
  const [contactoAMano, setContactoAMano] = useState(false);
  const [direccionAMano, setDireccionAMano] = useState(false);
  useEffect(() => { setContactoAMano(false); setDireccionAMano(false); }, [nuevaOrden.numeroOrden, clienteSeleccionado?.id]);
  const marcarAMano = (marcar) => (valor) => { marcar(true); setNuevaOrden(valor); };

  const contactoEnOT = (c) => {
    setContactoAMano(false);
    setNuevaOrden((prev) => ({
      ...prev,
      contacto: toUpper(c.nombre), emailContacto: c.email || "", fonoContacto: c.fono || "", cargoContacto: toUpper(c.cargo || ""),
      contactosExtra: (prev.contactosExtra || []).filter((x) => normTxt(x.nombre) !== normTxt(c.nombre))
    }));
  };
  const direccionEnOT = (d) => {
    setDireccionAMano(false);
    setNuevaOrden((prev) => ({
      ...prev,
      direccion: toUpper(d.direccion), ciudad: toUpper(d.ciudad || ""), comuna: toUpper(d.comuna || ""),
      direccionesExtra: (prev.direccionesExtra || []).filter((x) => normTxt(x.direccion) !== normTxt(d.direccion))
    }));
  };

  // Tras editar un contacto/dirección en el catálogo, las listas del cliente seleccionado quedan
  // viejas y el aviso "ya no está vinculado" salta aunque sea el mismo registro: se recargan.
  const refrescarClienteSeleccionado = async () => {
    if (!clienteSeleccionado?.id) return;
    try {
      const actualizado = await clientePorId(clienteSeleccionado.id);
      if (actualizado && setClienteSeleccionado) setClienteSeleccionado(actualizado);
    } catch { /* el aviso se corrige al volver a abrir; no es crítico */ }
  };
  const contactoEditadoEnOT = (c) => { contactoEnOT(c); refrescarClienteSeleccionado(); };
  const direccionEditadaEnOT = (d) => { direccionEnOT(d); refrescarClienteSeleccionado(); };

  // Direcciones vinculadas al cliente (llegan como texto: tipo|direccion|fono|ciudad|comuna)
  const direccionesDelCliente = clienteSeleccionado
    ? String(clienteSeleccionado.direcciones || "").split(";;").map((d) => {
        const p = d.split("|");
        return { direccion: (p[1] || "").toUpperCase().trim(), ciudad: (p[3] || "").toUpperCase().trim(), comuna: (p[4] || "").toUpperCase().trim() };
      }).filter((d) => d.direccion)
    : [];

  // ¿El contacto / la dirección de la OT siguen vinculados a la ficha del cliente?
  const esPersona = nuevaOrden.clienteTipo === "PERSONA";
  const contactoDesvinculado = !esPersona && !!clienteSeleccionado && !!normTxt(nuevaOrden.contacto)
    && !contactosDisponibles.some((c) => normTxt(c.nombre) === normTxt(nuevaOrden.contacto));
  const direccionDesvinculada = !!clienteSeleccionado && !!normTxt(nuevaOrden.direccion)
    && !direccionesDelCliente.some((d) => normTxt(d.direccion) === normTxt(nuevaOrden.direccion));
  const avisoDesvinculado = {
    display: 'inline-flex', alignItems: 'center', height: '24px', boxSizing: 'border-box',
    background: 'var(--warning-light)', color: '#8A4B00', border: '1px solid color-mix(in srgb, var(--warning) 45%, white)',
    borderRadius: 'var(--radius-sm)', padding: '0 10px', fontSize: '.74rem', fontWeight: 600
  };

  // Al abrir la OT (o al volver a la ventana) se vuelve a leer la ficha del cliente: los
  // contactos y direcciones vinculados pueden haber cambiado desde que se cargó la lista,
  // y de eso depende el aviso "ya no está vinculado".
  useEffect(() => {
    const id = clienteSeleccionado?.id;
    if (!id || readOnly) return undefined;
    let vigente = true;
    const refrescar = async () => {
      try {
        const { data } = await api.get(`/api/clientes/${id}`);
        if (!vigente || !data || !setClienteSeleccionado) return;
        setClienteSeleccionado((prev) => (
          prev && prev.id === id && (prev.contactos !== data.contactos || prev.direcciones !== data.direcciones
            || prev.contacto_nombre !== data.contacto_nombre) ? data : prev
        ));
      } catch { /* se queda con los datos que ya hay */ }
    };
    refrescar();
    window.addEventListener("focus", refrescar);
    return () => { vigente = false; window.removeEventListener("focus", refrescar); };
  }, [clienteSeleccionado?.id, readOnly]); // eslint-disable-line react-hooks/exhaustive-deps

  // Vincula al cliente el contacto / dirección que la OT ya tiene: se reutiliza el del
  // catálogo si existe (por nombre / dirección) o se crea, y se enlaza a la ficha.
  const [vinculando, setVinculando] = useState(false);
  // ¿Lo que tiene la OT ya está en el catálogo? Vincular solo se ofrece después de Registrar.
  const [contactoRegistrado, setContactoRegistrado] = useState(null);
  const [direccionRegistrada, setDireccionRegistrada] = useState(null);
  // Si lo que trae la OT (elegido o guardado) está en el catálogo y quedan campos vacíos, se completan con
  // los del registro: los campos quedan bloqueados y no se podrían llenar a mano. Lo escrito a mano no se toca.
  const contactoEnCatalogo = (registrado, reg) => {
    setContactoRegistrado(registrado);
    if (!registrado || !reg || contactoAMano) return;
    setNuevaOrden((prev) => ({
      ...prev,
      emailContacto: prev.emailContacto || reg.email || "",
      fonoContacto: prev.fonoContacto || reg.fono || "",
      cargoContacto: prev.cargoContacto || toUpper(reg.cargo || "")
    }));
  };
  const direccionEnCatalogo = (registrada, reg) => {
    setDireccionRegistrada(registrada);
    if (!registrada || !reg || direccionAMano) return;
    setNuevaOrden((prev) => ({
      ...prev,
      ciudad: prev.ciudad || toUpper(reg.ciudad || ""),
      comuna: prev.comuna || toUpper(reg.comuna || "")
    }));
  };
  // Lo traído del buscador o de una OT guardada (está en el catálogo o vinculado al cliente) no se escribe a
  // mano: para cambiarlo se usa "Editar" o se busca otro. Lo escrito a mano queda libre mientras se escribe.
  const contactoBloqueado = !esPersona && !contactoAMano && !!normTxt(nuevaOrden.contacto)
    && (contactoRegistrado === true || (!!clienteSeleccionado && !contactoDesvinculado));
  const direccionBloqueada = !direccionAMano && !!normTxt(nuevaOrden.direccion)
    && (direccionRegistrada === true || (!!clienteSeleccionado && !direccionDesvinculada));
  // Datos propios del cliente: bloqueados mientras coincidan con su ficha (para cambiarlos, "Editar")
  const dig = (v) => String(v || "").replace(/\D/g, "");
  const igual = (a, b) => !!normTxt(b) && normTxt(a) === normTxt(b);
  const cli = clienteSeleccionado;
  const clienteBloqueado = !!cli && igual(nuevaOrden.cliente, cli.razon_social);
  const rutBloqueado = !!cli && !!normalizarRut(cli.rut) && normalizarRut(nuevaOrden.rut) === normalizarRut(cli.rut);
  const fonoBloqueado = !!cli && !!dig(cli.telefono) && dig(nuevaOrden.fonoPrincipal) === dig(cli.telefono);
  const emailBloqueado = !!cli && !!String(cli.email || "").trim()
    && String(nuevaOrden.email || "").trim().toLowerCase() === String(cli.email).trim().toLowerCase();
  const vincularAlCliente = async (tipo) => {
    if (!clienteSeleccionado?.id || vinculando) return;
    setVinculando(true);
    try {
      const esContacto = tipo === "contactos";
      const body = esContacto
        ? { nombre: nuevaOrden.contacto, email: nuevaOrden.emailContacto, fono: nuevaOrden.fonoContacto, cargo: nuevaOrden.cargoContacto, reutilizar: true }
        : { direccion: nuevaOrden.direccion, ciudad: nuevaOrden.ciudad, comuna: nuevaOrden.comuna, reutilizar: true };
      const { data } = await api.post(`/api/${tipo}`, body);
      await api.post(`/api/clientes/${clienteSeleccionado.id}/${tipo}`, esContacto ? { contacto_id: data.id } : { direccion_id: data.id });
      const actualizado = await clientePorId(clienteSeleccionado.id);
      if (actualizado && setClienteSeleccionado) setClienteSeleccionado(actualizado);
    } catch (err) {
      alert(err.response?.data?.msg || "Error al vincular al cliente.");
    } finally {
      setVinculando(false);
    }
  };

  return (
    <>
    <div className="of-sec primary">
      <OrdenBuscadorCliente
        busquedaCliente={busquedaCliente} setBusquedaCliente={setBusquedaCliente}
        mostrarDropdownClientes={mostrarDropdownClientes} setMostrarDropdownClientes={setMostrarDropdownClientes}
        clienteDropdownRef={clienteDropdownRef} clientesFiltrados={clientesFiltrados} seleccionarCliente={seleccionarCliente}
        clienteSeleccionado={clienteSeleccionado} clienteFijo={clienteFijo} clienteInactivo={clienteInactivo} readOnly={readOnly}
        nuevaOrden={nuevaOrden} abrirDetalleCliente={abrirDetalleCliente}
        botonesEditarCliente={botonesEditarCliente} abrirRegistrarCliente={abrirRegistrarCliente} etiqueta={etiqueta}
      />

      {modalesCliente}

      <OrdenDatosCliente
        nuevaOrden={nuevaOrden} setNuevaOrden={setNuevaOrden} readOnly={readOnly} esPersona={esPersona}
        tieneCliente={!!clienteSeleccionado} soloEmpresa={soloEmpresa} etiqueta={etiqueta}
        bloqueados={{ cliente: clienteBloqueado, rut: rutBloqueado, fono: fonoBloqueado, email: emailBloqueado }}
      />

      {/* Buscadores: contacto y dirección, uno al lado del otro; ambos con lista para ver y elegir */}
      <div className="of-form-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '10px' }}>
          {!esPersona && <CampoCatalogo
            key={`contactos-${clienteSeleccionado?.id || "sin-cliente"}`}
            tipo="contactos"
            etiqueta="Buscar Contacto"
            readOnly={readOnly}
            deCliente={contactosDisponibles}
            actual={nuevaOrden.contacto}
            datosRegistro={{ nombre: nuevaOrden.contacto, email: nuevaOrden.emailContacto, fono: nuevaOrden.fonoContacto, cargo: nuevaOrden.cargoContacto }}
            onElegir={contactoEnOT}
            onActualizado={contactoEditadoEnOT}
            onEnCatalogo={contactoEnCatalogo}
          />}
        <CampoCatalogo
          key={`direcciones-${clienteSeleccionado?.id || "sin-cliente"}`}
          tipo="direcciones"
          etiqueta="Buscar Dirección"
          deCliente={direccionesDelCliente}
          actual={nuevaOrden.direccion}
          readOnly={readOnly}
          datosRegistro={{ direccion: nuevaOrden.direccion, ciudad: nuevaOrden.ciudad, comuna: nuevaOrden.comuna }}
          onElegir={direccionEnOT}
          onActualizado={direccionEditadaEnOT}
          onEnCatalogo={direccionEnCatalogo}
        />
      </div>

      {/* La OT conserva su copia del contacto y la dirección; si ya no están vinculados al
          cliente (se quitaron de su ficha) se avisa, sin borrar nada. */}
      {clienteSeleccionado && (contactoDesvinculado || direccionDesvinculada) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginBottom: '10px' }}>
          {contactoDesvinculado && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={avisoDesvinculado}>
                {!readOnly && contactoRegistrado === false
                  ? "⚠ Este contacto no está vinculado al cliente (primero Regístralo)"
                  : "⚠ Este contacto ya no está vinculado al cliente"}
              </span>
              {!readOnly && contactoRegistrado === true && (
                <button type="button" className="btn-mini btn-mini--success" disabled={vinculando}
                  onClick={() => vincularAlCliente("contactos")} title="Vincular este contacto a la ficha del cliente">
                  <Link2 size={14} /> Vincular al cliente
                </button>
              )}
            </div>
          )}
          {direccionDesvinculada && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={avisoDesvinculado}>
                {!readOnly && direccionRegistrada === false
                  ? "⚠ Esta dirección no está vinculada al cliente (primero Regístrala)"
                  : "⚠ Esta dirección ya no está vinculada al cliente"}
              </span>
              {!readOnly && direccionRegistrada === true && (
                <button type="button" className="btn-mini btn-mini--success" disabled={vinculando}
                  onClick={() => vincularAlCliente("direcciones")} title="Vincular esta dirección a la ficha del cliente">
                  <Link2 size={14} /> Vincular al cliente
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <OrdenDatosContacto nuevaOrden={nuevaOrden} setNuevaOrden={marcarAMano(setContactoAMano)} deshabilitado={readOnly || esPersona || contactoBloqueado} />

      <OrdenDatosDireccion nuevaOrden={nuevaOrden} setNuevaOrden={marcarAMano(setDireccionAMano)} deshabilitado={readOnly || direccionBloqueada} />



    </div>

      {/* Adjuntos e Información Interna son de la OT; la cotización reutiliza este bloque sin ellos */}
      {adjuntos && <OrdenAdjuntos adjuntos={adjuntos} readOnly={readOnly} />}

      {adjuntos && <OrdenInfoInterna nuevaOrden={nuevaOrden} setNuevaOrden={setNuevaOrden} readOnly={readOnly} />}

    </>
  );
}

export default OrdenFormCliente;
