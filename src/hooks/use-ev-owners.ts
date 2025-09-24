import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { queryKeys, type PaginatedResponse } from "@/lib/api/types";
import type { EvOwner } from "@/types";

export function useEvOwners(params = {}) {
  return useQuery({
    queryKey: queryKeys.evOwners.list(params),
    queryFn: () =>
      apiClient.get<PaginatedResponse<EvOwner>>("/ev-owners", params),
  });
}

export function useEvOwner(id: string) {
  return useQuery({
    queryKey: queryKeys.evOwners.detail(id),
    queryFn: () => apiClient.get<EvOwner>(`/ev-owners/${id}`),
    enabled: !!id,
  });
}
