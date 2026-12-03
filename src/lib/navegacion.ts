"use client";
/**
 * Navegación "atrás" de la app.
 * - Guarda en sessionStorage la pila de pantallas visitadas (ruta + filtros).
 * - Atrás (botón del celular, del navegador o los enlaces "Volver") regresa a la pantalla anterior.
 * - Si hay una ventana abierta (menú, editar, agregar), atrás primero la cierra.
 */

export const INICIO = "/";
const CLAVE = "rc:pila";
const CLAVE_REEMPLAZAR = "rc:reemplazar";

function leer(): string[] {
  try {
    const p = JSON.parse(sessionStorage.getItem(CLAVE) || "[]");
    return Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
}

function escribir(p: string[]) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(p.slice(-50)));
  } catch {}
}

/** Pantallas de captura: no se regresa a ellas después de guardar o salir. */
const esTransitoria = (url: string) => url.startsWith("/asegurados/nuevo");

/** Calcula cómo queda la pila al llegar a `url`. */
function apilar(p: string[], url: string, reemplazar: boolean): string[] {
  if (url.split("?")[0] === INICIO) return [INICIO];
  const i = p.lastIndexOf(url);
  if (i >= 0) return p.slice(0, i + 1); // regresó a una pantalla anterior: se descarta lo que había después
  const q = [...p];
  if (q.length && (reemplazar || esTransitoria(q[q.length - 1]))) q.pop();
  q.push(url);
  return q;
}

function leerReemplazar() {
  try {
    return sessionStorage.getItem(CLAVE_REEMPLAZAR) === "1";
  } catch {
    return false;
  }
}

/** Registra la pantalla actual en la pila. */
export function registrar(url: string) {
  escribir(apilar(leer(), url, leerReemplazar()));
  try {
    sessionStorage.removeItem(CLAVE_REEMPLAZAR);
  } catch {}
}

/** La siguiente navegación reemplaza a la pantalla actual (p. ej. tras eliminar o guardar). */
export function reemplazarSiguiente() {
  try {
    sessionStorage.setItem(CLAVE_REEMPLAZAR, "1");
  } catch {}
}

/** Pantalla "padre" cuando no hay historial (por ejemplo al abrir un enlace directo). */
export function padre(url: string): string {
  const [ruta, query = ""] = url.split("?");
  if (ruta.startsWith("/asegurados/nuevo")) {
    const id = new URLSearchParams(query).get("asegurado");
    return id ? `/asegurados/${id}` : "/asegurados";
  }
  if (ruta.startsWith("/asegurados/")) return "/asegurados";
  if (ruta.startsWith("/polizas/")) return "/polizas";
  return INICIO;
}

/** A dónde lleva "atrás" desde la pantalla actual (aunque aún no esté registrada). */
export function anterior(url: string): string {
  const p = leer();
  const q = p[p.length - 1] === url ? p : apilar(p, url, leerReemplazar());
  return q.length > 1 ? q[q.length - 2] : padre(url);
}

/** Quita la pantalla actual de la pila antes de regresar. */
export function sacar(url: string) {
  const p = leer();
  if (p[p.length - 1] === url) {
    p.pop();
    escribir(p);
  }
}

export const urlActual = () => window.location.pathname + window.location.search;

/* ---- Ventanas abiertas (se cierran con atrás) ---- */
const ventanas: { cerrar: () => void }[] = [];

export function abrirVentana(cerrar: () => void) {
  const v = { cerrar };
  ventanas.push(v);
  return () => {
    const i = ventanas.indexOf(v);
    if (i >= 0) ventanas.splice(i, 1);
  };
}

/** Cierra la ventana de arriba. Devuelve true si había alguna. */
export function cerrarVentana(): boolean {
  const v = ventanas.pop();
  if (!v) return false;
  v.cerrar();
  return true;
}

/** Pide ir atrás (lo atiende BotonAtras). */
export const irAtras = () => window.dispatchEvent(new Event("rc:atras"));
