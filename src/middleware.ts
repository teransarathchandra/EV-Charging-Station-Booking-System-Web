import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth-server";

const publicRoutes = ["/login", "/register", "/forgot-password"];
const authRoutes = ["/login", "/register", "/forgot-password"];
const roleBasedRoutes = {
  Backoffice: ["/owners", "/settings", "/admin"],
  StationOperator: ["/dashboard", "/stations", "/bookings"],
};
const sharedRoutes = ["/dashboard"];

const routeDescriptions: Record<string, string> = {
  "/owners": "EV Owner Management",
  "/settings": "System Settings",
  "/admin": "Admin Panel",
  "/stations": "Charging Station Management",
  "/bookings": "Booking Management",
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/auth") || pathname.startsWith("/api/test")) {
    return NextResponse.next();
  }

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  const user = await getCurrentUser();
  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (authRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const userRole = user.role;
  const isSharedRoute = sharedRoutes.includes(pathname);
  const isRoleSpecificRoute =
    roleBasedRoutes[userRole as keyof typeof roleBasedRoutes]?.includes(
      pathname
    );
  const isBackofficeOnlyRoute =
    roleBasedRoutes["Backoffice"]?.includes(pathname);

  if (userRole === "StationOperator" && isBackofficeOnlyRoute) {
    const unauthorizedUrl = new URL("/dashboard", request.url);
    unauthorizedUrl.searchParams.set("error", "unauthorized");

    const routeName = routeDescriptions[pathname] || "this page";
    unauthorizedUrl.searchParams.set("route", routeName);
    unauthorizedUrl.searchParams.set("requiredRole", "Backoffice");

    return NextResponse.redirect(unauthorizedUrl);
  }

  if (isSharedRoute || isRoleSpecificRoute) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/auth|api/test|_next/static|_next/image|favicon.ico|mockServiceWorker.js).*)",
  ],
};
