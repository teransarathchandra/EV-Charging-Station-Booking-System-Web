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

  // Show fallback during loading or if no user
  if (isLoading || !user) {
    return <>{fallback}</>;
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
