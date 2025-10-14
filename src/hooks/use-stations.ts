import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { frontendApi } from "@/lib/api/frontend";
import { mapFrontendToBackendParamsEnhanced } from "@/lib/api/parameter-mapper";
import type {
  ChargingStation,
  CreateStationInput,
  UpdateStationInput,
  DailySchedule,
  PaginatedResponse,
} from "@/types";

interface StationListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  type?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | boolean | undefined;
}

const stationsApi = {
  getStations: async (
    params: StationListParams = {}
  ): Promise<PaginatedResponse<ChargingStation>> => {
    const searchParams = mapFrontendToBackendParamsEnhanced(params, "stations");
    const endpoint = `${FRONTEND_API_ENDPOINTS.STATIONS.LIST}?${searchParams}`;
    const response =
      await frontendApi.get<PaginatedResponse<ChargingStation>>(endpoint);

    if (response.error || !response.data) {
      throw new Error(response.error || "Failed to fetch stations");
    }

    return response.data;
  },

  getStation: async (id: string): Promise<ChargingStation> => {
    const response = await frontendApi.get<ChargingStation>(
      FRONTEND_API_ENDPOINTS.STATIONS.DETAIL(id)
    );

    if (response.error || !response.data) {
      throw new Error(response.error || "Failed to fetch station");
    }

    return response.data;
  },
  createStation: async (
    station: CreateStationInput
  ): Promise<ChargingStation> => {
    // Transform the nested location object to flat parameters for the backend
    const requestData = {
      name: station.name,
      latitude: station.location.latitude,
      longitude: station.location.longitude,
      city: station.location.city,
      stationType: station.type,
      totalSlots: station.totalSlots,
      pricePerHour: station.pricePerHour,
      schedule: station.schedule, // Include the schedule data
    };

    const response = await frontendApi.post<ChargingStation>(
      FRONTEND_API_ENDPOINTS.STATIONS.CREATE,
      requestData
    );

    if (response.error || !response.data) {
      throw new Error(response.error || "Failed to create station");
    }

    return response.data;
  },
  updateStation: async (
    station: UpdateStationInput
  ): Promise<ChargingStation | null> => {
    const response = await frontendApi.put<ChargingStation | null>(
      FRONTEND_API_ENDPOINTS.STATIONS.UPDATE(station.id!),
      station
    );

    if (response.error) {
      throw new Error(response.error || "Failed to update station");
    }

    return response.data ?? null;
  },

  deactivateStation: async (id: string): Promise<void> => {
    const response = await frontendApi.delete<ChargingStation>(
      FRONTEND_API_ENDPOINTS.STATIONS.DELETE(id)
    );

    if (response.error) {
      // Map backend error codes to user-friendly messages
      let errorMessage = "Failed to deactivate station";

      if (response.error) {
        if (response.error.includes("ChargingStation.HasActiveBookings")) {
          errorMessage =
            "Cannot deactivate station - Active bookings exist. Please wait for current bookings to complete or cancel them first.";
        } else if (
          response.error.includes("ChargingStation.AlreadyDeactivated")
        ) {
          errorMessage = "This station is already deactivated.";
        } else if (response.error.includes("ChargingStation.NotFound")) {
          errorMessage = "Charging station not found.";
        } else {
          errorMessage = response.error;
        }
      }

      throw new Error(errorMessage);
    }

    return;
  },

  activateStation: async (id: string): Promise<void> => {
    const response = await frontendApi.post<ChargingStation>(
      FRONTEND_API_ENDPOINTS.STATIONS.ACTIVATE(id),
      {}
    );

    if (response.error) {
      let errorMessage = "Failed to activate station";

      if (response.error.includes("ChargingStation.NotFound")) {
        errorMessage = "Charging station not found.";
      } else {
        errorMessage = response.error;
      }

      throw new Error(errorMessage);
    }
    return;
  },

  updateSchedule: async (
    id: string,
    schedule: DailySchedule[]
  ): Promise<ChargingStation> => {
    const response = await frontendApi.put<ChargingStation>(
      FRONTEND_API_ENDPOINTS.STATIONS.SCHEDULE(id),
      { schedule }
    );

    if (response.error || !response.data) {
      throw new Error(response.error || "Failed to update schedule");
    }

    return response.data;
  },

  updateSlots: async (
    id: string,
    availableSlots: number
  ): Promise<ChargingStation> => {
    const response = await frontendApi.put<ChargingStation>(
      FRONTEND_API_ENDPOINTS.STATIONS.SLOTS(id),
      { availableSlots }
    );

    if (response.error || !response.data) {
      throw new Error(response.error || "Failed to update slots");
    }

    return response.data;
  },
};
export const stationKeys = {
  all: ["stations"] as const,
  lists: () => [...stationKeys.all, "list"] as const,
  list: (params: StationListParams) =>
    [...stationKeys.lists(), params] as const,
  details: () => [...stationKeys.all, "detail"] as const,
  detail: (id: string) => [...stationKeys.details(), id] as const,
};
export function useStations(params: StationListParams = {}) {
  return useQuery({
    queryKey: stationKeys.list(params),
    queryFn: () => stationsApi.getStations(params),
    staleTime: 5 * 60 * 1000,
  });
}
export function useStation(id: string) {
  return useQuery({
    queryKey: stationKeys.detail(id),
    queryFn: () => stationsApi.getStation(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}
export function useCreateStation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: stationsApi.createStation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stationKeys.lists() });
    },
  });
}
export function useUpdateStation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: stationsApi.updateStation,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: stationKeys.lists() });
      if (variables.id) {
        const detailKey = stationKeys.detail(variables.id);
        queryClient.invalidateQueries({ queryKey: detailKey });
        if (data) {
          queryClient.setQueryData(detailKey, data);
        }
      }
    },
  });
}
export function useDeactivateStation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: stationsApi.deactivateStation,
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: stationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: stationKeys.detail(id) });
    },
  });
}
export function useActivateStation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: stationsApi.activateStation,
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: stationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: stationKeys.detail(id) });
    },
  });
}
export function useUpdateStationSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, schedule }: { id: string; schedule: DailySchedule[] }) =>
      stationsApi.updateSchedule(id, schedule),
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: stationKeys.lists() });
      queryClient.setQueryData(stationKeys.detail(data.id!), data);
    },
  });
}
export function useUpdateStationSlots() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      availableSlots,
    }: {
      id: string;
      availableSlots: number;
    }) => stationsApi.updateSlots(id, availableSlots),
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: stationKeys.lists() });
      queryClient.setQueryData(stationKeys.detail(data.id!), data);
    },
  });
}
