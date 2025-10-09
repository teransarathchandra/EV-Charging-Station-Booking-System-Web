"use client";
import { format } from "date-fns";
import { Calendar, Clock, Users, Zap, Activity } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@/components/ui";
import { useDashboardRecent } from "@/hooks/use-dashboard";
import type { DashboardRecent } from "@/lib/validations/dashboard-schema";

interface RecentActivityItemProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  time: string;
  iconClass: string;
}

function RecentActivityItem({
  icon: Icon,
  title,
  description,
  time,
  iconClass,
}: RecentActivityItemProps) {
  return (
    <div className="flex items-center gap-4">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-inner ${iconClass}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 space-y-1">
        <p className="text-sm leading-none font-medium">{title}</p>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      <div className="text-muted-foreground text-sm font-medium">{time}</div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <Card className="relative overflow-hidden border border-white/60 bg-gradient-to-br from-white/85 via-white/70 to-white/50 shadow-[0_32px_60px_-40px_rgba(79,70,229,0.35)] transition-transform hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:from-slate-950/80 dark:via-slate-950/60 dark:to-slate-900/40">
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/20 to-purple-400/10">
            <Activity className="h-6 w-6 text-purple-600 dark:text-purple-300" />
          </div>
          <div>
            <Skeleton className="mb-2 h-5 w-[180px]" />
            <Skeleton className="h-4 w-[220px]" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div className="flex items-center gap-3 rounded-lg p-2" key={index}>
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-[150px]" />
                <Skeleton className="h-3 w-[200px]" />
              </div>
              <Skeleton className="h-3 w-[40px]" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ErrorState() {
  return (
    <Card className="relative overflow-hidden border border-red-200/60 bg-gradient-to-br from-red-50/80 via-white/80 to-white/40 dark:border-red-800/40 dark:from-red-950/25">
      <CardHeader className="relative pb-4">
        <CardTitle className="text-xl font-semibold text-red-700 dark:text-red-300">
          Recent Activity
        </CardTitle>
        <CardDescription>Unable to load recent activities</CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <p className="text-sm text-red-600 dark:text-red-400">
          Failed to fetch recent activity data. Please try refreshing the page.
        </p>
      </CardContent>
    </Card>
  );
}

function formatTimeAgo(dateTime: string): string {
  const date = new Date(dateTime);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return "now";
  if (diffMinutes < 60) return `${diffMinutes}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return format(date, "MMM d");
}

function getActivityData(data: DashboardRecent): RecentActivityItemProps[] {
  const activities: RecentActivityItemProps[] = [];

  // Latest EV Owner registrations
  data.recentEvOwners.slice(0, 2).forEach(owner => {
    activities.push({
      icon: Users,
      title: "New EV Owner Registration",
      description: `${owner.name} registered with email ${owner.email}`,
      time: formatTimeAgo(owner.createdAtUtc),
      iconClass:
        "bg-gradient-to-br from-emerald-400/25 to-emerald-400/10 text-emerald-600 dark:text-emerald-300",
    });
  });

  // Recent bookings
  data.latestBookings.slice(0, 2).forEach(booking => {
    activities.push({
      icon: Calendar,
      title: "New Booking Created",
      description: `${booking.ownerNic} booked ${booking.stationName} for ${format(new Date(booking.reservationDateTimeUtc), "MMM d, h:mm a")}`,
      time: formatTimeAgo(booking.createdAtUtc),
      iconClass:
        "bg-gradient-to-br from-fuchsia-400/25 to-purple-400/15 text-purple-500 dark:text-purple-300",
    });
  });

  // Completed sessions
  data.completedSessions.slice(0, 1).forEach(session => {
    activities.push({
      icon: Zap,
      title: "Charging Session Completed",
      description: `${session.ownerNic} completed charging at ${session.stationName} (${session.durationMinutes}min)`,
      time: formatTimeAgo(session.completedAtUtc),
      iconClass:
        "bg-gradient-to-br from-indigo-400/25 to-sky-400/15 text-indigo-500 dark:text-indigo-300",
    });
  });

  // Urgent pending bookings
  data.urgentPending.slice(0, 1).forEach(urgent => {
    activities.push({
      icon: Clock,
      title: "Urgent Pending Booking",
      description: `${urgent.ownerNic} has booking at ${urgent.stationName} starting in ${urgent.minutesUntilStart} minutes`,
      time: "urgent",
      iconClass:
        "bg-gradient-to-br from-amber-400/25 to-orange-400/15 text-amber-600 dark:text-amber-300",
    });
  });

  return activities.slice(0, 5).sort((a, b) => {
    if (a.time === "urgent") return -1;
    if (b.time === "urgent") return 1;
    return 0;
  });
}

export function RecentActivityCard() {
  const { data, isLoading, error } = useDashboardRecent(5);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error || !data) {
    return <ErrorState />;
  }

  const activities = getActivityData(data);

  return (
    <Card className="relative overflow-hidden border border-white/60 bg-gradient-to-br from-white/85 via-white/70 to-white/50 shadow-[0_32px_60px_-40px_rgba(79,70,229,0.35)] transition-transform hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:from-slate-950/80 dark:via-slate-950/60 dark:to-slate-900/40">
      <span className="pointer-events-none absolute top-10 -right-24 h-52 w-52 rounded-full bg-amber-400/15 blur-3xl dark:bg-amber-500/20" />
      <span className="pointer-events-none absolute -top-10 -left-10 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl dark:bg-emerald-500/20" />
      <CardHeader className="relative pb-4">
        <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
          Recent Activity
        </CardTitle>
        <CardDescription>Latest system events and updates</CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <div className="space-y-6">
          {activities.length > 0 ? (
            activities.map((activity, index) => (
              <RecentActivityItem key={index} {...activity} />
            ))
          ) : (
            <p className="text-muted-foreground text-sm">
              No recent activity to display
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
