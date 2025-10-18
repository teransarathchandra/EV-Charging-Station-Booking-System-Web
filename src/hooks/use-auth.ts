import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { frontendApi } from "@/lib/api/frontend";
import type {
  GoogleSignInRequest,
  LoginRequest,
  RegisterRequest,
} from "@/lib/validations/auth";
import type { User } from "@/types/auth";
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const result = await frontendApi.login(credentials);

      if (result.error) {
        const error = new Error(result.error) as Error & { status?: number };
        if (result.status) {
          error.status = result.status;
        }
        throw error;
      }

      return result.data;
    },
    onSuccess: data => {
      if (data && typeof data === "object" && "user" in data) {
        queryClient.setQueryData(["user"], data.user);
      }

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
export function useGoogleSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ idToken }: GoogleSignInRequest) => {
      const result = await frontendApi.signInWithGoogle({ idToken });

      if (result.error) {
        const error = new Error(result.error) as Error & { status?: number };
        if (result.status) {
          error.status = result.status;
        }
        throw error;
      }

      return result.data;
    },
    onSuccess: data => {
      if (data && typeof data === "object" && "user" in data) {
        queryClient.setQueryData(["user"], data.user);
      }

      queryClient.invalidateQueries({ queryKey: ["user"] });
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
          return null;
        }
        throw new Error(result.error || "Failed to fetch user data");
      }

      return result.data as User;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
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
      queryClient.clear();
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
