import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import {
  queryKeys,
  type PaginatedResponse,
  type PaginationParams,
} from "@/lib/api/types";
import type {
  EvOwner,
  CreateEvOwnerInput,
  UpdateEvOwnerInput,
  ChangeEvOwnerStatusInput,
  EvOwnerSearchParams,
} from "@/types";

// Transform our search params to API pagination params
function transformSearchParams(
  params: EvOwnerSearchParams
): Partial<PaginationParams> {
  return {
    ...(params.page && { page: params.page }),
    ...(params.limit && { limit: params.limit }),
    ...(params.search && { search: params.search }),
    ...(params.sortBy && { sort: params.sortBy }),
    ...(params.sortOrder && { order: params.sortOrder }),
  };
}

// Query hooks
export function useEvOwners(params: EvOwnerSearchParams = {}) {
  const apiParams = transformSearchParams(params);

  return useQuery({
    queryKey: queryKeys.evOwners.list(apiParams),
    queryFn: () =>
      apiClient.get<PaginatedResponse<EvOwner>>("/ev-owners", {
        ...apiParams,
        status: params.status, // Add status filter separately
      }),
  });
}

export function useEvOwner(id: string) {
  return useQuery({
    queryKey: queryKeys.evOwners.detail(id),
    queryFn: () => apiClient.get<EvOwner>(`/ev-owners/${id}`),
    enabled: !!id,
  });
}

// Mutation hooks
export function useCreateEvOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEvOwnerInput) =>
      apiClient.post<EvOwner>("/ev-owners", data),
    onSuccess: () => {
      // Invalidate and refetch ev owners list
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
    },
  });
}

export function useUpdateEvOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...data }: UpdateEvOwnerInput) =>
      apiClient.put<EvOwner>(`/ev-owners/${id}`, data),
    onSuccess: (data, variables) => {
      // Invalidate and refetch ev owners list
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
      // Update the specific ev owner in cache
      queryClient.setQueryData(queryKeys.evOwners.detail(variables.id), data);
    },
  });
}

export function useDeleteEvOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/ev-owners/${id}`),
    onSuccess: (_, id) => {
      // Invalidate and refetch ev owners list
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
      // Remove the specific ev owner from cache
      queryClient.removeQueries({ queryKey: queryKeys.evOwners.detail(id) });
    },
  });
}

export function useChangeEvOwnerStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...data }: ChangeEvOwnerStatusInput) =>
      apiClient.patch<EvOwner>(`/ev-owners/${id}/status`, data),
    onSuccess: (data, variables) => {
      // Invalidate and refetch ev owners list
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
      // Update the specific ev owner in cache
      queryClient.setQueryData(queryKeys.evOwners.detail(variables.id), data);
    },
  });
}

export function useBulkChangeEvOwnerStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { ids: string[]; status: string; reason?: string }) =>
      apiClient.patch<{ updated: EvOwner[]; errors: string[] }>(
        "/ev-owners/bulk-status",
        data
      ),
    onSuccess: () => {
      // Invalidate and refetch ev owners list
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
    },
  });
}
