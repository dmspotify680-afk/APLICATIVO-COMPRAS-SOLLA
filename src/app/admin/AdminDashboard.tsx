"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Solicitud = {
  id: number;
  material: string;
  cantidad: string;
  solicitante: string | null;
  observacion: string | null;
  resuelto: number;
  createdAt: string;
  resolvedAt: string | null;
};

const POLL_INTERVAL_MS = 10_000;

function formatDate(iso: string) {
  return new Date(iso + "Z").toLocaleString("es", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboard() {
  const router = useRouter();
  const [items, setItems] = useState<Solicitud[] | null>(null);
  const [error, setError] = useState("");
  const [busyIds, setBusyIds] = useState<Set<number>>(new Set());
  const [showResueltos, setShowResueltos] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/solicitudes", { cache: "no-store" });
    if (res.status === 401) {
      router.refresh();
      return;
    }
    if (!res.ok) {
      setError("No se pudo cargar la lista");
      return;
    }
    const data = (await res.json()) as Solicitud[];
    setItems(data);
    setError("");
  }, [router]);

  useEffect(() => {
    const initialLoad = setTimeout(load, 0);
    pollRef.current = setInterval(load, POLL_INTERVAL_MS);
    return () => {
      clearTimeout(initialLoad);
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [load]);

  function setBusy(id: number, busy: boolean) {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function toggleResuelto(item: Solicitud) {
    setBusy(item.id, true);
    const nextResuelto = item.resuelto ? 0 : 1;
    setItems(
      (prev) =>
        prev?.map((i) =>
          i.id === item.id ? { ...i, resuelto: nextResuelto } : i
        ) ?? prev
    );
    await fetch(`/api/solicitudes/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resuelto: Boolean(nextResuelto) }),
    });
    setBusy(item.id, false);
    load();
  }

  async function eliminar(id: number) {
    if (!confirm("¿Eliminar esta solicitud?")) return;
    setBusy(id, true);
    setItems((prev) => prev?.filter((i) => i.id !== id) ?? prev);
    await fetch(`/api/solicitudes/${id}`, { method: "DELETE" });
    setBusy(id, false);
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  const pendientes = items?.filter((i) => !i.resuelto) ?? [];
  const resueltos = items?.filter((i) => i.resuelto) ?? [];

  return (
    <div className="flex flex-1 flex-col px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Compras pendientes
            </h1>
            <p className="text-sm text-slate-500">Panel administrador</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-3 py-1 text-sm font-bold text-white min-w-[2.5rem]">
              {pendientes.length}
            </span>
            <button
              onClick={logout}
              className="text-sm text-slate-500 underline"
            >
              Salir
            </button>
          </div>
        </header>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {items === null && !error && (
          <p className="mt-8 text-center text-slate-400">Cargando...</p>
        )}

        {items !== null && (
          <>
            <section className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Pendientes ({pendientes.length})
              </h2>
              {pendientes.length === 0 ? (
                <p className="mt-3 text-sm text-slate-400">
                  No hay solicitudes pendientes 🎉
                </p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {pendientes.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <button
                        onClick={() => toggleResuelto(item)}
                        disabled={busyIds.has(item.id)}
                        aria-label="Marcar como comprado"
                        className="mt-0.5 h-6 w-6 shrink-0 rounded-full border-2 border-slate-300 active:border-indigo-500 disabled:opacity-50"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900">
                          {item.material}{" "}
                          <span className="font-normal text-slate-500">
                            · {item.cantidad}
                          </span>
                        </p>
                        {(item.solicitante || item.observacion) && (
                          <p className="mt-0.5 text-sm text-slate-500">
                            {item.solicitante && <>Solicita: {item.solicitante}. </>}
                            {item.observacion}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                      <button
                        onClick={() => eliminar(item.id)}
                        disabled={busyIds.has(item.id)}
                        aria-label="Eliminar"
                        className="shrink-0 rounded-lg px-2 py-1 text-slate-400 active:bg-red-50 active:text-red-600 disabled:opacity-50"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="mt-8">
              <button
                onClick={() => setShowResueltos((v) => !v)}
                className="flex w-full items-center justify-between text-sm font-semibold uppercase tracking-wide text-slate-500"
              >
                <span>Resueltos ({resueltos.length})</span>
                <span>{showResueltos ? "▲" : "▼"}</span>
              </button>
              {showResueltos && (
                <ul className="mt-3 flex flex-col gap-2">
                  {resueltos.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-100 p-4"
                    >
                      <button
                        onClick={() => toggleResuelto(item)}
                        disabled={busyIds.has(item.id)}
                        aria-label="Marcar como pendiente"
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white disabled:opacity-50"
                      >
                        ✓
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-500 line-through">
                          {item.material}{" "}
                          <span className="font-normal">· {item.cantidad}</span>
                        </p>
                        {item.resolvedAt && (
                          <p className="mt-1 text-xs text-slate-400">
                            Resuelto: {formatDate(item.resolvedAt)}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => eliminar(item.id)}
                        disabled={busyIds.has(item.id)}
                        aria-label="Eliminar"
                        className="shrink-0 rounded-lg px-2 py-1 text-slate-400 active:bg-red-50 active:text-red-600 disabled:opacity-50"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
