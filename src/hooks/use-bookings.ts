import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { frontendApi } from "@/lib/api/frontend";
import { mapFrontendToBackendParamsEnhanced } from "@/lib/api/parameter-mapper";
import type { PaginatedResponse } from "@/lib/api/types";
import type {
  Booking,
  CreateBookingFormData,
  UpdateBookingFormData,
  BookingStatus,
} from "@/types";
interface BookingQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: BookingStatus;
  stationId?: string;
  evOwnerId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | boolean | undefined;
}
const bookingKeys = {
  all: ["bookings"] as const,
  lists: () => [...bookingKeys.all, "list"] as const,
  list: (params: BookingQueryParams) =>
    [...bookingKeys.lists(), params] as const,
  details: () => [...bookingKeys.all, "detail"] as const,
  detail: (id: string) => [...bookingKeys.details(), id] as const,
  activeByEvOwner: (evOwnerNIC: string) =>
    [...bookingKeys.all, "active", evOwnerNIC] as const,
};
export function useBookings(params: BookingQueryParams = {}) {
  return useQuery({
    queryKey: bookingKeys.list(params),
    queryFn: async (): Promise<PaginatedResponse<Booking>> => {
      const searchParams = mapFrontendToBackendParamsEnhanced(
        params,
        "bookings"
      );
      const response = await frontendApi.get<PaginatedResponse<Booking>>(
        `${FRONTEND_API_ENDPOINTS.BOOKINGS.LIST}?${searchParams.toString()}`
      );
      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }
      if (response.data) {
        return response.data;
      }

      return {
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrev: false,
        },
      };
    },
    staleTime: 30000,
  });
}
export function useBooking(id: string, enabled = true) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: async (): Promise<Booking> => {
      const response = await frontendApi.get<Booking>(
        FRONTEND_API_ENDPOINTS.BOOKINGS.DETAIL(id)
      );
      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }
      if (response.data) {
        return response.data;
      }
      throw {
        message: "Booking not found",
        status: 404,
        details: response,
      };
    },
    enabled: enabled && !!id,
  });
}
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateBookingFormData): Promise<Booking> => {
      const response = await frontendApi.post<Booking>(
        FRONTEND_API_ENDPOINTS.BOOKINGS.CREATE,
        data
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      if (response.data) {
        return response.data;
      }

      throw {
        message: "Failed to create booking - no data returned",
        status: response.status || 500,
        details: response,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
  });
}
export function useUpdateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: string;
      data: UpdateBookingFormData;
    }): Promise<Booking> => {
      const response = await frontendApi.put<Booking>(
        FRONTEND_API_ENDPOINTS.BOOKINGS.UPDATE(params.id),
        params.data
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      if (response.data) {
        return response.data;
      }

      throw {
        message: "Failed to update booking",
        status: response.status || 500,
        details: response,
      };
    },
    onSuccess: updatedBooking => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: bookingKeys.detail(updatedBooking.id),
      });
    },
  });
}
export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: string;
      cancellationReason: string;
    }): Promise<Booking | null> => {
      const response = await frontendApi.post<Booking>(
        FRONTEND_API_ENDPOINTS.BOOKINGS.CANCEL(params.id),
        { cancellationReason: params.cancellationReason }
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      // Handle 204 No Content - operation successful but no data returned
      if (response.status === 204) {
        return null;
      }

      // For other success statuses, expect data
      if (response.data) {
        return response.data;
      }

      throw {
        message: "Failed to cancel booking",
        status: response.status || 500,
        details: response,
      };
    },
    onSuccess: () => {
      // Always invalidate list queries to refresh data
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
  });
}

export function useApproveBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<Booking | null> => {
      const response = await frontendApi.post<Booking>(
        FRONTEND_API_ENDPOINTS.BOOKINGS.APPROVE(id),
        {}
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      if (response.status === 204) {
        return null;
      }

      if (response.data) {
        return response.data;
      }

      throw {
        message: "Failed to approve booking",
        status: response.status || 500,
        details: response,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
  });
}

export function useCompleteBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<Booking | null> => {
      const response = await frontendApi.post<Booking>(
        FRONTEND_API_ENDPOINTS.BOOKINGS.COMPLETE(id),
        {}
      );

      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }

      if (response.status === 204) {
        return null;
      }

      if (response.data) {
        return response.data;
      }

      throw {
        message: "Failed to complete booking",
        status: response.status || 500,
        details: response,
      };
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      if (id) {
        queryClient.invalidateQueries({ queryKey: bookingKeys.detail(id) });
      }
    },
  });
}

export const bookingValidation = {
  isWithinSevenDays: (date: string): boolean => {
    const targetDate = new Date(date);
    const today = new Date();
    const sevenDaysFromNow = new Date(
      today.getTime() + 7 * 24 * 60 * 60 * 1000
    );
    return targetDate <= sevenDaysFromNow && targetDate >= today;
  },
  canModifyBooking: (
    reservationDate: string,
    reservationTime: string
  ): boolean => {
    const reservationDateTime = new Date(
      `${reservationDate}T${reservationTime}`
    );
    const now = new Date();
    const twelveHoursFromNow = new Date(now.getTime() + 12 * 60 * 60 * 1000);
    return reservationDateTime > twelveHoursFromNow;
  },
  getModificationDeadline: (
    reservationDate: string,
    reservationTime: string
  ): string => {
    const reservationDateTime = new Date(
      `${reservationDate}T${reservationTime}`
    );
    const deadline = new Date(
      reservationDateTime.getTime() - 12 * 60 * 60 * 1000
    );
    return deadline.toLocaleString();
  },
};

// Hook to fetch active bookings for a specific EV owner by NIC
export function useActiveBookingsByEvOwner(evOwnerNIC: string, enabled = true) {
  return useQuery({
    queryKey: bookingKeys.activeByEvOwner(evOwnerNIC),
    queryFn: async (): Promise<Booking[]> => {
      const response = await frontendApi.get<Booking[]>(
        FRONTEND_API_ENDPOINTS.BOOKINGS.ACTIVE_BY_EV_OWNER(evOwnerNIC)
      );
      if (response.error) {
        throw {
          message: response.error,
          status: response.status,
          details: response,
        };
      }
      return response.data || [];
    },
    enabled: enabled && !!evOwnerNIC,
    staleTime: 30000,
  });
}
