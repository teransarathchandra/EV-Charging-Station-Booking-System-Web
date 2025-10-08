"use client";
import { MapPin, ArrowRight, Plus } from "lucide-react";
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
  stationId: string;
  utilizationPct: number;
}

function StationItem({
  stationName,
  stationId,
  utilizationPct,
}: StationItemProps) {
  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80)
      return "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/40";
    if (utilization >= 60)
      return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:hover:bg-yellow-900/40";
    if (utilization >= 40)
      return "bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/40";
    return "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/40";
  };

  const getStatusText = (utilization: number) => {
    if (utilization >= 80) return "High Usage";
    if (utilization >= 60) return "Moderate";
    if (utilization >= 40) return "Active";
    return "Available";
  };

  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/50 p-2 transition-colors hover:bg-white/80 dark:bg-slate-900/30 dark:hover:bg-slate-900/50">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500/20 to-cyan-400/10 text-cyan-600 dark:text-cyan-300">
        <Plus className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm leading-tight font-medium">
            {stationName}
          </p>
          <Badge
            className={cn(
              "flex-shrink-0 px-2 py-0.5 text-xs",
              getUtilizationColor(utilizationPct)
            )}
          >
            {getStatusText(utilizationPct)}
          </Badge>
        </div>
        <div className="text-muted-foreground flex items-center gap-1 text-xs leading-tight">
          <MapPin className="h-3 w-3" />
          <span>{utilizationPct.toFixed(1)}% utilization</span>
        </div>
        <p className="text-muted-foreground text-xs leading-tight">
          Station ID: {stationId.slice(-8)} • Active Network
        </p>
      </div>
      <div className="text-muted-foreground flex-shrink-0 text-xs font-medium">
        Active
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <Card className="relative overflow-hidden border border-cyan-200/60 bg-gradient-to-br from-cyan-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(6,182,212,0.45)] dark:border-cyan-800/40 dark:from-cyan-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-cyan-400/10">
            <Plus className="h-6 w-6 text-cyan-600 dark:text-cyan-300" />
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
            <div className="flex items-center gap-3 rounded-lg p-2" key={index}>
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
        <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
          Recently Added Stations
        </CardTitle>
        <CardDescription>Unable to load station data</CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <p className="py-3 text-center text-sm text-red-600 dark:text-red-400">
          Failed to fetch station data. Please try refreshing the page.
        </p>
      </CardContent>
    </Card>
  );
}

export function RecentStationsCard() {
  // Using existing busy stations data as a placeholder
  // TODO: Replace with actual recent stations API when available
  const { data, isLoading, error } = useTopBusiestStations(5);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error || !data) {
    return <ErrorState />;
  }

  // Show the least busy stations as "recently added" (placeholder logic)
  const recentStations = data
    .sort((a, b) => a.utilizationPct - b.utilizationPct)
    .slice(0, 3);

  return (
    <Card className="relative overflow-hidden border border-cyan-200/60 bg-gradient-to-br from-cyan-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(6,182,212,0.45)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl dark:border-cyan-800/40 dark:from-cyan-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <span className="pointer-events-none absolute top-0 bottom-0 left-0 w-1 rounded-tl-xl rounded-bl-xl bg-cyan-500/90 dark:opacity-90" />
      <span className="pointer-events-none absolute top-0 -right-12 h-32 w-32 rounded-full bg-cyan-100/50 blur-3xl dark:bg-cyan-500/10" />

      <CardHeader className="relative pb-4">
        <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
          Recently Added Stations
        </CardTitle>
        <CardDescription>
          Latest charging stations in the network
        </CardDescription>
      </CardHeader>

      <CardContent className="relative">
        <div className="space-y-4">
          {recentStations.length > 0 ? (
            <>
              {recentStations.slice(0, 2).map(station => (
                <StationItem
                  key={station.stationId}
                  stationId={station.stationId}
                  stationName={station.stationName}
                  utilizationPct={station.utilizationPct}
                />
              ))}

              <Link
                href={ROUTES.STATIONS}
                className={cn(
                  "mt-3 flex w-full items-center justify-center gap-2 rounded-lg p-2",
                  "bg-cyan-500/10 text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300",
                  "group transition-colors duration-200"
                )}
              >
                <span className="text-sm font-medium">View All Stations</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </>
          ) : (
            <p className="text-muted-foreground py-3 text-center text-sm">
              No recent stations available
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
