import { z } from "zod";

export const adminStatsSchema = z.object({
  totalEVOwners: z.number().int().min(0),
  totalActiveChargingStations: z.number().int().min(0),
  todaysBookings: z.number().int().min(0),
  totalRevenueThisMonth: z.number().min(0),
});

export type AdminStatsSchemaType = z.infer<typeof adminStatsSchema>;

// Recent data schemas
export const recentEvOwnerSchema = z.object({
  id: z.string(),
  nic: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  createdAtUtc: z.string().datetime(),
});

export const recentBookingSchema = z.object({
  id: z.string(),
  ownerNic: z.string(),
  ownerName: z.string(),
  stationId: z.string(),
  stationName: z.string(),
  status: z.string(),
  reservationDateTimeUtc: z.string().datetime(),
  createdAtUtc: z.string().datetime(),
});

export const recentSessionSchema = z.object({
  bookingId: z.string(),
  ownerNic: z.string(),
  stationId: z.string(),
  stationName: z.string(),
  startedAtUtc: z.string().datetime(),
  completedAtUtc: z.string().datetime(),
  durationMinutes: z.number().int(),
});

export const recentCancellationSchema = z.object({
  bookingId: z.string(),
  ownerNic: z.string(),
  stationId: z.string(),
  stationName: z.string(),
  cancelledAtUtc: z.string().datetime(),
  reason: z.string(),
});

export const pendingApprovalSchema = z.object({
  id: z.string(),
  ownerNic: z.string(),
  stationName: z.string(),
  reservationDateTimeUtc: z.string().datetime(),
  createdAtUtc: z.string().datetime(),
  pendingMinutes: z.number().int(),
});

export const urgentPendingSchema = z.object({
  id: z.string(),
  ownerNic: z.string(),
  stationName: z.string(),
  reservationDateTimeUtc: z.string().datetime(),
  minutesUntilStart: z.number().int(),
});

export const dashboardRecentSchema = z.object({
  recentEvOwners: z.array(recentEvOwnerSchema),
  latestBookings: z.array(recentBookingSchema),
  completedSessions: z.array(recentSessionSchema),
  cancellations: z.array(recentCancellationSchema),
  pendingApprovals: z.array(pendingApprovalSchema),
  urgentPending: z.array(urgentPendingSchema),
});

// Station schemas
export const busyStationSchema = z.object({
  stationId: z.string(),
  stationName: z.string(),
  bookedSlotsToday: z.number().int().min(0),
  totalSlotsToday: z.number().int().min(0),
  utilizationPct: z.number().min(0).max(100),
});

// Chart data schemas
export const dailyTrendDataSchema = z.object({
  date: z.string(),
  total: z.number().int().min(0),
  completed: z.number().int().min(0),
  cancelled: z.number().int().min(0),
});

export const distributionDataSchema = z.object({
  label: z.string(),
  value: z.number().int().min(0),
});

// Type exports
export type AdminStats = z.infer<typeof adminStatsSchema>;
export type RecentEvOwner = z.infer<typeof recentEvOwnerSchema>;
export type RecentBooking = z.infer<typeof recentBookingSchema>;
export type RecentSession = z.infer<typeof recentSessionSchema>;
export type RecentCancellation = z.infer<typeof recentCancellationSchema>;
export type PendingApproval = z.infer<typeof pendingApprovalSchema>;
export type UrgentPending = z.infer<typeof urgentPendingSchema>;
export type DashboardRecent = z.infer<typeof dashboardRecentSchema>;
export type BusyStation = z.infer<typeof busyStationSchema>;
export type DailyTrendData = z.infer<typeof dailyTrendDataSchema>;
export type DistributionData = z.infer<typeof distributionDataSchema>;
