import { useAuth } from "@/contexts/auth-context";
import { getRoleAccessMessage } from "@/lib/auth-utils";

export function useHasRole(requiredRole: string): boolean {
  const { user } = useAuth();
  return user?.role === requiredRole;
}

export function useIsBackoffice(): boolean {
  return useHasRole("Backoffice");
}

export function useIsStationOperator(): boolean {
  return useHasRole("StationOperator");
}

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
