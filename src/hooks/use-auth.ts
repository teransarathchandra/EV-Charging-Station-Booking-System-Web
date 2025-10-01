import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { frontendApi } from "@/lib/api/frontend";
import type { LoginRequest, RegisterRequest } from "@/lib/validations/auth";
import type { User } from "@/types/auth";
export function useLogin() {
  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const result = await frontendApi.login(credentials);

      if (result.error) {
        throw new Error(result.error || "Login failed");
      }

      return result.data;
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
    retry: false, // Don't retry on auth failures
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
