import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { frontendApi } from "@/lib/api/frontend";
import {
  queryKeys,
  type PaginatedResponse,
  type PaginationParams,
} from "@/lib/api/types";

// Types for User management (system admin users, not EV owners)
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

export interface CreateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  roleId?: string; // Optional for now, backend may default to StationOperator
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

function transformUserSearchParams(
  params: UserSearchParams
): Partial<PaginationParams> {
  return {
    ...(params.page && { page: params.page }),
    ...(params.limit && { pageSize: params.limit }), // Backend uses pageSize
    ...(params.search && { search: params.search }),
    ...(params.role && { role: params.role }),
    ...(params.isActive !== undefined && { isActive: params.isActive }),
    ...(params.sortBy && { sortBy: params.sortBy }),
    ...(params.sortOrder && { sortOrder: params.sortOrder }),
  };
}

// Hook to get paginated list of users
export function useUsers(params: UserSearchParams = {}) {
  const apiParams = transformUserSearchParams(params);

  return useQuery({
    queryKey: queryKeys.users.list(apiParams),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      Object.entries(apiParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.set(key, String(value));
        }
      });

      const response = await frontendApi.get<PaginatedResponse<SystemUser>>(
        `/users?${searchParams.toString()}`
      );

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
  });
}

// Hook to get a single user by ID
export function useUser(id: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: async () => {
      const response = await frontendApi.get<SystemUser>(`/users/${id}`);

      if (response.error) {
        throw new Error(response.error);
      }

      return response.data;
    },
    enabled: !!id,
  });
}

// Hook to create a new user
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserInput) => {
      const response = await frontendApi.post<SystemUser>(
        "/users/register",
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

// Hook to update a user (if backend supports it)
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateUserInput) => {
      const response = await frontendApi.put<SystemUser>(`/users/${id}`, data);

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

// Hook to activate/deactivate a user
export function useChangeUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const endpoint = isActive
        ? `/users/${id}/activate`
        : `/users/${id}/deactivate`;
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

// Hook to delete a user (if backend supports it)
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await frontendApi.delete(`/users/${id}`);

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
