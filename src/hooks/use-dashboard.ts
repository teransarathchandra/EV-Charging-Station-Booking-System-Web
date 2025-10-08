import { useQuery } from "@tanstack/react-query";

import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { frontendApi } from "@/lib/api/frontend";
import { queryKeys } from "@/lib/api/types";
import {
  adminStatsSchema,
  dashboardRecentSchema,
  busyStationSchema,
  dailyTrendDataSchema,
  distributionDataSchema,
  type AdminStats,
  type DashboardRecent,
  type BusyStation,
  type DailyTrendData,
  type DistributionData,
} from "@/lib/validations/dashboard-schema";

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

      const validatedData = adminStatsSchema.parse(response.data);
      return validatedData;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60 * 2, // 2 minutes for live updates
  });
}

export function useDashboardRecent(limit: number = 5) {
  return useQuery({
    queryKey: queryKeys.dashboard.recent(limit),
    queryFn: async () => {
      const response = await frontendApi.get<DashboardRecent>(
        `${FRONTEND_API_ENDPOINTS.DASHBOARD.RECENT}?limit=${limit}`
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      const validatedData = dashboardRecentSchema.parse(response.data);
      return validatedData;
    },
    staleTime: 1000 * 30, // 30 seconds
    gcTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60, // 1 minute refresh for recent data
  });
}

export function useTopBusiestStations(limit: number = 5) {
  return useQuery({
    queryKey: queryKeys.dashboard.topBusiest(limit),
    queryFn: async () => {
      const response = await frontendApi.get<BusyStation[]>(
        `${FRONTEND_API_ENDPOINTS.DASHBOARD.TOP_BUSIEST_STATIONS}?limit=${limit}`
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      const validatedData =
        response.data?.map(station => busyStationSchema.parse(station)) || [];
      return validatedData;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60 * 2, // 2 minutes refresh
  });
}

export function useDailyBookingsTrend(days: number = 14) {
  return useQuery({
    queryKey: queryKeys.dashboard.dailyTrend(days),
    queryFn: async () => {
      const response = await frontendApi.get<DailyTrendData[]>(
        `${FRONTEND_API_ENDPOINTS.DASHBOARD.DAILY_TREND}?days=${days}`
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      const validatedData =
        response.data?.map(trend => dailyTrendDataSchema.parse(trend)) || [];
      return validatedData;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60 * 5, // 5 minutes refresh
  });
}

export function useAcDcDistribution(days: number = 7) {
  return useQuery({
    queryKey: queryKeys.dashboard.acDcDistribution(days),
    queryFn: async () => {
      const response = await frontendApi.get<DistributionData[]>(
        `${FRONTEND_API_ENDPOINTS.DASHBOARD.AC_DC_DISTRIBUTION}?days=${days}`
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      const validatedData =
        response.data?.map(dist => distributionDataSchema.parse(dist)) || [];
      return validatedData;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60 * 5, // 5 minutes refresh
  });
}

export function useBookingStatusDistribution() {
  return useQuery({
    queryKey: queryKeys.dashboard.statusDistribution(),
    queryFn: async () => {
      const response = await frontendApi.get<DistributionData[]>(
        FRONTEND_API_ENDPOINTS.DASHBOARD.STATUS_DISTRIBUTION
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      const validatedData =
        response.data?.map(dist => distributionDataSchema.parse(dist)) || [];
      return validatedData;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60 * 2, // 2 minutes refresh
  });
}

export function useCancellationReasons(days: number = 30) {
  return useQuery({
    queryKey: queryKeys.dashboard.cancellationReasons(days),
    queryFn: async () => {
      const response = await frontendApi.get<DistributionData[]>(
        `${FRONTEND_API_ENDPOINTS.DASHBOARD.CANCELLATION_REASONS}?days=${days}`
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      const validatedData =
        response.data?.map(dist => distributionDataSchema.parse(dist)) || [];
      return validatedData;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    refetchOnWindowFocus: true,
    refetchInterval: 1000 * 60 * 5, // 5 minutes refresh
  });
}
