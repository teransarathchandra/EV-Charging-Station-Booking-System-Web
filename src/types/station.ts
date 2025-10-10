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

// Backend OperatingHours structure
export const OperatingHoursSchema = z.object({
  dayOfWeek: z.string(), // Backend sends day names as strings like "Monday", "Tuesday"
  startTime: z
    .string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Must be in HH:mm format"),
  endTime: z
    .string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Must be in HH:mm format"),
  isOpen: z.boolean(),
});

export const TimeSlotSchema = z.object({
  startTime: z
    .string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Must be in HH:mm format"),
  endTime: z
    .string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Must be in HH:mm format"),
});
export const DailyScheduleSchema = z.object({
  dayOfWeek: z.nativeEnum(DayOfWeek),
  isOpen: z.boolean(),
  timeSlots: z.array(TimeSlotSchema).optional(),
});
export const LocationSchema = z.object({
  city: z.string().min(2, "City is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});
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
  pricePerHour: z
    .number({ message: "Price per hour is required" })
    .int("Price must be a whole number")
    .min(1, "Price must be at least LKR 1 per hour")
    .max(10000, "Price cannot exceed LKR 10,000 per hour"),
  status: z.nativeEnum(StationStatus),
  operatingHours: z.array(OperatingHoursSchema).optional(), // Updated to use operatingHours from backend
  schedule: z
    .array(DailyScheduleSchema)
    .length(7, "Must have schedule for all 7 days")
    .optional(), // Made optional as backend uses operatingHours
  operatorId: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});
export const CreateStationSchema = ChargingStationSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  availableSlots: true,
}).partial({
  schedule: true, // Make schedule optional for creation
});
export const UpdateStationSchema = ChargingStationSchema.omit({
  createdAt: true,
  updatedAt: true,
})
  .partial()
  .required({ id: true });
export type OperatingHours = z.infer<typeof OperatingHoursSchema>;
export type TimeSlot = z.infer<typeof TimeSlotSchema>;
export type DailySchedule = z.infer<typeof DailyScheduleSchema>;
export type Location = z.infer<typeof LocationSchema>;
export type ChargingStation = z.infer<typeof ChargingStationSchema>;
export type CreateStationInput = z.infer<typeof CreateStationSchema>;
export type UpdateStationInput = z.infer<typeof UpdateStationSchema>;
export const STATION_TYPE_LABELS: Record<StationType, string> = {
  [StationType.AC]: "AC Charging",
  [StationType.DC]: "DC Fast Charging",
};
export const STATION_STATUS_LABELS: Record<StationStatus, string> = {
  [StationStatus.ACTIVE]: "Active",
  [StationStatus.INACTIVE]: "Inactive",
  [StationStatus.MAINTENANCE]: "Under Maintenance",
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

// Map backend day strings to frontend enum values
export const BACKEND_DAY_TO_ENUM: Record<string, DayOfWeek> = {
  Monday: DayOfWeek.MONDAY,
  Tuesday: DayOfWeek.TUESDAY,
  Wednesday: DayOfWeek.WEDNESDAY,
  Thursday: DayOfWeek.THURSDAY,
  Friday: DayOfWeek.FRIDAY,
  Saturday: DayOfWeek.SATURDAY,
  Sunday: DayOfWeek.SUNDAY,
};

export const DEFAULT_SCHEDULE: DailySchedule[] = Object.values(DayOfWeek).map(
  day => ({
    dayOfWeek: day,
    isOpen: true,
    timeSlots: [{ startTime: "00:00", endTime: "23:59" }],
  })
);
