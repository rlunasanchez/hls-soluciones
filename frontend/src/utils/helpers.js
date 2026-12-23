import { ROLES } from "./roles";
export const toUpper = (v) => (v || "").toUpperCase();

// Solo para mostrar: el técnico se guarda en mayúsculas (mismo criterio que
// el resto del campo), pero en pantalla/PDF se muestra Nombre Apellido con
// cada palabra capitalizada.
export const capitalizarNombre = (v) =>
  (v || "")
    .toLowerCase()
    .replace(/(^|\s)([a-záéíóúñ])/g, (_, sep, letra) => sep + letra.toUpperCase());

// Aplica transformación (mayúsculas + regex opcional) directamente en el input
// y restaura el caret para evitar que React lo mueva al final.
export const upperInput = (e, regex) => {
  const el = e.target;
  let val = String(el.value || "").toUpperCase();
  if (regex) val = val.replace(regex, "");
  if (el.value !== val) {
    // El caret hay que leerlo ANTES de reasignar el.value: asignar .value
    // mueve el cursor al final por sí solo, así que leerlo después siempre
    // daba el final (la "restauración" no restauraba nada).
    const pos = el.selectionStart;
    el.value = val;
    // selection API no existe en inputs type="email"/number/date: sin try/catch el
    // onChange lanzaría y el input controlado congelaría lo tecleado
    try {
      el.setSelectionRange(Math.min(pos ?? val.length, val.length), Math.min(pos ?? val.length, val.length));
    } catch { /* tipos sin selección */ }
  }
  return val;
};

// Calcula el dígito verificador (módulo 11) de un RUT chileno
const calcularDV = (cuerpo) => {
  let suma = 0, mul = 2;
  const digitos = String(cuerpo).split("").reverse().join("");
  for (let i = 0; i < digitos.length; i++) {
    suma += parseInt(digitos[i], 10) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const res = 11 - (suma % 11);
  return res === 11 ? "0" : res === 10 ? "K" : String(res);
};

// Normaliza un RUT para comparaciones de unicidad: solo dígitos + K en mayúscula.
// Ignora puntos, guiones, espacios y el caso del DV: "12.345.678-k", "12345678-K" y
// "12345678k" quedan como "12345678K"
export const normalizarRut = (v) =>
  String(v || "").toUpperCase().replace(/[^0-9K]/g, "");

// Valida formato básico de email: texto@texto.texto (vacío es válido, se valida aparte)
export const validarEmail = (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());

export const validarRUT = (rut) => {
  if (!rut) return false;
  const limpio = rut.replace(/\./g, "").toUpperCase();
  const match = limpio.match(/^(\d+)-([K0-9])$/);
  if (!match) return false;
  const num = parseInt(match[1], 10);
  if (num < 100000) return false;
  return match[2] === calcularDV(num);
};

// Formatea progresivamente un RUT con puntos mientras se escribe (igual que el formulario
// de nuevo cliente): el usuario escribe números/K/guion y los puntos se agregan solos
export const RUT_MAX_LARGO = 12;   // 8 dígitos con puntos, el guion y el verificador
export const formatearRutInput = (valor) => {
  let v = (valor || "").toUpperCase().replace(/[^0-9K-]/g, "");
  if (v.length > RUT_MAX_LARGO) v = v.slice(0, RUT_MAX_LARGO);
  const partes = v.split("-");
  if (partes.length === 2) {
    if (partes[1].length > 1) partes[1] = partes[1][0];
    if (partes[0].length > 0)
      partes[0] = partes[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
  } else if (partes.length === 1 && partes[0].length > 0) {
    partes[0] = partes[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
  }
  return partes.join("-");
};

// Aviso del RUT al salir del campo: texto vacío si está bien o vacío el campo.
export const mensajeErrorRut = (val) => {
  if (!val) return "";
  const limpio = val.replace(/\./g, "").toUpperCase();
  const tieneGuion = limpio.includes("-");
  if (/^(\d+)-([K0-9])$/.test(limpio)) return validarRUT(val) ? "" : "RUT inválido";
  if (tieneGuion) return "RUT inválido";
  return limpio.length >= 5 ? "Falta el guion y dígito verificador" : "";
};

// El cuerpo del token va en base64url y UTF-8: atob() solo entrega bytes (Latin-1) y rompía la ñ y las tildes del nombre («ZUÑIGA» salía «ZUIGA»).
const decodificarCuerpoToken = (token) => {
  const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder("utf-8").decode(bytes));
};

export const parseToken = () => {
  const token = localStorage.getItem("token");
  if (!token) return { usuario: "Usuario", nombre: "", email: "", rol: ROLES.TECNICO };
  try {
    const payload = decodificarCuerpoToken(token);
    return { usuario: payload.usuario, nombre: payload.nombre || "", email: payload.email || "", rol: payload.rol || ROLES.TECNICO };
  } catch {
    return { usuario: "Usuario", nombre: "", email: "", rol: ROLES.TECNICO };
  }
};

export const cerrarSesion = () => {
  localStorage.removeItem("token");
  window.location.href = "/login";
};
