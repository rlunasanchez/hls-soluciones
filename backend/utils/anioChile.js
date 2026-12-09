// Año actual en hora de Chile. El servidor (Render) corre en UTC: `new Date().getFullYear()` ya da el año siguiente la noche del 31 de diciembre
// (desde las 21:00 en Chile) y el número de la OT saldría con el año equivocado.
export const anioChile = () => Number(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric" }).format(new Date()));
