import type { LucideIcon } from "lucide-react";

import type { AdminStats } from "@/types";

export interface FormattedDashboardStat {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  accentClass: string;
  cardClass: string;
  iconClass: string;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("en-US").format(num);
}

// Since we don't have historical data for percentage changes,
// we'll show static placeholders that indicate "vs last month"
export function formatAdminStatsForDisplay(
  stats: AdminStats
): Omit<
  FormattedDashboardStat,
  "icon" | "accentClass" | "cardClass" | "iconClass"
>[] {
  return [
    {
      title: "Total EV Owners",
      value: formatNumber(stats.totalEVOwners),
      change: "vs last month", // Without historical data, we show descriptive text
      changeType: "neutral" as const,
    },
    {
      title: "Active Stations",
      value: formatNumber(stats.totalActiveChargingStations),
      change: "currently active",
      changeType: "positive" as const,
    },
    {
      title: "Today's Bookings",
      value: formatNumber(stats.todaysBookings),
      change: "today",
      changeType: "positive" as const,
    },
    {
      title: "Revenue This Month",
      value: formatCurrency(stats.totalRevenueThisMonth),
      change: "this month",
      changeType: "positive" as const,
    },
  ];
}
