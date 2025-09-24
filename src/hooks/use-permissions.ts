"use client";

import { useAuth } from "@/contexts/auth-context";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  canAccessRoute,
  isBackofficeUser,
  isStationOperator,
  getFeaturePermissions,
  type FeaturePermissions,
} from "@/lib/permissions";

/**
 * Hook to check if current user has a specific permission
 */
export function usePermission(permission: keyof FeaturePermissions): boolean {
  const { user } = useAuth();
  return hasPermission(user, permission);
}

/**
 * Hook to check if current user has any of the specified permissions
 */
export function useAnyPermission(
  permissions: (keyof FeaturePermissions)[]
): boolean {
  const { user } = useAuth();
  return hasAnyPermission(user, permissions);
}

/**
 * Hook to check if current user has all of the specified permissions
 */
export function useAllPermissions(
  permissions: (keyof FeaturePermissions)[]
): boolean {
  const { user } = useAuth();
  return hasAllPermissions(user, permissions);
}

/**
 * Hook to check if current user can access a specific route
 */
export function useCanAccessRoute(pathname: string): boolean {
  const { user } = useAuth();
  return canAccessRoute(user, pathname);
}

/**
 * Hook to check if current user is Backoffice staff
 */
export function useIsBackoffice(): boolean {
  const { user } = useAuth();
  return isBackofficeUser(user);
}

/**
 * Hook to check if current user is Station Operator
 */
export function useIsStationOperator(): boolean {
  const { user } = useAuth();
  return isStationOperator(user);
}

/**
 * Hook to get all feature permissions for current user
 */
export function useFeaturePermissions(): FeaturePermissions {
  const { user } = useAuth();

  if (!user) {
    // Return empty permissions if no user
    return {
      canViewEvOwners: false,
      canCreateEvOwners: false,
      canEditEvOwners: false,
      canDeleteEvOwners: false,
      canActivateEvOwners: false,
      canDeactivateEvOwners: false,
      canViewStations: false,
      canCreateStations: false,
      canEditStations: false,
      canDeactivateStations: false,
      canManageStationSchedules: false,
      canViewAllBookings: false,
      canCreateBookings: false,
      canEditBookings: false,
      canCancelBookings: false,
      canViewOwnStationBookings: false,
      canAccessSystemSettings: false,
      canManageUsers: false,
      canViewSystemReports: false,
      canAccessAdminPanel: false,
    };
  }

  return getFeaturePermissions(user.role);
}

/**
 * Hook to get current user's role information
 */
export function useUserRole() {
  const { user } = useAuth();
  const isBackoffice = useIsBackoffice();
  const isOperator = useIsStationOperator();

  return {
    user,
    role: user?.role,
    isBackoffice,
    isStationOperator: isOperator,
    assignedStations: user?.assignedStations || [],
  };
}
