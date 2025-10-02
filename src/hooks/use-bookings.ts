import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { frontendApi } from "@/lib/api/frontend";
import type { PaginatedResponse } from "@/lib/api/types";
import type {
  Booking,
  CreateBookingFormData,
  UpdateBookingFormData,
  BookingStatus,
} from "@/types";
interface BookingQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: BookingStatus;
  stationId?: string;
  evOwnerId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
const bookingKeys = {
  all: ["bookings"] as const,
  lists: () => [...bookingKeys.all, "list"] as const,
  list: (params: BookingQueryParams) =>
    [...bookingKeys.lists(), params] as const,
  details: () => [...bookingKeys.all, "detail"] as const,
  detail: (id: string) => [...bookingKeys.details(), id] as const,
};
export function useBookings(params: BookingQueryParams = {}) {
  return useQuery({
    queryKey: bookingKeys.list(params),
    queryFn: async (): Promise<PaginatedResponse<Booking>> => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", params.page.toString());
      if (params.limit) searchParams.set("limit", params.limit.toString());
      if (params.search) searchParams.set("search", params.search);
      if (params.status) searchParams.set("status", params.status);
      if (params.stationId) searchParams.set("stationId", params.stationId);
      if (params.evOwnerId) searchParams.set("evOwnerId", params.evOwnerId);
      if (params.dateFrom) searchParams.set("dateFrom", params.dateFrom);
      if (params.dateTo) searchParams.set("dateTo", params.dateTo);
      if (params.sortBy) searchParams.set("sortBy", params.sortBy);
      if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);
      const response = await frontendApi.get<{
        success: boolean;
        data: PaginatedResponse<Booking>;
      }>(`${FRONTEND_API_ENDPOINTS.BOOKINGS.LIST}?${searchParams.toString()}`);
      if (response.error) {
        throw new Error(response.error);
      }
      if (
        response.data &&
        typeof response.data === "object" &&
        "success" in response.data &&
        response.data.success &&
        response.data.data
      ) {
        return response.data.data as PaginatedResponse<Booking>;
      }
      if (
        response.data &&
        typeof response.data === "object" &&
        "data" in response.data &&
        "pagination" in response.data
      ) {
        return response.data as unknown as PaginatedResponse<Booking>;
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
      const response = await frontendApi.get<{
        success: boolean;
        data: Booking;
      }>(FRONTEND_API_ENDPOINTS.BOOKINGS.DETAIL(id));
      if (response.error) {
        throw new Error(response.error);
      }
      if (response.data?.success && response.data?.data) {
        return response.data.data;
      }
      throw new Error("Booking not found");
    },
    enabled: enabled && !!id,
  });
}
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateBookingFormData): Promise<Booking> => {
      const response = await frontendApi.post<{
        success: boolean;
        data: Booking;
      }>(FRONTEND_API_ENDPOINTS.BOOKINGS.CREATE, data);
      if (response.error) {
        throw new Error(response.error);
      }
      if (response.data?.success && response.data?.data) {
        return response.data.data;
      }
      throw new Error("Failed to create booking");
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
      const response = await frontendApi.put<{
        success: boolean;
        data: Booking;
      }>(FRONTEND_API_ENDPOINTS.BOOKINGS.UPDATE(params.id), params.data);
      if (response.error) {
        throw new Error(response.error);
      }
      if (response.data?.success && response.data?.data) {
        return response.data.data;
      }
      throw new Error("Failed to update booking");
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
    mutationFn: async (id: string): Promise<Booking> => {
      const response = await frontendApi.delete<{
        success: boolean;
        data: Booking;
      }>(FRONTEND_API_ENDPOINTS.BOOKINGS.DELETE(id));
      if (response.error) {
        throw new Error(response.error);
      }
      if (response.data?.success && response.data?.data) {
        return response.data.data;
      }
      throw new Error("Failed to cancel booking");
    },
    onSuccess: cancelledBooking => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: bookingKeys.detail(cancelledBooking.id),
      });
    },
  });
}
export function useApproveBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<Booking> => {
      const response = await frontendApi.post<{
        success: boolean;
        data: Booking;
      }>(FRONTEND_API_ENDPOINTS.BOOKINGS.APPROVE(id), {});
      if (response.error) {
        throw new Error(response.error);
      }
      if (response.data?.success && response.data?.data) {
        return response.data.data;
      }
      throw new Error("Failed to approve booking");
    },
    onSuccess: approvedBooking => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: bookingKeys.detail(approvedBooking.id),
      });
    },
  });
}
export function useRejectBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<Booking> => {
      const response = await frontendApi.post<{
        success: boolean;
        data: Booking;
      }>(FRONTEND_API_ENDPOINTS.BOOKINGS.REJECT(id), {});
      if (response.error) {
        throw new Error(response.error);
      }
      if (response.data?.success && response.data?.data) {
        return response.data.data;
      }
      throw new Error("Failed to reject booking");
    },
    onSuccess: rejectedBooking => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: bookingKeys.detail(rejectedBooking.id),
      });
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
