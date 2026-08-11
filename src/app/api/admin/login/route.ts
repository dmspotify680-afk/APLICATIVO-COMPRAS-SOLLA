import { NextRequest, NextResponse } from "next/server";
import { checkPassword, createAdminSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!checkPassword(password)) {
    return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
  }

  await createAdminSession();
  return NextResponse.json({ ok: true });
}
