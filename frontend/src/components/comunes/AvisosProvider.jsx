import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, X } from "lucide-react";
import "../../styles/avisos.css";

export const AvisosContext = createContext(null);

// Cuánto dura cada tipo de aviso en pantalla (ms).
const DURACION = { exito: 4000, aviso: 6000, error: 9000 };
const ICONOS = { exito: CheckCircle2, aviso: AlertTriangle, error: XCircle };
const MAX_VISIBLES = 5;

// Avisos y confirmaciones de todo el sistema (reemplazan los cuadros nativos del navegador): un solo lugar, el mismo estilo en todas las pantallas.
// Se usa con el hook useAvisos(): exito(texto), aviso(texto), error(texto), `await confirmar(texto, { aceptar, cancelar, peligro })` (true/false) y
// `await pedirTexto(texto, { aceptar, tipo })` (el texto escrito, o null si se cancela; tipo "password" oculta lo que se escribe).
// Está montado en main.jsx por encima de todo, así un aviso sobrevive a un cambio de pantalla (por ejemplo «Guardar y salir»).
export default function AvisosProvider({ children }) {
  const [avisos, setAvisos] = useState([]);
  const [pregunta, setPregunta] = useState(null);
  const [valor, setValor] = useState("");
  const preguntaRef = useRef(null);
  const contador = useRef(0);

  const quitar = useCallback((id) => setAvisos((lista) => lista.filter((a) => a.id !== id)), []);
  const mostrar = useCallback((tipo, texto) => {
    const id = ++contador.current;
    const textoFinal = String(texto ?? "");
    // El mismo aviso repetido (por ejemplo al pulsar Guardar varias veces) no se apila: queda uno solo.
    setAvisos((lista) => (lista.some((a) => a.tipo === tipo && a.texto === textoFinal) ? lista : [...lista.slice(-(MAX_VISIBLES - 1)), { id, tipo, texto: textoFinal }]));
    setTimeout(() => quitar(id), DURACION[tipo]);
  }, [quitar]);

  // Cierra la ventana abierta: una confirmación responde true/false y una pregunta de texto responde lo escrito (o null si se cancela).
  const responder = useCallback((aceptado, texto = "") => {
    const actual = preguntaRef.current;
    if (!actual) return;
    preguntaRef.current = null;
    setPregunta(null);
    actual.resolver(actual.campo ? (aceptado ? texto : null) : aceptado);
  }, []);

  const abrir = useCallback((pregunta) => new Promise((resolver) => {
    const anterior = preguntaRef.current;
    if (anterior) anterior.resolver(anterior.campo ? null : false);   // una pregunta nueva cancela la anterior que siguiera abierta
    const nueva = { ...pregunta, resolver };
    preguntaRef.current = nueva;
    setValor("");
    setPregunta(nueva);
  }), []);
  const confirmar = useCallback((texto, { aceptar = "Aceptar", cancelar = "Cancelar", peligro = false } = {}) => abrir({ texto: String(texto ?? ""), aceptar, cancelar, peligro }), [abrir]);
  const pedirTexto = useCallback((texto, { aceptar = "Aceptar", tipo = "text" } = {}) => abrir({ texto: String(texto ?? ""), aceptar, campo: { tipo } }), [abrir]);

  useEffect(() => {
    if (!pregunta) return undefined;
    const tecla = (e) => { if (e.key === "Escape") responder(false); };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [pregunta, responder]);

  const api = useMemo(() => ({
    exito: (texto) => mostrar("exito", texto),
    aviso: (texto) => mostrar("aviso", texto),
    error: (texto) => mostrar("error", texto),
    confirmar,
    pedirTexto,
  }), [mostrar, confirmar, pedirTexto]);

  return (
    <AvisosContext.Provider value={api}>
      {children}

      <div className="avisos-pila" aria-live="polite">
        {avisos.map((a) => {
          const Icono = ICONOS[a.tipo];
          return (
            <div key={a.id} className={`aviso aviso--${a.tipo}`} role={a.tipo === "error" ? "alert" : "status"}>
              <Icono size={18} className="aviso-icono" />
              <span className="aviso-texto">{a.texto}</span>
              <button type="button" className="aviso-cerrar" onClick={() => quitar(a.id)} aria-label="Cerrar aviso"><X size={14} /></button>
            </div>
          );
        })}
      </div>

      {pregunta && (
        <div className="modal-overlay">
          <div className={`confirmar-caja${pregunta.peligro ? " confirmar-caja--peligro" : ""}`} role="alertdialog" aria-modal="true" aria-label="Confirmar">
            <form onSubmit={(e) => { e.preventDefault(); if (!pregunta.campo || valor) responder(true, valor); }}>
              <div className="confirmar-cuerpo">
                <HelpCircle size={22} className="confirmar-icono" />
                <div className="confirmar-contenido">
                  <p className="confirmar-texto">{pregunta.texto}</p>
                  {pregunta.campo && <input type={pregunta.campo.tipo} className="confirmar-campo" autoFocus autoComplete="new-password" value={valor} onChange={(e) => setValor(e.target.value)} aria-label={pregunta.texto} />}
                </div>
              </div>
              <div className="confirmar-botones">
                <button type="button" className="btn-mini btn-mini--neutro" autoFocus={pregunta.peligro} onClick={() => responder(false)}>{pregunta.cancelar || "Cancelar"}</button>
                <button type="submit" className="btn-mini btn-mini--principal" autoFocus={!pregunta.peligro && !pregunta.campo} disabled={!!pregunta.campo && !valor}>{pregunta.aceptar}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AvisosContext.Provider>
  );
}
