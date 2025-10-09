"use client";
import { format, isToday } from "date-fns";
import { Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
  Badge,
} from "@/components/ui";
import { ROUTES } from "@/constants";
import { useDashboardRecent } from "@/hooks/use-dashboard";
import { cn } from "@/lib/utils";

interface BookingItemProps {
  ownerNic: string;
  ownerName: string; // Now required from backend
  stationName: string;
  status: string;
  reservationDateTime: string;
  createdAt: string;
}

function BookingItem({
  ownerName,
  stationName,
  status,
  reservationDateTime,
  createdAt,
}: BookingItemProps) {
  const formatTimeAgo = (dateTime: string): string => {
    const date = new Date(dateTime);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return format(date, "MMM d");
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:hover:bg-yellow-900/40";
      case "approved":
        return "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/40";
      case "cancelled":
        return "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/40";
      case "completed":
        return "bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/40";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-900/30 dark:text-gray-300 dark:hover:bg-gray-900/40";
    }
  };

  // Now we have the customer name from backend
  const displayName = ownerName;

  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/50 p-2 transition-colors hover:bg-white/80 dark:bg-slate-900/30 dark:hover:bg-slate-900/50">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500/20 to-fuchsia-400/10 text-fuchsia-600 dark:text-fuchsia-300">
        <Calendar className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <p className="truncate text-sm font-medium">{displayName}</p>
          <Badge
            className={cn(
              "flex-shrink-0 px-2 py-0.5 text-xs",
              getStatusColor(status)
            )}
          >
            {status}
          </Badge>
        </div>
        <p className="text-muted-foreground truncate text-xs leading-tight">
          {stationName}
        </p>
        <p className="text-muted-foreground truncate text-xs leading-tight">
          {format(new Date(reservationDateTime), "MMM d, h:mm a")}
        </p>
      </div>
      <div className="text-muted-foreground flex-shrink-0 text-xs font-medium">
        {formatTimeAgo(createdAt)}
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <Card className="relative overflow-hidden border border-fuchsia-200/60 bg-gradient-to-br from-fuchsia-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(217,70,239,0.45)] dark:border-fuchsia-800/40 dark:from-fuchsia-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500/20 to-fuchsia-400/10">
            <Calendar className="h-6 w-6 text-fuchsia-600 dark:text-fuchsia-300" />
          </div>
          <div>
            <Skeleton className="mb-2 h-5 w-[180px]" />
            <Skeleton className="h-4 w-[220px]" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <div className="space-y-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              className="flex items-center gap-3 rounded-lg bg-white/50 p-2 dark:bg-slate-900/30"
              key={index}
            >
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-[100px]" />
                  <Skeleton className="h-5 w-[60px] rounded-full" />
                </div>
                <Skeleton className="h-3 w-[120px]" />
                <Skeleton className="h-3 w-[100px]" />
              </div>
              <Skeleton className="h-3 w-[40px]" />
            </div>
          ))}
          {/* Add skeleton for the "View All Bookings" button */}
          <div className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-fuchsia-500/10 p-2">
            <Skeleton className="h-4 w-[120px]" />
            <Skeleton className="h-4 w-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ErrorState() {
  return (
    <Card className="relative overflow-hidden border border-red-200/60 bg-gradient-to-br from-red-50/80 via-white/80 to-white/40 dark:border-red-800/40 dark:from-red-950/25">
      <CardHeader className="relative pb-4">
        <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
          Today&apos;s Latest Bookings
        </CardTitle>
        <CardDescription>Unable to load recent bookings</CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <p className="py-3 text-center text-sm text-red-600 dark:text-red-400">
          Failed to fetch recent booking data. Please try refreshing the page.
        </p>
      </CardContent>
    </Card>
  );
}

export function TodayBookingsCard() {
  const { data, isLoading, error } = useDashboardRecent(10);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error || !data) {
    return <ErrorState />;
  }

  // Filter bookings created today and get the most recent ones
  const todayBookings = data.latestBookings
    .filter(booking => isToday(new Date(booking.createdAtUtc)))
    .slice(0, 2);

  return (
    <Card className="relative overflow-hidden border border-fuchsia-200/60 bg-gradient-to-br from-fuchsia-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(217,70,239,0.45)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl dark:border-fuchsia-800/40 dark:from-fuchsia-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <span className="pointer-events-none absolute top-0 bottom-0 left-0 w-1 rounded-tl-xl rounded-bl-xl bg-fuchsia-500/90 dark:opacity-90" />
      <span className="pointer-events-none absolute top-0 -right-12 h-32 w-32 rounded-full bg-fuchsia-100/50 blur-3xl dark:bg-fuchsia-500/10" />

      <CardHeader className="relative pb-4">
        <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
          Today&apos;s Latest Bookings
        </CardTitle>
        <CardDescription>New bookings created today</CardDescription>
      </CardHeader>

      <CardContent className="relative">
        <div className="space-y-4">
          {todayBookings.length > 0 ? (
            <>
              {todayBookings.slice(0, 2).map(booking => (
                <BookingItem
                  createdAt={booking.createdAtUtc}
                  key={booking.id}
                  ownerName={booking.ownerName}
                  ownerNic={booking.ownerNic}
                  reservationDateTime={booking.reservationDateTimeUtc}
                  stationName={booking.stationName}
                  status={booking.status}
                />
              ))}

              <Link
                href={ROUTES.BOOKINGS}
                className={cn(
                  "mt-3 flex w-full items-center justify-center gap-2 rounded-lg p-2",
                  "bg-fuchsia-500/10 text-fuchsia-700 hover:bg-fuchsia-500/20 dark:text-fuchsia-300",
                  "group transition-colors duration-200"
                )}
              >
                <span className="text-sm font-medium">View All Bookings</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </>
          ) : (
            <p className="text-muted-foreground py-3 text-center text-sm">
              No bookings created today
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
