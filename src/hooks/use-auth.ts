import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { frontendApi } from "@/lib/api/frontend";
import type { LoginRequest, RegisterRequest } from "@/lib/validations/auth";
import type { User } from "@/types/auth";
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const result = await frontendApi.login(credentials);

      if (result.error) {
        // Create enhanced error with status information
        const errorMessage = `${result.error}${result.status ? ` (status: ${result.status})` : ""}`;
        throw new Error(errorMessage);
      }

      return result.data;
    },
    onSuccess: data => {
      // Cache the user data immediately after successful login
      // This prevents the need to refetch user data on dashboard load
      if (data && typeof data === "object" && "user" in data) {
        queryClient.setQueryData(["user"], data.user);
      }

      // Also invalidate to ensure fresh data is fetched next time
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}
export function useRegister() {
  return useMutation({
    mutationFn: async (userData: RegisterRequest) => {
      const result = await frontendApi.register(userData);

      if (result.error) {
        throw new Error(result.error || "Registration failed");
      }

      return result.data;
    },
  });
}
export function useUser() {
  return useQuery({
    queryKey: ["user"],
    queryFn: async (): Promise<User | null> => {
      const result = await frontendApi.getSession();

      if (result.error) {
        if (result.status === 401) {
          return null; // User not authenticated
        }
        throw new Error(result.error || "Failed to fetch user data");
      }

      return result.data as User;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime)
    retry: false, // Don't retry on auth failures
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnMount: false, // Don't always refetch on mount if we have cached data
  });
}
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<void> => {
      const result = await frontendApi.logout();

      if (result.error) {
        throw new Error(result.error || "Failed to logout");
      }
    },
    onSuccess: () => {
      // Clear all queries and reset cache
      queryClient.clear();
      // This will trigger a redirect to login page in the AuthProvider
    },
  });
}

export function useAuthStatus() {
  const { data: user, isLoading, error } = useUser();

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
  };
}
