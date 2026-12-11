// Qué entra al respaldo de la base de datos (routes/respaldo.js; mismo archivo en `main` y `deploy/cloud`, sin SQL).
// Orden de las tablas: primero las que otras necesitan (clientes antes que sus vínculos y cotizaciones), así el archivo se puede
// restaurar de arriba hacia abajo. Una tabla que exista en la base y no esté en estas listas se agrega al final del respaldo y queda
// anotada en su cabecera: una tabla nueva nunca se olvida en silencio (pero conviene sumarla aquí).
export const TABLAS_RESPALDO = [
  "clientes", "contactos", "direcciones", "equipos",
  "cliente_contactos", "cliente_direcciones",
  "usuarios", "ordenes_trabajo",
  "cotizaciones", "cotizacion_items",
  "ordenes_compra", "ordenes_compra_items",
  "informes_tecnicos", "apuntes"
];

// Tablas que NO se respaldan: los archivos adjuntos de las OT (fotos y PDF, pesados). Decisión del dueño, 11-dic-2026.
export const TABLAS_SIN_RESPALDO = ["orden_adjuntos"];

// Columnas que NO se respaldan (ni se leen de la base): el adjunto antiguo en texto de la OT (los archivos nuevos están en orden_adjuntos).
export const COLUMNAS_SIN_RESPALDO = {
  ordenes_trabajo: ["adjunto"]
};

// Columnas obligatorias cuyo valor NO se respalda: se escribe esta marca en su lugar y el valor real nunca se lee de la base. Son las
// contraseñas cifradas de los usuarios: el archivo no lleva credenciales. La marca no es una contraseña válida, así que al restaurar nadie
// puede entrar hasta que se vuelva a asignar su contraseña (docs/RESPALDO.md).
export const COLUMNAS_CON_MARCA = {
  usuarios: { password: "!CONTRASENA-NO-RESPALDADA!" }
};

// Tablas sin columna `id`: se leen ordenadas por su clave (vínculos cliente-contacto y cliente-dirección).
export const CLAVE_DE_LECTURA = {
  cliente_contactos: ["cliente_id", "contacto_id"],
  cliente_direcciones: ["cliente_id", "direccion_id"]
};

export const FILAS_POR_LOTE = 500;       // filas leídas de la base de una vez
export const FILAS_POR_INSERT = 100;     // filas por sentencia INSERT del archivo
export const RESPALDOS_POR_HORA = 5;     // tope de respaldos por hora (protección)
