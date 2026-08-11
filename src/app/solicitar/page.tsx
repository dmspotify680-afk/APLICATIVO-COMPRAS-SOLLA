"use client";

import Link from "next/link";
import { useState } from "react";

export default function SolicitarPage() {
  const [material, setMaterial] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [solicitante, setSolicitante] = useState("");
  const [observacion, setObservacion] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ material, cantidad, solicitante, observacion }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Error al enviar la solicitud");
      }

      setStatus("sent");
      setMaterial("");
      setCantidad("");
      setSolicitante("");
      setObservacion("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Error desconocido");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-xl font-bold text-slate-900">¡Solicitud enviada!</h1>
        <p className="mt-2 text-slate-500">
          Gracias, tu reporte ya está en la lista de compras pendientes.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-8 w-full max-w-xs rounded-xl bg-indigo-600 px-6 py-4 text-lg font-semibold text-white shadow-sm active:bg-indigo-700"
        >
          Reportar otro material
        </button>
        <Link href="/" className="mt-4 text-slate-500 underline">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-6 py-10">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="text-xl font-bold text-slate-900">Reportar material</h1>
        <p className="mt-1 text-sm text-slate-500">
          Cuéntanos qué se está acabando o se necesita.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Material <span className="text-red-500">*</span>
            </label>
            <input
              required
              type="text"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="Ej: Guantes de nitrilo talla M"
              className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Cantidad requerida <span className="text-red-500">*</span>
            </label>
            <input
              required
              type="text"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              placeholder="Ej: 2 cajas"
              className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              ¿Quién lo solicita?{" "}
              <span className="text-slate-400 font-normal">(opcional)</span>
            </label>
            <input
              type="text"
              value={solicitante}
              onChange={(e) => setSolicitante(e.target.value)}
              placeholder="Tu nombre"
              className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Observación{" "}
              <span className="text-slate-400 font-normal">(opcional)</span>
            </label>
            <textarea
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              placeholder="Detalles adicionales..."
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {status === "error" && (
            <p className="text-sm text-red-600">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="mt-2 w-full rounded-xl bg-indigo-600 px-6 py-4 text-lg font-semibold text-white shadow-sm active:bg-indigo-700 disabled:opacity-60"
          >
            {status === "sending" ? "Enviando..." : "Enviar solicitud"}
          </button>
        </form>

        <Link href="/" className="mt-6 block text-center text-slate-500 underline">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
