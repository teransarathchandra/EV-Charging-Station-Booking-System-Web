import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { LoginRequest, RegisterRequest } from "@/lib/validations/auth";
import type { User } from "@/types/auth";
export function useLogin() {
  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(credentials),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Login failed");
      }
      const data = await response.json();
      return data;
    },
  });
}
export function useRegister() {
  return useMutation({
    mutationFn: async (userData: RegisterRequest) => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(userData),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Registration failed");
      }
      const data = await response.json();
      return data;
    },
  });
}
export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: async (): Promise<User | null> => {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) {
        if (response.status === 401) {
          return null;
        }
        throw new Error("Failed to fetch session");
      }
      const user = await response.json();
      return user;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Logout failed");
      }
      return await response.json();
    },
    onSuccess: () => {
      // Clear all auth-related queries
      queryClient.removeQueries({ queryKey: ["session"] });
      queryClient.invalidateQueries(); // Refresh all queries
    },
  });
}

export function useAuthStatus() {
  const { data: user, isLoading, error } = useSession();

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
  };
}
