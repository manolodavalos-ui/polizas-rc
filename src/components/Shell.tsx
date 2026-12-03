"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { useVentana } from "@/lib/useVentana";
import BotonAtras from "./BotonAtras";
import BotonSalir from "./BotonSalir";
import { BarChart3, FileText, Info, LayoutDashboard, Menu, Settings, Users, X } from "lucide-react";

const NAV = [
  { href: "/", label: "Tablero", icon: LayoutDashboard },
  { href: "/polizas", label: "Pólizas", icon: FileText },
  { href: "/asegurados", label: "Asegurados", icon: Users },
  { href: "/graficas", label: "Gráficas y análisis", icon: BarChart3 },
  { href: "/configuracion", label: "Configuración", icon: Settings },
  { href: "/acerca", label: "Acerca de", icon: Info },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useVentana(open, () => setOpen(false));
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const nav = (
    <nav className="flex flex-col gap-1 p-3">
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
            active(href) ? "bg-brand/10 text-brand" : "text-fg/80 hover:bg-black/5 dark:hover:bg-white/5"
          }`}
        >
          <Icon size={18} /> {label}
        </Link>
      ))}
    </nav>
  );

  const brand = (
    <Link href="/" className="flex items-center gap-2 px-3 py-4 text-lg font-semibold lg:px-5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" className="h-8 w-8" /> Pólizas RC
      <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs font-normal text-muted dark:bg-white/10">v{process.env.NEXT_PUBLIC_APP_VERSION}</span>
    </Link>
  );

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-line bg-card lg:block">
        {brand}
        {nav}
      </aside>

      <header className="sticky top-0 z-20 flex items-center border-b border-line bg-card px-2 lg:hidden">
        <button aria-label="Abrir menú" className="rounded-lg p-2" onClick={() => setOpen(true)}>
          <Menu />
        </button>
        {brand}
        {pathname === "/" && <BotonSalir className="ml-auto" />}
      </header>

      {open && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-card shadow-xl">
            <div className="flex items-center pl-2">
              <button aria-label="Cerrar menú" className="rounded-lg p-2" onClick={() => setOpen(false)}>
                <X />
              </button>
              {brand}
            </div>
            {nav}
          </aside>
        </div>
      )}

      <Suspense fallback={null}><BotonAtras /></Suspense>
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 p-4 lg:p-8">{children}</main>
    </div>
  );
}
