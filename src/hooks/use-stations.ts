import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ApiResponse } from "@/lib/api/types";
import type {
  ChargingStation,
  CreateStationInput,
  UpdateStationInput,
  DailySchedule,
  PaginatedResponse,
} from "@/types";

// ListParams interface for station queries
interface StationListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// API functions
const stationsApi = {
  getStations: async (
    params: StationListParams = {}
  ): Promise<PaginatedResponse<ChargingStation>> => {
    const searchParams = new URLSearchParams();

    if (params.page) searchParams.set("page", params.page.toString());
    if (params.limit) searchParams.set("limit", params.limit.toString());
    if (params.search) searchParams.set("search", params.search);
    if (params.status) searchParams.set("status", params.status);
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);

    const response = await fetch(`/api/stations?${searchParams}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result: ApiResponse<PaginatedResponse<ChargingStation>> =
      await response.json();
    if (!result.data) {
      return {
        data: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
        success: false,
        message: "No data found",
      };
    }
    return result.data;
  },

  getStation: async (id: string): Promise<ChargingStation> => {
    const response = await fetch(`/api/stations/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result: ApiResponse<ChargingStation> = await response.json();
    if (!result.data) {
      throw new Error("Station not found");
    }
    return result.data;
  },

  createStation: async (
    station: CreateStationInput
  ): Promise<ChargingStation> => {
    const response = await fetch("/api/stations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(station),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.message || `HTTP error! status: ${response.status}`
      );
    }

    const result: ApiResponse<ChargingStation> = await response.json();
    if (!result.data) {
      throw new Error("Failed to create station");
    }
    return result.data;
  },

  updateStation: async (
    station: UpdateStationInput
  ): Promise<ChargingStation> => {
    const response = await fetch(`/api/stations/${station.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(station),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.message || `HTTP error! status: ${response.status}`
      );
    }

    const result: ApiResponse<ChargingStation> = await response.json();
    if (!result.data) {
      throw new Error("Failed to update station");
    }
    return result.data;
  },

  deactivateStation: async (id: string): Promise<ChargingStation> => {
    const response = await fetch(`/api/stations/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.message || `HTTP error! status: ${response.status}`
      );
    }

    const result: ApiResponse<ChargingStation> = await response.json();
    if (!result.data) {
      throw new Error("Failed to deactivate station");
    }
    return result.data;
  },

  updateSchedule: async (
    id: string,
    schedule: DailySchedule[]
  ): Promise<ChargingStation> => {
    const response = await fetch(`/api/stations/${id}/schedule`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ schedule }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.message || `HTTP error! status: ${response.status}`
      );
    }

    const result: ApiResponse<ChargingStation> = await response.json();
    if (!result.data) {
      throw new Error("Failed to update schedule");
    }
    return result.data;
  },

  updateSlots: async (
    id: string,
    availableSlots: number
  ): Promise<ChargingStation> => {
    const response = await fetch(`/api/stations/${id}/slots`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ availableSlots }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.message || `HTTP error! status: ${response.status}`
      );
    }

    const result: ApiResponse<ChargingStation> = await response.json();
    if (!result.data) {
      throw new Error("Failed to update slots");
    }
    return result.data;
  },
};

// Query keys
export const stationKeys = {
  all: ["stations"] as const,
  lists: () => [...stationKeys.all, "list"] as const,
  list: (params: StationListParams) =>
    [...stationKeys.lists(), params] as const,
  details: () => [...stationKeys.all, "detail"] as const,
  detail: (id: string) => [...stationKeys.details(), id] as const,
};

// Hooks
export function useStations(params: StationListParams = {}) {
  return useQuery({
    queryKey: stationKeys.list(params),
    queryFn: () => stationsApi.getStations(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useStation(id: string) {
  return useQuery({
    queryKey: stationKeys.detail(id),
    queryFn: () => stationsApi.getStation(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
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
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: stationKeys.lists() });
      queryClient.setQueryData(stationKeys.detail(data.id!), data);
    },
  });
}

export function useDeactivateStation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: stationsApi.deactivateStation,
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: stationKeys.lists() });
      queryClient.setQueryData(stationKeys.detail(data.id!), data);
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
