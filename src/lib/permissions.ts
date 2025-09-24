import type { User, UserRole } from "@/types/auth";

/**
 * Permission flags for different features in the system
 */
export interface FeaturePermissions {
  // EV Owner Management
  canViewEvOwners: boolean;
  canCreateEvOwners: boolean;
  canEditEvOwners: boolean;
  canDeleteEvOwners: boolean;
  canActivateEvOwners: boolean;
  canDeactivateEvOwners: boolean;

  // Station Management
  canViewStations: boolean;
  canCreateStations: boolean;
  canEditStations: boolean;
  canDeactivateStations: boolean;
  canManageStationSchedules: boolean;

  // Booking Management
  canViewAllBookings: boolean;
  canCreateBookings: boolean;
  canEditBookings: boolean;
  canCancelBookings: boolean;
  canViewOwnStationBookings: boolean; // Station operators can only see their assigned stations

  // System Administration
  canAccessSystemSettings: boolean;
  canManageUsers: boolean;
  canViewSystemReports: boolean;
  canAccessAdminPanel: boolean;
}

/**
 * Get feature permissions based on user role
 */
export function getFeaturePermissions(userRole: UserRole): FeaturePermissions {
  switch (userRole) {
    case "Backoffice":
      return {
        // EV Owner Management - Full access
        canViewEvOwners: true,
        canCreateEvOwners: true,
        canEditEvOwners: true,
        canDeleteEvOwners: true,
        canActivateEvOwners: true,
        canDeactivateEvOwners: true,

        // Station Management - Full access
        canViewStations: true,
        canCreateStations: true,
        canEditStations: true,
        canDeactivateStations: true,
        canManageStationSchedules: true,

        // Booking Management - Full access
        canViewAllBookings: true,
        canCreateBookings: true,
        canEditBookings: true,
        canCancelBookings: true,
        canViewOwnStationBookings: true,

        // System Administration - Full access
        canAccessSystemSettings: true,
        canManageUsers: true,
        canViewSystemReports: true,
        canAccessAdminPanel: true,
      };

    case "StationOperator":
      return {
        // EV Owner Management - No access
        canViewEvOwners: false,
        canCreateEvOwners: false,
        canEditEvOwners: false,
        canDeleteEvOwners: false,
        canActivateEvOwners: false,
        canDeactivateEvOwners: false,

        // Station Management - Limited access
        canViewStations: true,
        canCreateStations: false,
        canEditStations: false, // Can only update schedules for assigned stations
        canDeactivateStations: false,
        canManageStationSchedules: true, // Only for assigned stations

        // Booking Management - Limited access
        canViewAllBookings: false,
        canCreateBookings: false,
        canEditBookings: false,
        canCancelBookings: false,
        canViewOwnStationBookings: true, // Only assigned stations

        // System Administration - No access
        canAccessSystemSettings: false,
        canManageUsers: false,
        canViewSystemReports: false,
        canAccessAdminPanel: false,
      };

    default:
      // Default to no permissions for unknown roles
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
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(
  user: User | null,
  permission: keyof FeaturePermissions
): boolean {
  if (!user) return false;

  const permissions = getFeaturePermissions(user.role);
  return permissions[permission];
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(
  user: User | null,
  permissions: (keyof FeaturePermissions)[]
): boolean {
  if (!user) return false;

  return permissions.some(permission => hasPermission(user, permission));
}

/**
 * Check if user has all of the specified permissions
 */
export function hasAllPermissions(
  user: User | null,
  permissions: (keyof FeaturePermissions)[]
): boolean {
  if (!user) return false;

  return permissions.every(permission => hasPermission(user, permission));
}

/**
 * Check if user can access a specific route
 */
export function canAccessRoute(user: User | null, pathname: string): boolean {
  if (!user) return false;

  const userRole = user.role;

  // Routes accessible by both roles
  const sharedRoutes = ["/dashboard"];
  if (sharedRoutes.includes(pathname)) return true;

  // Role-specific routes
  switch (userRole) {
    case "Backoffice":
      // Backoffice can access all routes
      return true;

    case "StationOperator":
      // Station operators have limited access
      const allowedRoutes = ["/dashboard", "/stations", "/bookings"];
      return allowedRoutes.includes(pathname);

    default:
      return false;
  }
}

/**
 * Get user role display label
 */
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

/**
 * Check if user is backoffice staff
 */
export function isBackofficeUser(user: User | null): boolean {
  return user?.role === "Backoffice";
}

/**
 * Check if user is station operator
 */
export function isStationOperator(user: User | null): boolean {
  return user?.role === "StationOperator";
}
