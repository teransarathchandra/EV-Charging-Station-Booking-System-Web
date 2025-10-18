import { z } from "zod";

import type { BookingStatus } from "./enums";

export interface Booking {
  id: string;
  bookingNumber: string;
  evOwnerNIC: string;
  evOwnerFirstName: string;
  evOwnerLastName: string;
  evOwnerFullName: string;
  chargingStationId: string;
  stationCode: string;
  chargingStationName: string;
  bookingDate: string;
  reservationDateTime: string;
  status: BookingStatus;
  qrCode?: string;
  createdDate: string;
  updatedDate?: string;
  approvedDate?: string;
  completedDate?: string;
  cancelledDate?: string;
  cancelledBy?: string;
  cancelledByName?: string;
  cancelledByRole?: string;
  cancellationReason?: string;
  canBeModified: boolean;
}

export interface CreateBookingRequest {
  evOwnerNIC: string;
  chargingStationId: string;
  reservationDateTime: string;
}

export interface UpdateBookingRequest {
  reservationDateTime?: string;
}

export interface BookingFilters {
  status?: BookingStatus;
  evOwnerNIC?: string;
  evOwnerName?: string;
  chargingStationId?: string;
  fromDate?: string;
  toDate?: string;
}

export const createBookingSchema = z.object({
  evOwnerNIC: z.string().min(1, "EV Owner NIC is required"),
  chargingStationId: z.string().min(1, "Charging Station is required"),
  reservationDateTime: z.string().min(1, "Reservation date/time is required"),
  physicalSlot: z.number().min(1, "Physical slot is required"),
  durationMinutes: z.number().min(15, "Duration must be at least 15 minutes"),
});

// Extended schema for the form with additional UI fields
export const createBookingFormSchema = z.object({
  evOwnerNIC: z.string().min(1, "EV Owner NIC is required"),
  chargingStationId: z.string().min(1, "Charging Station is required"),
  reservationDateTime: z.date().refine(date => {
    return date > new Date();
  }, "Reservation date and time must be in the future"),
  slotNumber: z.number().min(1, "Slot number is required"),
  duration: z.number().min(15, "Duration must be at least 15 minutes"),
  notes: z.string().optional(),
});

export const updateBookingSchema = z.object({
  reservationDateTime: z.string().optional(),
});

export type CreateBookingFormData = z.infer<typeof createBookingSchema>;
export type CreateBookingFormUIData = z.infer<typeof createBookingFormSchema>;
export type UpdateBookingFormData = z.infer<typeof updateBookingSchema>;
