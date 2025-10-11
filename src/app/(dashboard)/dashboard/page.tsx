"use client";

import { ActiveStationsMapWidget } from "@/components/dashboard/active-stations-map-widget";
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
    <div className="flex-1 space-y-10 pb-8">
      {/* Enhanced Dashboard Header with Animation */}
      <div className="animate-in fade-in slide-in-from-top-4 space-y-3 duration-700">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-indigo-500/20 shadow-lg shadow-blue-500/25">
            <div className="h-8 w-8 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600" />
          </div>
          <div>
            <h1 className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-4xl font-bold tracking-tight text-transparent">
              Dashboard Overview
            </h1>
            <p className="text-muted-foreground text-lg font-medium">
              Monitor your EV charging station ecosystem in real-time
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced Stats and Analytics Grid */}
      <div className="animate-in fade-in slide-in-from-bottom-6 grid gap-8 delay-200 duration-700 md:grid-cols-1 lg:grid-cols-3">
        {/* First Row: 2 Stats + 1 Chart */}
        <div className="h-fit transform transition-all duration-300 hover:scale-[1.03]">
          <TodayBookingsCard />
        </div>
        <div className="h-fit transform transition-all duration-300 hover:scale-[1.03]">
          <RecentEvOwnersCard />
        </div>
        <div className="h-fit transform transition-all duration-300 hover:scale-[1.02]">
          <AcDcDistributionChart />
        </div>

        {/* Second Row: 1 Chart + 1 Stats + 1 Chart */}
        <div className="h-fit transform transition-all duration-300 hover:scale-[1.02]">
          <BookingStatusChart />
        </div>
        <div className="h-fit transform transition-all duration-300 hover:scale-[1.03]">
          <RecentStationsCard />
        </div>
        <div className="h-fit transform transition-all duration-300 hover:scale-[1.02]">
          <CancellationReasonsChart />
        </div>
      </div>

      {/* Main Activity Section with Enhanced Cards */}
      <div className="animate-in fade-in slide-in-from-bottom-6 grid gap-8 delay-300 duration-700 md:grid-cols-1 lg:grid-cols-2">
        <div className="transform transition-all duration-300 hover:scale-[1.02]">
          <RecentActivityCard />
        </div>
        <div className="transform transition-all duration-300 hover:scale-[1.02]">
          <TopBusiestStationsWidget />
        </div>
      </div>

      {/* Active Stations Map Section */}
      <div className="animate-in fade-in slide-in-from-bottom-6 delay-400 duration-700">
        <div className="transform transition-all duration-300 hover:scale-[1.01]">
          <ActiveStationsMapWidget />
        </div>
      </div>

      {/* Trends & Insights Section with Enhanced Styling */}
      <div className="animate-in fade-in slide-in-from-bottom-6 space-y-6 delay-500 duration-700">
        <div className="flex items-center gap-4">
          <div className="h-10 w-1 rounded-full bg-gradient-to-b from-green-500 to-blue-600" />
          <h2 className="text-foreground text-2xl font-semibold">
            Booking Trends & Insights
          </h2>
        </div>
        <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-1">
          <div className="transform transition-all duration-300 hover:scale-[1.01]">
            <DailyBookingsTrendChart />
          </div>
        </div>
      </div>
    </div>
  );
}
