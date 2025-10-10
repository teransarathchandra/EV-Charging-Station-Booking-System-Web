import { z } from "zod";

import { StationType } from "@/types/enums";
import { DailyScheduleSchema } from "@/types/station";

const coordinatesSchema = z.object({
  latitude: z
    .number()
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90"),
  longitude: z
    .number()
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180"),
});
const timeSlotSchema = z
  .object({
    startTime: z
      .string()
      .regex(
        /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Time must be in HH:MM format"
      ),
    endTime: z
      .string()
      .regex(
        /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Time must be in HH:MM format"
      ),
    availableSlots: z
      .number()
      .min(0, "Available slots cannot be negative")
      .max(50, "Available slots cannot exceed 50"),
  })
  .refine(
    data => {
      const start = new Date(`1970-01-01T${data.startTime}:00`);
      const end = new Date(`1970-01-01T${data.endTime}:00`);
      return start < end;
    },
    {
      message: "End time must be after start time",
      path: ["endTime"],
    }
  );
const dailyScheduleSchema = z
  .object({
    isActive: z.boolean().default(true),
    slots: z.array(timeSlotSchema).min(1, "At least one time slot is required"),
  })
  .refine(
    data => {
      if (!data.isActive) return true;
      const slots = data.slots.sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      );
      for (let i = 0; i < slots.length - 1; i++) {
        const currentEnd = new Date(`1970-01-01T${slots[i].endTime}:00`);
        const nextStart = new Date(`1970-01-01T${slots[i + 1].startTime}:00`);
        if (currentEnd > nextStart) {
          return false;
        }
      }
      return true;
    },
    {
      message: "Time slots cannot overlap",
      path: ["slots"],
    }
  );
const weeklyScheduleSchema = z.object({
  monday: dailyScheduleSchema.optional(),
  tuesday: dailyScheduleSchema.optional(),
  wednesday: dailyScheduleSchema.optional(),
  thursday: dailyScheduleSchema.optional(),
  friday: dailyScheduleSchema.optional(),
  saturday: dailyScheduleSchema.optional(),
  sunday: dailyScheduleSchema.optional(),
});
export const stationSchema = z.object({
  name: z
    .string()
    .min(3, "Station name must be at least 3 characters")
    .max(100, "Station name must be less than 100 characters")
    .regex(
      /^[a-zA-Z0-9\s\-._]+$/,
      "Station name can only contain letters, numbers, spaces, hyphens, periods, and underscores"
    ),
  location: z.object({
    address: z
      .string()
      .min(10, "Address must be at least 10 characters")
      .max(250, "Address must be less than 250 characters"),
    city: z
      .string()
      .min(2, "City must be at least 2 characters")
      .max(50, "City must be less than 50 characters"),
    coordinates: coordinatesSchema,
  }),
  type: z.nativeEnum(StationType, {
    message: "Station type must be ac or dc",
  }),
  totalSlots: z
    .number()
    .min(1, "Station must have at least 1 slot")
    .max(50, "Station cannot have more than 50 slots"),
  pricePerHour: z
    .number()
    .min(0, "Price cannot be negative")
    .max(10000, "Price cannot exceed 10,000"),
  amenities: z.array(z.string()).optional().default([]),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "UNDER_MAINTENANCE"], {
      message: "Status must be ACTIVE, INACTIVE, or UNDER_MAINTENANCE",
    })
    .optional()
    .default("ACTIVE"),
  schedule: weeklyScheduleSchema.optional(),
  id: z.string().optional(),
  operatorId: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});
export const createStationSchema = stationSchema.omit({
  id: true,
  operatorId: true,
  createdAt: true,
  updatedAt: true,
  status: true,
});

// API-specific schema for direct API calls with flat structure
export const apiCreateStationSchema = z.object({
  name: z
    .string()
    .min(3, "Station name must be at least 3 characters")
    .max(100, "Station name must be less than 100 characters"),
  latitude: z
    .number()
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90"),
  longitude: z
    .number()
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180"),
  city: z
    .string()
    .min(2, "City must be at least 2 characters")
    .max(50, "City must be less than 50 characters"),
  stationType: z.nativeEnum(StationType, {
    message: "Station type must be ac or dc",
  }),
  totalSlots: z
    .number()
    .min(1, "Station must have at least 1 slot")
    .max(50, "Station cannot have more than 50 slots"),
  pricePerHour: z
    .number()
    .min(0, "Price cannot be negative")
    .max(10000, "Price cannot exceed 10,000"),
  schedule: z.array(DailyScheduleSchema).optional(), // Add schedule field as array
});
export const updateStationSchema = stationSchema
  .extend({
    id: z.string().min(1, "ID is required"),
    status: z.enum(["ACTIVE", "INACTIVE", "UNDER_MAINTENANCE"]).optional(),
  })
  .omit({
    createdAt: true,
    updatedAt: true,
  });
export const stationStatusSchema = z.object({
  id: z.string().min(1, "ID is required"),
  status: z.enum(["ACTIVE", "INACTIVE", "UNDER_MAINTENANCE"]),
  reason: z.string().optional(),
});
export const stationScheduleSchema = z.object({
  id: z.string().min(1, "ID is required"),
  schedule: weeklyScheduleSchema,
});
export type Station = z.infer<typeof stationSchema>;
export type CreateStation = z.infer<typeof createStationSchema>;
export type ApiCreateStation = z.infer<typeof apiCreateStationSchema>;
export type UpdateStation = z.infer<typeof updateStationSchema>;
export type StationStatus = z.infer<typeof stationStatusSchema>;
export type StationSchedule = z.infer<typeof stationScheduleSchema>;
export type TimeSlot = z.infer<typeof timeSlotSchema>;
export type DailySchedule = z.infer<typeof dailyScheduleSchema>;
export type WeeklySchedule = z.infer<typeof weeklyScheduleSchema>;
