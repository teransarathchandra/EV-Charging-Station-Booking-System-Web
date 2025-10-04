import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { frontendApi } from "@/lib/api/frontend";
import { mapFrontendToBackendParamsEnhanced } from "@/lib/api/parameter-mapper";
import { queryKeys, type PaginatedResponse } from "@/lib/api/types";
import type {
  EvOwner,
  CreateEvOwnerInput,
  UpdateEvOwnerInput,
  ChangeEvOwnerStatusInput,
  EvOwnerSearchParams,
} from "@/types";
export function useEvOwners(params: EvOwnerSearchParams = {}) {
  return useQuery({
    queryKey: queryKeys.evOwners.list(params),
    queryFn: async () => {
      const searchParams = mapFrontendToBackendParamsEnhanced(
        params,
        "ev-owners"
      );
      const response = await frontendApi.get<PaginatedResponse<EvOwner>>(
        `${FRONTEND_API_ENDPOINTS.EV_OWNERS.LIST}?${searchParams.toString()}`
      );
      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }
      return response.data;
    },
  });
}
export function useEvOwner(id: string) {
  return useQuery({
    queryKey: queryKeys.evOwners.detail(id),
    queryFn: async () => {
      const response = await frontendApi.get<EvOwner>(
        FRONTEND_API_ENDPOINTS.EV_OWNERS.DETAIL(id)
      );
      if (response.error) {
        throw new Error(response.error);
      }
      return response.data;
    },
    enabled: !!id,
  });
}
export function useCreateEvOwner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateEvOwnerInput) => {
      const response = await frontendApi.post<EvOwner>(
        FRONTEND_API_ENDPOINTS.EV_OWNERS.CREATE,
        data
      );
      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
    },
  });
}
export function useUpdateEvOwner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      nic,
      ...data
    }: UpdateEvOwnerInput & { nic: string }) => {
      const response = await frontendApi.put<EvOwner>(
        FRONTEND_API_ENDPOINTS.EV_OWNERS.UPDATE(nic),
        { id, nic, ...data }
      );
      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
      queryClient.setQueryData(queryKeys.evOwners.detail(variables.id), data);
    },
  });
}
export function useDeleteEvOwner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await frontendApi.delete(
        FRONTEND_API_ENDPOINTS.EV_OWNERS.DELETE(id)
      );
      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
      queryClient.removeQueries({ queryKey: queryKeys.evOwners.detail(id) });
    },
  });
}
export function useChangeEvOwnerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, ...data }: ChangeEvOwnerStatusInput) => {
      const response = await frontendApi.put<EvOwner>(
        FRONTEND_API_ENDPOINTS.EV_OWNERS.STATUS(id),
        { status, ...data }
      );
      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
      queryClient.setQueryData(queryKeys.evOwners.detail(variables.id), data);
    },
  });
}
export function useBulkChangeEvOwnerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      ids: string[];
      status: string;
      reason?: string;
    }) => {
      const response = await frontendApi.put<{
        updated: EvOwner[];
        errors: string[];
      }>(FRONTEND_API_ENDPOINTS.EV_OWNERS.BULK_STATUS, data);
      if (response.error) {
        throw new Error(response.error);
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evOwners.lists() });
    },
  });
}
