// Enter dentro de un campo de texto de un formulario grande (buscadores de cliente, equipo, contacto…) no debe guardar el formulario.
// Se pone como onKeyDown del <form>. Solo frena los campos que pertenecen a ESE formulario: el Enter de un modal con su propio form sigue funcionando.
export const evitarEnvioConEnter = (e) => {
  if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.form === e.currentTarget) e.preventDefault();
};
