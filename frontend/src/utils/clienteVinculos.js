// Contactos y direcciones vinculados a un cliente tal como llegan del servidor (texto), convertidos a listas.
// Funciones puras: las usan la OT, la Cotización y la Orden de Compra (OrdenFormCliente).

// Contactos del cliente: el principal (contacto_nombre) primero y los demás (texto "nombre|email|fono|cargo;;…").
export function contactosDeCliente(cliente) {
  if (!cliente) return [];
  const principalNombre = String(cliente.contacto_nombre || "").toUpperCase().trim();
  const extras = String(cliente.contactos || "")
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
        email: cliente.contacto_email || "",
        fono: cliente.contacto_fono || "",
        cargo: cliente.contacto_cargo || "",
        principal: true
      }]
    : [];
  return [...principal, ...extras];

}

// Direcciones vinculadas al cliente (llegan como texto: tipo|direccion|fono|ciudad|comuna)
export function direccionesDeCliente(cliente) {
  return cliente
    ? String(cliente.direcciones || "").split(";;").map((d) => {
        const p = d.split("|");
        return { direccion: (p[1] || "").toUpperCase().trim(), ciudad: (p[3] || "").toUpperCase().trim(), comuna: (p[4] || "").toUpperCase().trim() };
      }).filter((d) => d.direccion)
    : [];
}
