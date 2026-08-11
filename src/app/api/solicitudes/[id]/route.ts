import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { isAdmin } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const resuelto = Boolean(body?.resuelto);

  const stmt = db.prepare(
    `UPDATE solicitudes SET resuelto = ?, resolvedAt = CASE WHEN ? THEN datetime('now') ELSE NULL END WHERE id = ?`
  );
  const result = stmt.run(resuelto ? 1 : 0, resuelto ? 1 : 0, id);

  if (result.changes === 0) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await params;
  const result = db.prepare(`DELETE FROM solicitudes WHERE id = ?`).run(id);

  if (result.changes === 0) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
