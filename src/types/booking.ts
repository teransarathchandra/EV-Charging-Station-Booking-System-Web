import { z } from "zod";

export enum BookingStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export interface Booking {
  id: string;
  evOwnerId: string;
  evOwnerName: string;
  evOwnerNic: string;
  stationId: string;
  stationName: string;
  stationLocation: string;
  slotNumber: number;
  reservationDate: string; // ISO date string
  reservationTime: string; // HH:mm format
  duration: number; // minutes
  status: BookingStatus;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  qrCode?: string; // For approved bookings
  notes?: string;
}

export interface CreateBookingRequest {
  evOwnerId: string;
  stationId: string;
  slotNumber: number;
  reservationDate: string;
  reservationTime: string;
  duration: number;
  notes?: string;
}

export interface UpdateBookingRequest {
  reservationDate?: string;
  reservationTime?: string;
  duration?: number;
  notes?: string;
}

export interface BookingFilters {
  status?: BookingStatus;
  evOwnerId?: string;
  stationId?: string;
  dateFrom?: string;
  dateTo?: string;
}

// Zod schemas for validation
export const createBookingSchema = z.object({
  evOwnerId: z.string().min(1, "EV Owner is required"),
  stationId: z.string().min(1, "Station is required"),
  slotNumber: z.number().min(1, "Slot number is required"),
  reservationDate: z.string().min(1, "Reservation date is required"),
  reservationTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
  duration: z
    .number()
    .min(15, "Minimum duration is 15 minutes")
    .max(480, "Maximum duration is 8 hours"),
  notes: z.string().optional(),
});

export const updateBookingSchema = z.object({
  reservationDate: z.string().optional(),
  reservationTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format")
    .optional(),
  duration: z
    .number()
    .min(15, "Minimum duration is 15 minutes")
    .max(480, "Maximum duration is 8 hours")
    .optional(),
  notes: z.string().optional(),
});

export type CreateBookingFormData = z.infer<typeof createBookingSchema>;
export type UpdateBookingFormData = z.infer<typeof updateBookingSchema>;
