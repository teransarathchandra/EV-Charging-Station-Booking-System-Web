import type { User, UserRole } from "@/types/auth";
export interface FeaturePermissions {
  canViewEvOwners: boolean;
  canCreateEvOwners: boolean;
  canEditEvOwners: boolean;
  canDeleteEvOwners: boolean;
  canActivateEvOwners: boolean;
  canDeactivateEvOwners: boolean;
  canViewStations: boolean;
  canCreateStations: boolean;
  canEditStations: boolean;
  canDeactivateStations: boolean;
  canManageStationSchedules: boolean;
  canViewAllBookings: boolean;
  canCreateBookings: boolean;
  canEditBookings: boolean;
  canApproveBookings: boolean;
  canCancelBookings: boolean;
  canCompleteBookings: boolean;
  canViewOwnStationBookings: boolean;
  canAccessSystemSettings: boolean;
  canManageUsers: boolean;
  canViewSystemReports: boolean;
  canAccessAdminPanel: boolean;
}
export function getFeaturePermissions(userRole: UserRole): FeaturePermissions {
  switch (userRole) {
    case "Backoffice":
      return {
        canViewEvOwners: true,
        canCreateEvOwners: true,
        canEditEvOwners: true,
        canDeleteEvOwners: true,
        canActivateEvOwners: true,
        canDeactivateEvOwners: true,
        canViewStations: true,
        canCreateStations: true,
        canEditStations: true,
        canDeactivateStations: true,
        canManageStationSchedules: true,
        canViewAllBookings: true,
        canCreateBookings: true,
        canEditBookings: true,
        canApproveBookings: true,
        canCancelBookings: true,
        canCompleteBookings: true,
        canViewOwnStationBookings: true,
        canAccessSystemSettings: true,
        canManageUsers: true,
        canViewSystemReports: true,
        canAccessAdminPanel: true,
      };
    case "StationOperator":
      return {
        canViewEvOwners: false,
        canCreateEvOwners: false,
        canEditEvOwners: false,
        canDeleteEvOwners: false,
        canActivateEvOwners: false,
        canDeactivateEvOwners: false,
        canViewStations: true,
        canCreateStations: false,
        canEditStations: false,
        canDeactivateStations: false,
        canManageStationSchedules: true,
        canViewAllBookings: false,
        canCreateBookings: false,
        canEditBookings: false,
        canApproveBookings: true,
        canCancelBookings: true,
        canCompleteBookings: true,
        canViewOwnStationBookings: true,
        canAccessSystemSettings: false,
        canManageUsers: false,
        canViewSystemReports: false,
        canAccessAdminPanel: false,
      };
    default:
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
        canApproveBookings: false,
        canCancelBookings: false,
        canCompleteBookings: false,
        canViewOwnStationBookings: false,
        canAccessSystemSettings: false,
        canManageUsers: false,
        canViewSystemReports: false,
        canAccessAdminPanel: false,
      };
  }
}
export function hasPermission(
  user: User | null,
  permission: keyof FeaturePermissions
): boolean {
  if (!user) return false;
  const permissions = getFeaturePermissions(user.role);
  return permissions[permission];
}
export function hasAnyPermission(
  user: User | null,
  permissions: (keyof FeaturePermissions)[]
): boolean {
  if (!user) return false;
  return permissions.some(permission => hasPermission(user, permission));
}
export function hasAllPermissions(
  user: User | null,
  permissions: (keyof FeaturePermissions)[]
): boolean {
  if (!user) return false;
  return permissions.every(permission => hasPermission(user, permission));
}
export function canAccessRoute(user: User | null, pathname: string): boolean {
  if (!user) return false;
  const userRole = user.role;
  const sharedRoutes = ["/dashboard"];
  if (sharedRoutes.includes(pathname)) return true;
  switch (userRole) {
    case "Backoffice":
      return true;
    case "StationOperator":
      const allowedRoutes = ["/dashboard", "/stations", "/bookings"];
      return allowedRoutes.includes(pathname);
    default:
      return false;
  }
}
export function getRoleDisplayName(role: UserRole): string {
  switch (role) {
    case "Backoffice":
      return "Backoffice Staff";
    case "StationOperator":
      return "Station Operator";
    default:
      return "Unknown Role";
  }
}
export function isBackofficeUser(user: User | null): boolean {
  return user?.role === "Backoffice";
}
export function isStationOperator(user: User | null): boolean {
  return user?.role === "StationOperator";
}
