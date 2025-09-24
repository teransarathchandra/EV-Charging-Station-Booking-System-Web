"use client";

import type { ReactNode } from "react";

import { useAuth } from "@/contexts/auth-context";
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
  requireAll?: boolean; // If true, user must have ALL permissions. If false, ANY permission
  fallback?: ReactNode;
  route?: string; // Check route access instead of specific permission
}

/**
 * Component that conditionally renders children based on user permissions
 */
export function PermissionGate({
  children,
  permission,
  permissions,
  requireAll = false,
  fallback = null,
  route,
}: PermissionGateProps) {
  const { user } = useAuth();

  let hasAccess = false;

  if (route) {
    // Check route access
    hasAccess = canAccessRoute(user, route);
  } else if (permission) {
    // Check single permission
    hasAccess = hasPermission(user, permission);
  } else if (permissions) {
    // Check multiple permissions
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

/**
 * Component that conditionally renders children based on user role
 */
export function RoleGate({ children, roles, fallback = null }: RoleGateProps) {
  const { user } = useAuth();

  if (!user) return <>{fallback}</>;

  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  const hasAccess = allowedRoles.includes(user.role);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

interface BackofficeOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component that only renders children for Backoffice users
 */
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

/**
 * Component that only renders children for Station Operator users
 */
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
