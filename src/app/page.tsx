import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm text-center">
        <div className="text-5xl mb-4">🐱</div>
        <h1 className="text-2xl font-bold text-slate-900">Compras Gatil</h1>
        <p className="mt-2 text-slate-500">
          Control de inventario y compras del Centro de Investigación Felina
        </p>

        <div className="mt-10 flex flex-col gap-4">
          <Link
            href="/solicitar"
            className="w-full rounded-xl bg-indigo-600 px-6 py-4 text-lg font-semibold text-white shadow-sm active:bg-indigo-700"
          >
            Reportar material
          </Link>
          <Link
            href="/admin"
            className="w-full rounded-xl border border-slate-300 bg-white px-6 py-4 text-lg font-semibold text-slate-700 shadow-sm active:bg-slate-100"
          >
            Panel administrador
          </Link>
        </div>
      </div>
    </div>
  );
}
