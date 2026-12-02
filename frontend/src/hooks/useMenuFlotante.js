import { useState, useRef, useEffect, useLayoutEffect } from "react";

// Menú desplegable «Acciones» de las filas de los listados (y el «Más» de la OT): abrir/cerrar, cerrar al hacer clic fuera y
// posicionarlo con `position: fixed` junto a su botón (hacia arriba si no cabe abajo). Lo usan todos los menús de acciones.
// Devuelve { abierto, setAbierto, pos, btnRef, menuRef, toggle }: btnRef va en el botón, menuRef en el desplegable y
// style={{ position: "fixed", top: pos.top, left: pos.left }} en el desplegable.
export default function useMenuFlotante() {
  const [abierto, setAbierto] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (btnRef.current && btnRef.current.contains(event.target)) return;
      if (menuRef.current && menuRef.current.contains(event.target)) return;
      setAbierto(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useLayoutEffect(() => {
    if (!abierto || !btnRef.current || !menuRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const menuHeight = menuRef.current.offsetHeight;
    const left = Math.min(Math.max(rect.right - 140, 4), window.innerWidth - 140);
    let top = rect.bottom + 4;
    if (top + menuHeight > window.innerHeight) {
      top = Math.max(rect.top - menuHeight - 4, 4);
    }
    setPos({ top, left });
  }, [abierto]);

  const toggle = (e) => {
    e.stopPropagation();
    setAbierto((v) => !v);
  };

  return { abierto, setAbierto, pos, btnRef, menuRef, toggle };
}
