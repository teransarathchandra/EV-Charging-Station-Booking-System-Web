import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth-server";

const publicRoutes = ["/login", "/register", "/forgot-password"];
const authRoutes = ["/login", "/register", "/forgot-password"];

// Routes that require specific roles
const roleBasedRoutes = {
  // Backoffice-only routes (system admin functions)
  Backoffice: [
    "/owners", // EV Owner management
    "/settings", // System settings (future)
    "/admin", // Admin panel (future)
  ],
  // Station Operator accessible routes (limited operations)
  StationOperator: [
    "/dashboard", // Limited dashboard view
    "/stations", // Station management (limited to assigned stations)
    "/bookings", // Booking management (read-only + assigned stations)
  ],
};

// Routes accessible by both roles
const sharedRoutes = ["/dashboard"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Check authentication for protected routes
  const user = await getCurrentUser();

  // If not authenticated, redirect to login
  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If authenticated user tries to access auth routes, redirect to dashboard
  if (authRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Check role-based access
  const userRole = user.role;

  // Check if route is accessible by current user role
  const isSharedRoute = sharedRoutes.includes(pathname);
  const isRoleSpecificRoute =
    roleBasedRoutes[userRole as keyof typeof roleBasedRoutes]?.includes(
      pathname
    );
  const isBackofficeOnlyRoute =
    roleBasedRoutes["Backoffice"]?.includes(pathname);

  // If Station Operator tries to access Backoffice-only route, redirect to dashboard
  if (userRole === "StationOperator" && isBackofficeOnlyRoute) {
    const unauthorizedUrl = new URL("/dashboard", request.url);
    unauthorizedUrl.searchParams.set("error", "unauthorized");
    return NextResponse.redirect(unauthorizedUrl);
  }

  // Allow access if route is shared or role-specific
  if (isSharedRoute || isRoleSpecificRoute) {
    return NextResponse.next();
  }

  // For any other protected route, allow access (default behavior)
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (authentication API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - mockServiceWorker.js (MSW service worker)
     * - public files (public folder)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|mockServiceWorker.js).*)",
  ],
};
