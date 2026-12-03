"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { anterior, cerrarVentana, INICIO, registrar, sacar } from "@/lib/navegacion";
import { useVentana } from "@/lib/useVentana";

/**
 * Botón "atrás" (celular, navegador y enlaces "Volver"):
 * 1. Si hay una ventana abierta (menú, editar, agregar), la cierra.
 * 2. Fuera del tablero: regresa a la pantalla anterior (o a la pantalla "padre" si no hay historial).
 * 3. En el tablero: pregunta si desea salir.
 *
 * Cada pantalla deja encima una entrada "guardia" en el historial para atrapar el atrás sin salir de la app.
 */
export default function BotonAtras() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const router = useRouter();
  const url = pathname + (query ? `?${query}` : "");
  const actual = useRef(url);
  const pagina = useRef<{ href: string; state: unknown } | null>(null); // entrada real de la pantalla actual
  const saliendo = useRef(false);
  const sinGuardia = useRef(false); // tras intentar cerrar, deja que el siguiente "atrás" cierre la app
  const [preguntar, setPreguntar] = useState(false);
  const [aviso, setAviso] = useState(false);

  useVentana(preguntar, () => setPreguntar(false));
  useVentana(aviso, () => setAviso(false));

  useEffect(() => {
    actual.current = url;
    registrar(url);
    if (url !== INICIO) sinGuardia.current = false;
    const { __guardia, ...state } = window.history.state ?? {};
    void __guardia;
    pagina.current = { href: window.location.href, state };
    // Se repite al tocar la pantalla: Chrome ignora entradas creadas sin interacción del usuario.
    guardia();
    window.addEventListener("pointerdown", guardia, true);
    return () => window.removeEventListener("pointerdown", guardia, true);
  }, [url]);

  function guardia() {
    if (saliendo.current || sinGuardia.current || window.history.state?.__guardia) return;
    window.history.pushState({ ...window.history.state, __guardia: true }, "");
  }

  useEffect(() => {
    /** Se queda en la pantalla: repone su URL (si el atrás llegó a otra entrada) y la guardia. */
    function quedarse() {
      const p = pagina.current;
      if (p && window.location.href !== p.href) window.history.pushState(p.state, "", p.href);
      guardia();
    }

    function onPop(e: PopStateEvent) {
      e.stopImmediatePropagation();
      if (saliendo.current) {
        window.history.back();
        return;
      }
      if (cerrarVentana()) return quedarse();
      if (actual.current === INICIO) {
        quedarse();
        setPreguntar(true);
        return;
      }
      const destino = anterior(actual.current);
      sacar(actual.current);
      router.replace(destino);
    }

    // Enlaces "Volver": hacen lo mismo que el botón atrás
    function onAtras() {
      if (window.history.state?.__guardia) window.history.back();
      else onPop(new PopStateEvent("popstate"));
    }
    const onSalir = () => setPreguntar(true);
    // Escape (teclado de PC) cierra la ventana abierta
    const onTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape" && cerrarVentana()) e.preventDefault();
    };
    window.addEventListener("keydown", onTecla);
    window.addEventListener("popstate", onPop, true);
    window.addEventListener("rc:atras", onAtras);
    window.addEventListener("rc:salir", onSalir);
    return () => {
      window.removeEventListener("keydown", onTecla);
      window.removeEventListener("popstate", onPop, true);
      window.removeEventListener("rc:atras", onAtras);
      window.removeEventListener("rc:salir", onSalir);
    };
  }, [router]);

  function quedarseEnApp() {
    setPreguntar(false);
  }

  function salir() {
    setPreguntar(false);
    // Cierra la app sin cerrar sesión: intenta cerrar la ventana y, si el sistema no lo permite,
    // regresa por el historial hasta salir de la app.
    window.close();
    saliendo.current = true;
    window.history.back();
    setTimeout(() => {
      saliendo.current = false;
      // Si seguimos aquí, el sistema no permitió cerrar: el siguiente "atrás" la cierra
      if (document.visibilityState === "visible") {
        sinGuardia.current = true;
        setAviso(true);
      }
    }, 1500);
  }

  if (aviso) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setAviso(false)}>
        <div className="card w-full max-w-xs space-y-4" onClick={(e) => e.stopPropagation()}>
          <p className="text-sm">Tu teléfono no permite que la app se cierre sola. Presiona el botón atrás o inicio para cerrarla. Tu sesión sigue activa.</p>
          <div className="flex justify-end"><button className="btn-primary" onClick={() => setAviso(false)}>Entendido</button></div>
        </div>
      </div>
    );
  }
  if (!preguntar) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={quedarseEnApp}>
      <div className="card w-full max-w-xs space-y-4" onClick={(e) => e.stopPropagation()}>
        <p className="font-medium">¿Desea cerrar la aplicación?</p>
        <div className="flex justify-end gap-2">
          <button className="btn-ghost" onClick={quedarseEnApp}>Cancelar</button>
          <button className="btn-primary" onClick={salir}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}
