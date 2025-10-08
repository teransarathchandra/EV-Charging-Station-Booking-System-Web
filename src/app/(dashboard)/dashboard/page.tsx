"use client";

import {
  AcDcDistributionChart,
  BookingStatusChart,
  CancellationReasonsChart,
  DailyBookingsTrendChart,
  TopBusiestStationsWidget,
} from "@/components/dashboard/dashboard-charts";
import { RecentActivityCard } from "@/components/dashboard/recent-activity-card";
import { RecentEvOwnersCard } from "@/components/dashboard/recent-ev-owners-card";
import { RecentStationsCard } from "@/components/dashboard/recent-stations-card";
import { TodayBookingsCard } from "@/components/dashboard/today-bookings-card";

export default function DashboardPage() {
  return (
    <div className="flex-1 space-y-8">
      {/* New Dashboard Cards */}
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        <RecentEvOwnersCard />
        <TodayBookingsCard />
        <RecentStationsCard />
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        <RecentActivityCard />
        <TopBusiestStationsWidget />
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        <AcDcDistributionChart />
        <BookingStatusChart />
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DailyBookingsTrendChart />
        </div>
        <CancellationReasonsChart />
      </div>
    </div>
  );
}
