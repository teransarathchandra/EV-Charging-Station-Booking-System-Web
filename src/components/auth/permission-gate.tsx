"use client";
import type { ReactNode } from "react";

import { useAuthStatus } from "@/hooks/use-auth";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  canAccessRoute,
  type FeaturePermissions,
} from "@/lib/permissions";
interface PermissionGateProps {
  children: ReactNode;
  permission?: keyof FeaturePermissions;
  permissions?: (keyof FeaturePermissions)[];
  requireAll?: boolean;
  fallback?: ReactNode;
  route?: string;
}
export function PermissionGate({
  children,
  permission,
  permissions,
  requireAll = false,
  fallback = null,
  route,
}: PermissionGateProps) {
  const { user, isLoading } = useAuthStatus();

  // During loading, show children for navigation items to prevent flickering
  // This assumes that protected routes are already handled by middleware
  if (isLoading) {
    // For navigation items (when no fallback specified), show the children during loading
    // This prevents the navigation from disappearing and reappearing
    if (process.env.NODE_ENV === "development") {
      console.log(
        `PermissionGate: Loading state - permission: ${permission}, permissions: ${JSON.stringify(permissions)}`
      );
    }
    return <>{fallback ?? children}</>;
  }

  // If no user, show fallback
  if (!user) {
    if (process.env.NODE_ENV === "development") {
      console.log(
        `PermissionGate: No user - permission: ${permission}, permissions: ${JSON.stringify(permissions)}`
      );
    }
    return <>{fallback}</>;
  }

  if (process.env.NODE_ENV === "development") {
    console.log(
      `PermissionGate: User found - ${user.name} (${user.role}) - permission: ${permission}, permissions: ${JSON.stringify(permissions)}`
    );
  }

  let hasAccess = false;
  if (route) {
    hasAccess = canAccessRoute(user, route);
  } else if (permission) {
    hasAccess = hasPermission(user, permission);
  } else if (permissions) {
    hasAccess = requireAll
      ? hasAllPermissions(user, permissions)
      : hasAnyPermission(user, permissions);
  }

  if (process.env.NODE_ENV === "development") {
    console.log(
      `PermissionGate: Access decision - ${hasAccess} for permission: ${permission}, permissions: ${JSON.stringify(permissions)}`
    );
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}
interface RoleGateProps {
  children: ReactNode;
  roles: string | string[];
  fallback?: ReactNode;
}
export function RoleGate({ children, roles, fallback = null }: RoleGateProps) {
  const { user, isLoading } = useAuthStatus();

  if (isLoading || !user) {
    return <>{fallback}</>;
  }
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  const hasAccess = allowedRoles.includes(user.role);
  return hasAccess ? <>{children}</> : <>{fallback}</>;
}
interface BackofficeOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}
export function BackofficeOnly({
  children,
  fallback = null,
}: BackofficeOnlyProps) {
  return (
    <RoleGate fallback={fallback} roles="Backoffice">
      {children}
    </RoleGate>
  );
}
interface StationOperatorOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}
export function StationOperatorOnly({
  children,
  fallback = null,
}: StationOperatorOnlyProps) {
  return (
    <RoleGate fallback={fallback} roles="StationOperator">
      {children}
    </RoleGate>
  );
}
