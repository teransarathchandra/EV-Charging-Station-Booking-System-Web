import { useQuery } from "@tanstack/react-query";

import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { frontendApi } from "@/lib/api/frontend";
import { queryKeys } from "@/lib/api/types";
import { adminStatsSchema } from "@/lib/validations/dashboard-schema";
import type { AdminStats } from "@/types";

export function useAdminStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats(),
    queryFn: async () => {
      const response = await frontendApi.get<AdminStats>(
        FRONTEND_API_ENDPOINTS.DASHBOARD.ADMIN_STATS
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      // Validate the response data with Zod
      const validatedData = adminStatsSchema.parse(response.data);
      return validatedData;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60 * 2, // 2 minutes for live updates
  });
}
