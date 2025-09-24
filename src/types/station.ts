import { z } from "zod";

import { StationType, StationStatus } from "./enums";

export enum DayOfWeek {
  MONDAY = "MONDAY",
  TUESDAY = "TUESDAY",
  WEDNESDAY = "WEDNESDAY",
  THURSDAY = "THURSDAY",
  FRIDAY = "FRIDAY",
  SATURDAY = "SATURDAY",
  SUNDAY = "SUNDAY",
}

// Time slot for schedule (HH:mm format)
export const TimeSlotSchema = z.object({
  startTime: z
    .string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Must be in HH:mm format"),
  endTime: z
    .string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Must be in HH:mm format"),
});

// Daily schedule
export const DailyScheduleSchema = z.object({
  dayOfWeek: z.nativeEnum(DayOfWeek),
  isOpen: z.boolean(),
  timeSlots: z.array(TimeSlotSchema).optional(),
});

// Location schema
export const LocationSchema = z.object({
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(2, "City is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

// Charging station schema
export const ChargingStationSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "Station name must be at least 3 characters"),
  type: z.nativeEnum(StationType),
  location: LocationSchema,
  totalSlots: z
    .number()
    .min(1, "Must have at least 1 slot")
    .max(50, "Cannot exceed 50 slots"),
  availableSlots: z.number().min(0),
  pricePerHour: z.number().min(0, "Price cannot be negative"),
  status: z.nativeEnum(StationStatus),
  schedule: z
    .array(DailyScheduleSchema)
    .length(7, "Must have schedule for all 7 days"),
  operatorId: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

// Form schemas (for create/update)
export const CreateStationSchema = ChargingStationSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  availableSlots: true,
});

export const UpdateStationSchema = ChargingStationSchema.omit({
  createdAt: true,
  updatedAt: true,
})
  .partial()
  .required({ id: true });

// TypeScript types
export type TimeSlot = z.infer<typeof TimeSlotSchema>;
export type DailySchedule = z.infer<typeof DailyScheduleSchema>;
export type Location = z.infer<typeof LocationSchema>;
export type ChargingStation = z.infer<typeof ChargingStationSchema>;
export type CreateStationInput = z.infer<typeof CreateStationSchema>;
export type UpdateStationInput = z.infer<typeof UpdateStationSchema>;

// Display helpers
export const STATION_TYPE_LABELS: Record<StationType, string> = {
  [StationType.AC]: "AC Charging",
  [StationType.DC]: "DC Fast Charging",
};

export const STATION_STATUS_LABELS: Record<StationStatus, string> = {
  [StationStatus.ACTIVE]: "Active",
  [StationStatus.INACTIVE]: "Inactive",
  [StationStatus.MAINTENANCE]: "Under Maintenance",
  [StationStatus.DEACTIVATED]: "Deactivated",
};

export const DAY_OF_WEEK_LABELS: Record<DayOfWeek, string> = {
  [DayOfWeek.MONDAY]: "Monday",
  [DayOfWeek.TUESDAY]: "Tuesday",
  [DayOfWeek.WEDNESDAY]: "Wednesday",
  [DayOfWeek.THURSDAY]: "Thursday",
  [DayOfWeek.FRIDAY]: "Friday",
  [DayOfWeek.SATURDAY]: "Saturday",
  [DayOfWeek.SUNDAY]: "Sunday",
};

// Default schedule template (24/7 operation)
export const DEFAULT_SCHEDULE: DailySchedule[] = Object.values(DayOfWeek).map(
  day => ({
    dayOfWeek: day,
    isOpen: true,
    timeSlots: [{ startTime: "00:00", endTime: "23:59" }],
  })
);
