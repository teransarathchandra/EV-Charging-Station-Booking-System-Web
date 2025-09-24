import { z } from "zod";

// Booking status types
const bookingStatuses = [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

// Date/time validation helpers
const now = new Date();
const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
const twelveHoursFromNow = new Date(now.getTime() + 12 * 60 * 60 * 1000);

// Duration validation (15 minutes to 8 hours)
const durationSchema = z
  .number()
  .min(15, "Booking duration must be at least 15 minutes")
  .max(480, "Booking duration cannot exceed 8 hours (480 minutes)");

export const bookingSchema = z
  .object({
    evOwnerId: z.string().min(1, "EV Owner ID is required"),

    stationId: z.string().min(1, "Station ID is required"),

    startDateTime: z.date().refine(
      date => {
        const bookingDate = new Date(date);
        return bookingDate > now && bookingDate <= sevenDaysFromNow;
      },
      {
        message: "Booking must be within 7 days from now",
      }
    ),

    endDateTime: z.date(),

    duration: durationSchema,

    notes: z
      .string()
      .max(500, "Notes must be less than 500 characters")
      .optional(),

    status: z
      .enum(bookingStatuses, {
        message: "Invalid booking status",
      })
      .optional()
      .default("PENDING"),

    totalAmount: z
      .number()
      .min(0, "Total amount cannot be negative")
      .optional(),

    // Optional fields for updates
    id: z.string().optional(),
    createdAt: z.date().optional(),
    updatedAt: z.date().optional(),
    qrCode: z.string().optional(),
  })
  .refine(
    data => {
      // Ensure end date is after start date
      return data.endDateTime > data.startDateTime;
    },
    {
      message: "End time must be after start time",
      path: ["endDateTime"],
    }
  )
  .refine(
    data => {
      // Ensure duration matches the time difference
      const durationMs =
        data.endDateTime.getTime() - data.startDateTime.getTime();
      const durationMinutes = Math.floor(durationMs / (1000 * 60));
      return Math.abs(durationMinutes - data.duration) <= 1; // Allow 1 minute tolerance
    },
    {
      message: "Duration must match the time difference between start and end",
      path: ["duration"],
    }
  );

// Create booking schema (without system fields)
// Create booking schema with time constraints
export const createBookingSchema = z
  .object({
    evOwnerId: z.string().min(1, "EV Owner ID is required"),
    stationId: z.string().min(1, "Station ID is required"),
    startDateTime: z.date().refine(date => {
      const bookingDate = new Date(date);
      return bookingDate > now && bookingDate <= sevenDaysFromNow;
    }, "Booking start time must be within 7 days from now"),
    endDateTime: z.date(),
    duration: z
      .number()
      .min(30, "Minimum duration is 30 minutes")
      .max(480, "Maximum duration is 8 hours"),
  })
  .refine(data => data.endDateTime > data.startDateTime, {
    message: "End time must be after start time",
    path: ["endDateTime"],
  })
  .refine(
    data => {
      const durationMs =
        data.endDateTime.getTime() - data.startDateTime.getTime();
      const durationMinutes = durationMs / (1000 * 60);
      return Math.abs(durationMinutes - data.duration) <= 1; // Allow 1 minute tolerance
    },
    {
      message: "Duration must match the difference between start and end times",
      path: ["duration"],
    }
  );

// Update booking schema with modification time constraints
export const updateBookingSchema = z
  .object({
    id: z.string().min(1, "ID is required"),
    evOwnerId: z.string().min(1, "EV Owner ID is required"),
    stationId: z.string().min(1, "Station ID is required"),
    startDateTime: z.date().refine(date => {
      const bookingDate = new Date(date);
      return bookingDate > now && bookingDate <= sevenDaysFromNow;
    }, "Booking start time must be within 7 days from now"),
    endDateTime: z.date(),
    duration: z
      .number()
      .min(30, "Minimum duration is 30 minutes")
      .max(480, "Maximum duration is 8 hours"),
    status: z.enum(bookingStatuses).optional(),
  })
  .refine(data => data.endDateTime > data.startDateTime, {
    message: "End time must be after start time",
    path: ["endDateTime"],
  })
  .refine(
    data => {
      const durationMs =
        data.endDateTime.getTime() - data.startDateTime.getTime();
      const durationMinutes = durationMs / (1000 * 60);
      return Math.abs(durationMinutes - data.duration) <= 1; // Allow 1 minute tolerance
    },
    {
      message: "Duration must match the difference between start and end times",
      path: ["duration"],
    }
  )
  .refine(
    data => {
      // Check if booking can be modified (≥12 hours before start time)
      const startTime = new Date(data.startDateTime);
      return startTime >= twelveHoursFromNow;
    },
    {
      message:
        "Bookings can only be modified at least 12 hours before the start time",
      path: ["startDateTime"],
    }
  );

// Booking status update schema
export const bookingStatusSchema = z
  .object({
    id: z.string().min(1, "ID is required"),
    status: z.enum(bookingStatuses),
    reason: z.string().optional(),
  })
  .refine(
    _data => {
      // Status transition validation will be handled on the server side
      // Valid transitions: PENDING -> CONFIRMED/CANCELLED, CONFIRMED -> IN_PROGRESS/CANCELLED, etc.
      return true;
    },
    {
      message: "Invalid status transition",
    }
  );

// Booking cancellation schema with time constraints
export const cancelBookingSchema = z
  .object({
    id: z.string().min(1, "ID is required"),
    reason: z.string().optional(),
    startDateTime: z.date(), // Need this to validate cancellation time
  })
  .refine(
    data => {
      // Check if booking can be cancelled (≥12 hours before start time)
      const startTime = new Date(data.startDateTime);
      return startTime >= twelveHoursFromNow;
    },
    {
      message:
        "Bookings can only be cancelled at least 12 hours before the start time",
      path: ["startDateTime"],
    }
  );

// Search/filter schema for bookings
export const bookingSearchSchema = z.object({
  evOwnerId: z.string().optional(),
  stationId: z.string().optional(),
  status: z.enum(bookingStatuses).optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
});

// Time slot availability check schema
export const timeSlotCheckSchema = z
  .object({
    stationId: z.string().min(1, "Station ID is required"),
    startDateTime: z.date(),
    endDateTime: z.date(),
    excludeBookingId: z.string().optional(), // For updates
  })
  .refine(
    data => {
      return data.endDateTime > data.startDateTime;
    },
    {
      message: "End time must be after start time",
      path: ["endDateTime"],
    }
  )
  .refine(
    data => {
      // Check if the requested time is within 7 days
      const startTime = new Date(data.startDateTime);
      return startTime > now && startTime <= sevenDaysFromNow;
    },
    {
      message: "Time slot must be within 7 days from now",
      path: ["startDateTime"],
    }
  );

// Type exports
export type Booking = z.infer<typeof bookingSchema>;
export type CreateBooking = z.infer<typeof createBookingSchema>;
export type UpdateBooking = z.infer<typeof updateBookingSchema>;
export type BookingStatus = z.infer<typeof bookingStatusSchema>;
export type CancelBooking = z.infer<typeof cancelBookingSchema>;
export type BookingSearch = z.infer<typeof bookingSearchSchema>;
export type TimeSlotCheck = z.infer<typeof timeSlotCheckSchema>;
