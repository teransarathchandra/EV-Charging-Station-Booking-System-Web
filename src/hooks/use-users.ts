import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { frontendApi } from "@/lib/api/frontend";
import { queryKeys, type PaginatedResponse } from "@/lib/api/types";

export interface SystemUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  roleName: string;
  roleId: string;
  isActive: boolean;
  createdDate: string;
  lastLoginDate?: string;
  assignedStationsCount: number;
}

export interface UserRole {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdDate: string;
}

export interface CreateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  roleId?: string;
}

export interface UpdateUserInput {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roleId?: string;
  isActive?: boolean;
}

export interface UserSearchParams {
  page?: number;
  limit?: number;
  search?: string | undefined;
  role?: string | undefined;
  isActive?: boolean | undefined;
  sortBy?: string | undefined;
  sortOrder?: "asc" | "desc" | undefined;
}

export function useUsers(params: UserSearchParams = {}) {
  const normalizedParams = {
    page: params.page || 1,
    pageSize: params.limit || 10,
    ...(params.search &&
      params.search.trim() && { search: params.search.trim() }),
    ...(params.role && { role: params.role }),
    ...(params.isActive !== undefined && { isActive: params.isActive }),
    ...(params.sortBy && { sortBy: params.sortBy }),
    ...(params.sortOrder && { sortOrder: params.sortOrder }),
  };

  return useQuery({
    queryKey: queryKeys.users.list(normalizedParams),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      Object.entries(normalizedParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.set(key, String(value));
        }
      });

      const response = await frontendApi.get<PaginatedResponse<SystemUser>>(
        `${FRONTEND_API_ENDPOINTS.USERS.LIST}?${searchParams.toString()}`
      );

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    staleTime: 30000,
    gcTime: 300000,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: async () => {
      const response = await frontendApi.get<SystemUser>(
        FRONTEND_API_ENDPOINTS.USERS.DETAIL(id)
      );

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    enabled: !!id,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserInput) => {
      const response = await frontendApi.post<SystemUser>(
        FRONTEND_API_ENDPOINTS.USERS.REGISTER,
        data
      );

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateUserInput) => {
      const response = await frontendApi.put<SystemUser>(
        FRONTEND_API_ENDPOINTS.USERS.UPDATE(id),
        data
      );

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
      queryClient.setQueryData(queryKeys.users.detail(variables.id), data);
    },
  });
}

export function useChangeUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const endpoint = isActive
        ? FRONTEND_API_ENDPOINTS.USERS.ACTIVATE(id)
        : FRONTEND_API_ENDPOINTS.USERS.DEACTIVATE(id);
      const response = await frontendApi.post<SystemUser>(endpoint, {});

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
      queryClient.setQueryData(queryKeys.users.detail(variables.id), data);
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await frontendApi.delete(
        FRONTEND_API_ENDPOINTS.USERS.DELETE(id)
      );

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
      queryClient.removeQueries({
        queryKey: queryKeys.users.detail(variables),
      });
    },
  });
}

export function useUserRoles() {
  return useQuery({
    queryKey: queryKeys.userRoles.all(),
    queryFn: async () => {
      const response = await frontendApi.get<UserRole[]>(
        FRONTEND_API_ENDPOINTS.USERS.ROLES
      );

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - roles don't change frequently
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}
