import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE_NAME = "gatil_admin_session";

function getSecret() {
  return process.env.ADMIN_PASSWORD ?? "";
}

function sign(value: string) {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("hex");
}

export async function createAdminSession() {
  const jar = await cookies();
  const token = "ok";
  jar.set(COOKIE_NAME, `${token}.${sign(token)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroyAdminSession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function isAdmin() {
  const jar = await cookies();
  const value = jar.get(COOKIE_NAME)?.value;
  if (!value) return false;
  const [token, signature] = value.split(".");
  if (!token || !signature) return false;
  return sign(token) === signature;
}

export function checkPassword(input: string) {
  const secret = getSecret();
  if (!secret) return false;
  return input === secret;
}
