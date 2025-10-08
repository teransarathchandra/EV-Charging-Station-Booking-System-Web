import { z } from "zod";

export const adminStatsSchema = z.object({
  totalEVOwners: z.number().int().min(0),
  totalActiveChargingStations: z.number().int().min(0),
  todaysBookings: z.number().int().min(0),
  totalRevenueThisMonth: z.number().min(0),
});

export type AdminStatsSchemaType = z.infer<typeof adminStatsSchema>;
