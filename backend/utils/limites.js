// Topes de las consultas (un solo lugar): ningún pedido devuelve más filas que esto.
export const LIMITE_PAGINA = 100;                  // máximo de filas por página de un listado
export const LIMITE_SIN_FILTROS = 100;             // lo que devuelve una lista pedida sin parámetros
export const LIMITE_SUGERENCIAS = 50;              // máximo de sugerencias de un buscador
export const SUGERENCIAS_POR_DEFECTO = 20;         // catálogos y equipos
export const BUSQUEDA_CLIENTES_POR_DEFECTO = 10;   // buscador de cliente
export const LIMITE_APUNTES = 500;                 // notas de la agenda en un rango de fechas

// El límite pedido en la URL (?limite=), con un valor por defecto y un máximo.
export const leerLimite = (query, porDefecto, maximo) => Math.min(Math.max(parseInt(query.limite, 10) || porDefecto, 1), maximo);
