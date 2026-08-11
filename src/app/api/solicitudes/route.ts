import { NextRequest, NextResponse } from "next/server";
import db, { Solicitud } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const rows = db
    .prepare(
      `SELECT * FROM solicitudes ORDER BY resuelto ASC, createdAt DESC`
    )
    .all() as Solicitud[];
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const material = typeof body?.material === "string" ? body.material.trim() : "";
  const cantidad = typeof body?.cantidad === "string" ? body.cantidad.trim() : "";
  const solicitante =
    typeof body?.solicitante === "string" ? body.solicitante.trim() : "";
  const observacion =
    typeof body?.observacion === "string" ? body.observacion.trim() : "";

  if (!material || !cantidad) {
    return NextResponse.json(
      { error: "Material y cantidad son obligatorios" },
      { status: 400 }
    );
  }

  const stmt = db.prepare(
    `INSERT INTO solicitudes (material, cantidad, solicitante, observacion) VALUES (?, ?, ?, ?)`
  );
  const result = stmt.run(
    material,
    cantidad,
    solicitante || null,
    observacion || null
  );

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
