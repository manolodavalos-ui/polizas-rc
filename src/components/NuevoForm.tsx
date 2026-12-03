"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { reemplazarSiguiente } from "@/lib/navegacion";
import Volver from "./Volver";
import { crearAsegurado, crearPoliza, eliminarAsegurado, subirDocumentos } from "@/lib/datos";
import AseguradoCamposForm, { aseguradoVacio, limpiarAsegurado } from "./AseguradoCampos";
import PolizaCamposForm, { limpiarPoliza, polizaVacia } from "./PolizaForm";

export default function NuevoForm({ existente }: { existente: { id: string; nombre: string } | null }) {
  const router = useRouter();
  const [aseg, setAseg] = useState(aseguradoVacio);
  const [pol, setPol] = useState(polizaVacia);
  const [pdfPoliza, setPdfPoliza] = useState<File | null>(null);
  const [pdfTarjeta, setPdfTarjeta] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    let creadoId: string | null = null;
    try {
      const datosAseg = limpiarAsegurado(aseg);
      let aseguradoId = existente?.id;
      if (!aseguradoId) aseguradoId = creadoId = await crearAsegurado(datosAseg);
      const polizaId = await crearPoliza({
        ...limpiarPoliza(pol),
        asegurado_id: aseguradoId,
        asegurado_nombre: existente?.nombre ?? datosAseg.nombre,
      });
      const archivos = [
        ...(pdfPoliza ? [{ file: pdfPoliza, tipo: "poliza" }] : []),
        ...(pdfTarjeta ? [{ file: pdfTarjeta, tipo: "tarjeta" }] : []),
      ];
      await subirDocumentos(archivos, { poliza_id: polizaId, asegurado_id: aseguradoId });
      reemplazarSiguiente();
      router.replace(`/asegurados/${aseguradoId}`);
    } catch (err) {
      // Si falló al crear un asegurado nuevo, no dejarlo a medias
      if (creadoId) await eliminarAsegurado(creadoId).catch(() => undefined);
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={guardar} className="mx-auto max-w-2xl space-y-4">
      <Volver etiquetas={existente ? { [`/asegurados/${existente.id}`]: existente.nombre } : {}} />
      <h1 className="text-2xl font-semibold">{existente ? "Agregar póliza" : "Nuevo asegurado"}</h1>

      {!existente && (
        <section className="card space-y-3">
          <h2 className="font-semibold">1. Datos del asegurado</h2>
          <AseguradoCamposForm value={aseg} onChange={setAseg} />
        </section>
      )}

      <section className="card space-y-3">
        <h2 className="font-semibold">{existente ? "1" : "2"}. Póliza</h2>
        <PolizaCamposForm value={pol} onChange={setPol} />
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">{existente ? "2" : "3"}. Documentos (PDF)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Póliza / carátula</label>
            <input type="file" accept=".pdf,image/*" className="input" onChange={(e) => setPdfPoliza(e.target.files?.[0] ?? null)} />
          </div>
          <div>
            <label className="label">Tarjeta médica (opcional)</label>
            <input type="file" accept=".pdf,image/*" className="input" onChange={(e) => setPdfTarjeta(e.target.files?.[0] ?? null)} />
          </div>
        </div>
      </section>

      {error && <p className="text-sm text-rose-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <Volver texto="Cancelar" className="btn-ghost" />
        <button className="btn-primary" disabled={busy}>{busy ? "Guardando…" : "Guardar"}</button>
      </div>
    </form>
  );
}
