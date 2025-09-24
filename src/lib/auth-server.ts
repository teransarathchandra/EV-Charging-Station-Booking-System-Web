import { cookies } from "next/headers";

import type { User } from "@/types/auth";

const AUTH_COOKIE_NAME = "ev-auth-token";
const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

// Simulate JWT token generation (in real app, use proper JWT library)
export function generateAuthToken(user: User): string {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    permissions: user.permissions,
    exp: Date.now() + AUTH_COOKIE_MAX_AGE * 1000,
  };

  // In real app, use proper JWT signing
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

// Decode auth token (in real app, use proper JWT verification)
export function decodeAuthToken(token: string): User | null {
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString());

    // Check expiration
    if (payload.exp && payload.exp < Date.now()) {
      return null;
    }

    return {
      id: payload.userId,
      email: payload.email,
      name: "", // Will be populated from full user data
      role: payload.role,
      permissions: payload.permissions,
      assignedStations: payload.assignedStations,
      createdAt: "",
      lastLogin: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

// Set authentication cookie
export async function setAuthCookie(token: string): Promise<void> {
  "use server";

  const cookieStore = await cookies();

  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: AUTH_COOKIE_MAX_AGE,
    path: "/",
  });
}

// Get authentication token from cookies
export async function getAuthToken(): Promise<string | null> {
  "use server";

  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE_NAME)?.value ?? null;
}

// Remove authentication cookie
export async function removeAuthCookie(): Promise<void> {
  "use server";

  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

// Get current user from cookie
export async function getCurrentUser(): Promise<User | null> {
  "use server";

  const token = await getAuthToken();
  if (!token) return null;

  return decodeAuthToken(token);
}
