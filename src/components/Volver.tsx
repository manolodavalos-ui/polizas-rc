"use client";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { anterior, irAtras, padre } from "@/lib/navegacion";

const NOMBRES: Record<string, string> = {
  "/": "Tablero",
  "/polizas": "Pólizas",
  "/asegurados": "Asegurados",
  "/graficas": "Gráficas",
  "/configuracion": "Configuración",
  "/acerca": "Acerca de",
};

function nombre(url: string, etiquetas: Record<string, string>) {
  const ruta = url.split("?")[0];
  if (etiquetas[ruta]) return etiquetas[ruta];
  if (NOMBRES[ruta]) return NOMBRES[ruta];
  if (ruta.startsWith("/asegurados/nuevo")) return "Nuevo asegurado";
  if (ruta.startsWith("/asegurados/")) return "Asegurado";
  if (ruta.startsWith("/polizas/")) return "Póliza";
  return "Atrás";
}

/**
 * Enlace "← pantalla anterior". Hace lo mismo que el botón atrás del celular.
 * `etiquetas` permite mostrar nombres, p. ej. { "/asegurados/abc": "Juan Pérez" }.
 */
export default function Volver({ etiquetas = {}, texto, className }: {
  etiquetas?: Record<string, string>;
  texto?: string;
  className?: string;
}) {
  const pathname = usePathname();
  // Al cambiar de pantalla, la barra de direcciones se actualiza después del primer render
  const search = typeof window !== "undefined" && window.location.pathname === pathname ? window.location.search : "";
  const destino = typeof window === "undefined" ? padre(pathname) : anterior(pathname + search);
  return (
    <a
      href={destino}
      onClick={(e) => {
        e.preventDefault();
        irAtras();
      }}
      className={className ?? "inline-flex items-center gap-1 text-sm text-muted hover:text-fg"}
    >
      {texto ?? <><ArrowLeft size={16} /> {nombre(destino, etiquetas)}</>}
    </a>
  );
}
