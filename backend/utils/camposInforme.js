// Campos de un informe técnico y armado de su INSERT / UPDATE (como camposOrdenCompra.js). Lo común a los documentos
// (tercero/contacto/dirección, ejecutivo y el armado del SQL) está en documentoComercial.js. El informe es una carta al cliente
// creada desde una OT: guarda una copia (snapshot) del cliente (empresa o persona) con su contacto y dirección y de los 9 datos
// de la OT que lleva: equipo, marca, modelo, serie, nivel de tinta, contador de páginas, N° de OT, fecha de ingreso y falla.
// No tiene ítems ni montos. Este archivo es idéntico en `main` (MySQL) y en `deploy/cloud` (PostgreSQL).
import { tal, texto, CAMPOS_TERCERO, CAMPOS_EJECUTIVO, CAMPOS_GUIA_FACTURA } from "./documentoComercial.js";

export const CAMPOS = [
  ["fecha_emision", "fechaEmision", tal],
  ["atencion", "atencion", texto],
  ...CAMPOS_TERCERO,
  ["equipo", "equipo", texto],
  ["marca", "marca", texto],
  ["modelo", "modelo", texto],
  ["serie", "serie", texto],
  ["nivel_tinta", "nivelTinta", texto],
  ["contador_paginas", "contadorPaginas", texto],
  ["fecha_ingreso", "fechaIngreso", texto],
  ["falla", "falla", texto],
  ["conclusion", "conclusion", texto],
  ...CAMPOS_EJECUTIVO,
  ...CAMPOS_GUIA_FACTURA,
  ["orden_id", "ordenId", texto],
  ["orden_numero", "ordenNumero", texto],
];
