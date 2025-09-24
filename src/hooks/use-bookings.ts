import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiClient } from "@/lib/api/client";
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
}

// Query keys
const bookingKeys = {
  all: ["bookings"] as const,
  lists: () => [...bookingKeys.all, "list"] as const,
  list: (params: BookingQueryParams) =>
    [...bookingKeys.lists(), params] as const,
  details: () => [...bookingKeys.all, "detail"] as const,
  detail: (id: string) => [...bookingKeys.details(), id] as const,
};

// Get bookings list with filters and pagination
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

      const response = await apiClient.get<{
        success: boolean;
        data: PaginatedResponse<Booking>;
      }>(`/api/bookings?${searchParams.toString()}`);

      // Handle the MSW response structure: {success: boolean, data: PaginatedResponse}
      if (response.success && response.data) {
        return response.data;
      }

      // Fallback for empty response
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
    staleTime: 30000, // 30 seconds
  });
}

// Get single booking by ID
export function useBooking(id: string, enabled = true) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: async (): Promise<Booking> => {
      const response = await apiClient.get<{ success: boolean; data: Booking }>(
        `/api/bookings/${id}`
      );

      // Handle the MSW response structure: {success: boolean, data: Booking}
      if (response.success && response.data) {
        return response.data;
      }

      throw new Error("Booking not found");
    },
    enabled: enabled && !!id,
  });
}

// Create booking mutation
export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateBookingFormData): Promise<Booking> => {
      const response = await apiClient.post<{
        success: boolean;
        data: Booking;
      }>("/api/bookings", data);

      if (response.success && response.data) {
        return response.data;
      }

      throw new Error("Failed to create booking");
    },
    onSuccess: () => {
      // Invalidate all booking lists
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });

      toast.success("Booking created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create booking");
    },
  });
}

// Update booking mutation
export function useUpdateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      data: UpdateBookingFormData;
    }): Promise<Booking> => {
      const response = await apiClient.put<{ success: boolean; data: Booking }>(
        `/api/bookings/${params.id}`,
        params.data
      );

      if (response.success && response.data) {
        return response.data;
      }

      throw new Error("Failed to update booking");
    },
    onSuccess: updatedBooking => {
      // Invalidate booking lists and specific booking detail
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: bookingKeys.detail(updatedBooking.id),
      });

      toast.success("Booking updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update booking");
    },
  });
}

// Cancel booking mutation
export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<Booking> => {
      const response = await apiClient.delete<{
        success: boolean;
        data: Booking;
      }>(`/api/bookings/${id}`);

      if (response.success && response.data) {
        return response.data;
      }

      throw new Error("Failed to cancel booking");
    },
    onSuccess: cancelledBooking => {
      // Invalidate booking lists and specific booking detail
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: bookingKeys.detail(cancelledBooking.id),
      });

      toast.success("Booking cancelled successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to cancel booking");
    },
  });
}

// Approve booking mutation (Backoffice only)
export function useApproveBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<Booking> => {
      const response = await apiClient.post<{
        success: boolean;
        data: Booking;
      }>(`/api/bookings/${id}/approve`);

      if (response.success && response.data) {
        return response.data;
      }

      throw new Error("Failed to approve booking");
    },
    onSuccess: approvedBooking => {
      // Invalidate booking lists and specific booking detail
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: bookingKeys.detail(approvedBooking.id),
      });

      toast.success("Booking approved successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to approve booking");
    },
  });
}

// Reject booking mutation (Backoffice only)
export function useRejectBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<Booking> => {
      const response = await apiClient.post<{
        success: boolean;
        data: Booking;
      }>(`/api/bookings/${id}/reject`);

      if (response.success && response.data) {
        return response.data;
      }

      throw new Error("Failed to reject booking");
    },
    onSuccess: rejectedBooking => {
      // Invalidate booking lists and specific booking detail
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: bookingKeys.detail(rejectedBooking.id),
      });

      toast.success("Booking rejected successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to reject booking");
    },
  });
}

// Business rule validation utilities
export const bookingValidation = {
  // Check if a date is within 7 days from today
  isWithinSevenDays: (date: string): boolean => {
    const targetDate = new Date(date);
    const today = new Date();
    const sevenDaysFromNow = new Date(
      today.getTime() + 7 * 24 * 60 * 60 * 1000
    );

    return targetDate <= sevenDaysFromNow && targetDate >= today;
  },

  // Check if booking can be modified (≥12 hours before reservation)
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

  // Get formatted time until modification deadline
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
