"use client";
import { Zap, ArrowRight, MapPin, TrendingUp } from "lucide-react";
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
import { useTopBusiestStations } from "@/hooks/use-dashboard";
import { cn } from "@/lib/utils";

interface StationItemProps {
  stationName: string;
  bookedSlotsToday: number;
  utilizationPct: number;
  rank: number;
}

function StationItem({
  stationName,
  bookedSlotsToday,
  utilizationPct,
  rank,
}: StationItemProps) {
  const getRankIcon = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1)
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
    if (rank === 2)
      return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300";
    if (rank === 3)
      return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300";
    return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
  };

  return (
    <div className="flex items-center gap-4 rounded-lg bg-white/50 p-3 transition-colors hover:bg-white/80 dark:bg-slate-900/30 dark:hover:bg-slate-900/50">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-400/10 text-emerald-600 dark:text-emerald-300">
        <Zap className="h-5 w-5" />
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <p className="text-sm leading-none font-medium">{stationName}</p>
          <Badge className={cn("px-2 py-0.5 text-xs", getRankColor(rank))}>
            {getRankIcon(rank)}
          </Badge>
        </div>
        <div className="text-muted-foreground flex items-center gap-1 text-xs">
          <TrendingUp className="h-3 w-3" />
          <span>
            {bookedSlotsToday} slots today ({utilizationPct.toFixed(1)}%)
          </span>
        </div>
      </div>
      <div className="text-muted-foreground text-xs font-medium">
        <MapPin className="h-4 w-4" />
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <Card className="relative overflow-hidden border border-emerald-200/60 bg-gradient-to-br from-emerald-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(16,185,129,0.45)] dark:border-emerald-800/40 dark:from-emerald-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-400/10">
            <Zap className="h-6 w-6 text-emerald-600 dark:text-emerald-300" />
          </div>
          <div>
            <Skeleton className="mb-2 h-5 w-[180px]" />
            <Skeleton className="h-4 w-[220px]" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <div className="space-y-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="flex items-center gap-3 rounded-lg p-2" key={index}>
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-[120px]" />
                  <Skeleton className="h-5 w-[60px] rounded-full" />
                </div>
                <Skeleton className="h-3 w-[120px]" />
                <Skeleton className="h-3 w-[100px]" />
              </div>
              <Skeleton className="h-3 w-[40px]" />
            </div>
          ))}
          <Skeleton className="mt-3 h-9 w-full rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

function ErrorState() {
  return (
    <Card className="relative overflow-hidden border border-red-200/60 bg-gradient-to-br from-red-50/80 via-white/80 to-white/40 dark:border-red-800/40 dark:from-red-950/25">
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500/20 to-red-400/10">
            <Zap className="h-6 w-6 text-red-600 dark:text-red-300" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold text-red-700 dark:text-red-300">
              Most Active Stations
            </CardTitle>
            <CardDescription>Unable to load station data</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <p className="text-sm text-red-600 dark:text-red-400">
          Failed to fetch station activity data. Please try refreshing the page.
        </p>
      </CardContent>
    </Card>
  );
}

export function ActiveStationsCard() {
  const { data, isLoading, error } = useTopBusiestStations(5);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error || !data) {
    return <ErrorState />;
  }

  const topStations = data.slice(0, 4);

  return (
    <Card className="relative overflow-hidden border border-emerald-200/60 bg-gradient-to-br from-emerald-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(16,185,129,0.45)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl dark:border-emerald-800/40 dark:from-emerald-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <span className="pointer-events-none absolute top-0 bottom-0 left-0 w-1 rounded-tl-xl rounded-bl-xl bg-emerald-500/90 dark:opacity-90" />
      <span className="pointer-events-none absolute top-0 -right-12 h-32 w-32 rounded-full bg-emerald-100/50 blur-3xl dark:bg-emerald-500/10" />

      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-400/10 ring-1 ring-emerald-500/20 backdrop-blur-sm">
            <Zap className="h-6 w-6 text-emerald-600 dark:text-emerald-300" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold text-[color:var(--foreground)]">
              Most Active Stations
            </CardTitle>
            <CardDescription>Top performing charging stations</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative space-y-3">
        {topStations.length > 0 ? (
          <>
            {topStations.map((station, index) => (
              <StationItem
                bookedSlotsToday={station.bookedSlotsToday}
                key={station.stationId}
                rank={index + 1}
                stationName={station.stationName}
                utilizationPct={station.utilizationPct}
              />
            ))}

            <Link
              href={ROUTES.STATIONS}
              className={cn(
                "mt-4 flex w-full items-center justify-center gap-2 rounded-lg p-3",
                "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300",
                "group transition-colors duration-200"
              )}
            >
              <span className="text-sm font-medium">View All Stations</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </>
        ) : (
          <div className="py-8 text-center">
            <Zap className="text-muted-foreground/50 mx-auto mb-3 h-12 w-12" />
            <p className="text-muted-foreground text-sm">
              No station activity data available
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
