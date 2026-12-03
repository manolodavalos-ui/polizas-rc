"use client";
import { useEffect, useRef } from "react";
import { abrirVentana } from "./navegacion";

/** Mientras `abierta` sea true, el botón atrás cierra esta ventana en lugar de cambiar de pantalla. */
export function useVentana(abierta: boolean, cerrar: () => void) {
  const fn = useRef(cerrar);
  useEffect(() => {
    fn.current = cerrar;
  });
  useEffect(() => {
    if (!abierta) return;
    return abrirVentana(() => fn.current());
  }, [abierta]);
}
