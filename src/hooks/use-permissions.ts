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
export function usePermission(permission: keyof FeaturePermissions): boolean {
  const { user } = useAuth();
  return hasPermission(user, permission);
}
export function useAnyPermission(
  permissions: (keyof FeaturePermissions)[]
): boolean {
  const { user } = useAuth();
  return hasAnyPermission(user, permissions);
}
export function useAllPermissions(
  permissions: (keyof FeaturePermissions)[]
): boolean {
  const { user } = useAuth();
  return hasAllPermissions(user, permissions);
}
export function useCanAccessRoute(pathname: string): boolean {
  const { user } = useAuth();
  return canAccessRoute(user, pathname);
}
export function useIsBackoffice(): boolean {
  const { user } = useAuth();
  return isBackofficeUser(user);
}
export function useIsStationOperator(): boolean {
  const { user } = useAuth();
  return isStationOperator(user);
}
export function useFeaturePermissions(): FeaturePermissions {
  const { user } = useAuth();
  if (!user) {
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
