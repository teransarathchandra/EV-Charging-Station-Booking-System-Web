import { cookies } from "next/headers";

import type { JwtPayload } from "@/lib/validations/auth";
import type { User } from "@/types/auth";
const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "evcs_admin_auth";
const AUTH_COOKIE_MAX_AGE = parseInt(
  process.env.AUTH_COOKIE_MAX_AGE || "86400",
  10
);
const AUTH_SECURE_COOKIES = process.env.AUTH_SECURE_COOKIES === "true";
export function decodeJwtToken(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }
    const payload = parts[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const decoded = Buffer.from(padded, "base64").toString("utf8");
    const parsed = JSON.parse(decoded) as JwtPayload;
    if (parsed.exp && parsed.exp < Date.now() / 1000) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
export function jwtPayloadToUser(payload: JwtPayload): User | null {
  if (!payload.sub || !payload.email || !payload.role) {
    return null;
  }
  return {
    id: payload.sub,
    email: payload.email,
    name:
      `${payload.firstName || ""} ${payload.lastName || ""}`.trim() ||
      payload.email,
    role: payload.role as "Backoffice" | "StationOperator",
    permissions: (payload.permissions as string[]) || [],
    createdAt: new Date(
      payload.iat ? payload.iat * 1000 : Date.now()
    ).toISOString(),
    lastLogin: new Date().toISOString(),
  };
}
export async function setAuthCookie(token: string): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: AUTH_SECURE_COOKIES,
    sameSite: "lax",
    maxAge: AUTH_COOKIE_MAX_AGE,
    path: "/",
  });
}
export async function getAuthToken(): Promise<string | null> {
  "use server";
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE_NAME)?.value ?? null;
}
export async function removeAuthCookie(): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}
export async function getCurrentUser(): Promise<User | null> {
  "use server";
  const token = await getAuthToken();
  if (!token) return null;
  const payload = decodeJwtToken(token);
  if (!payload) return null;
  return jwtPayloadToUser(payload);
}
