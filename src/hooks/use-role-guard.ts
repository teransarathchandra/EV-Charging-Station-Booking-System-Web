/**
 * Feature-scoped auth hooks for enhanced role checking
 * Non-invasive extensions to existing auth system
 */

import { useAuth } from "@/contexts/auth-context";
import { getRoleAccessMessage } from "@/lib/auth-utils";

/**
 * Hook for checking if user has specific role
 */
export function useHasRole(requiredRole: string): boolean {
  const { user } = useAuth();
  return user?.role === requiredRole;
}

/**
 * Hook for checking if user can access backoffice features
 */
export function useIsBackoffice(): boolean {
  return useHasRole("Backoffice");
}

/**
 * Hook for checking if user is station operator
 */
export function useIsStationOperator(): boolean {
  return useHasRole("StationOperator");
}

/**
 * Hook for getting role-specific access denial message
 */
export function useRoleAccessMessage(requiredRole: string): string | null {
  const { user } = useAuth();

  if (!user) {
    return "You must be logged in to access this feature.";
  }

  if (user.role !== requiredRole) {
    return getRoleAccessMessage(user.role, requiredRole);
  }

  return null; // User has correct role
}

/**
 * Hook for role-based conditional rendering
 */
export function useRoleGuard() {
  const { user, isAuthenticated } = useAuth();

  return {
    canAccess: (requiredRole: string) => {
      return isAuthenticated && user?.role === requiredRole;
    },

    canAccessAny: (roles: string[]) => {
      return isAuthenticated && user?.role && roles.includes(user.role);
    },

    mustBeRole: (requiredRole: string) => {
      if (!isAuthenticated || !user) {
        throw new Error("Authentication required");
      }
      if (user.role !== requiredRole) {
        throw new Error(getRoleAccessMessage(user.role, requiredRole));
      }
      return true;
    },
  };
}
