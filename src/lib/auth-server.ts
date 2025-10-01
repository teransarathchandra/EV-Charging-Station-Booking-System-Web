import { cookies } from "next/headers";

import { authConfig } from "@/lib/config";
import type { JwtPayload } from "@/lib/validations/auth";
import type { User } from "@/types/auth";

const AUTH_COOKIE_NAME = authConfig.cookieName;
const AUTH_COOKIE_MAX_AGE = authConfig.cookieMaxAge;
const AUTH_SECURE_COOKIES = authConfig.secureCookies;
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
  const microsoftRoleClaim =
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
  const microsoftNameIdentifierClaim =
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier";
  const microsoftEmailClaim =
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/emailaddress";
  const microsoftGivenNameClaim =
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/givenname";
  const microsoftSurnameClaim =
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/surname";

  const userId =
    payload.sub ||
    payload[microsoftNameIdentifierClaim] ||
    payload.jti ||
    "unknown-user-id";
  const email =
    payload.email || payload[microsoftEmailClaim] || "unknown@email.com";
  const role = payload.role || payload[microsoftRoleClaim];
  const firstName = payload.firstName || payload[microsoftGivenNameClaim] || "";
  const lastName = payload.lastName || payload[microsoftSurnameClaim] || "";

  if (!role) {
    return null;
  }

  // Extract assigned stations for Station Operators (if available)
  const assignedStations = (payload.assignedStations as string[]) || [];

  const user: User = {
    id: userId,
    email: email,
    name: `${firstName} ${lastName}`.trim() || email,
    role: role as "Backoffice" | "StationOperator",
    permissions: (payload.permissions as string[]) || [],
    createdAt: new Date(
      payload.iat ? payload.iat * 1000 : Date.now()
    ).toISOString(),
    lastLogin: new Date().toISOString(),
  };

  // Only add assignedStations if there are any
  if (assignedStations.length > 0) {
    user.assignedStations = assignedStations;
  }

  return user;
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
