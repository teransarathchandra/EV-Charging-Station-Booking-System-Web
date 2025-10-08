"use client";
import { Users, Zap, Calendar, TrendingUp } from "lucide-react";

import { OverviewPerformanceChart } from "@/components/charts/overview-performance-chart";
import { EvOwnersPreview } from "@/components/ev-owners-preview";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  BodySmall,
  SuccessText,
  Skeleton,
} from "@/components/ui";
import { useAdminStats } from "@/hooks/use-dashboard";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { formatAdminStatsForDisplay } from "@/lib/utils/dashboard-formatter";

const iconMap = [Users, Zap, Calendar, TrendingUp];
const accentClassMap = [
  "bg-indigo-500/90 dark:bg-indigo-400/90",
  "bg-emerald-500/90 dark:bg-emerald-400/90",
  "bg-sky-500/90 dark:bg-sky-400/90",
  "bg-amber-500/90 dark:bg-amber-400/90",
];
const cardClassMap = [
  "bg-gradient-to-br from-indigo-500/15 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(79,70,229,0.55)] dark:from-indigo-600/25 dark:via-slate-950/60 dark:to-slate-900/40",
  "bg-gradient-to-br from-emerald-400/15 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(16,185,129,0.45)] dark:from-emerald-500/25 dark:via-slate-950/60 dark:to-slate-900/40",
  "bg-gradient-to-br from-sky-400/15 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(14,165,233,0.45)] dark:from-sky-500/25 dark:via-slate-950/60 dark:to-slate-900/40",
  "bg-gradient-to-br from-amber-400/15 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(245,158,11,0.45)] dark:from-amber-500/25 dark:via-slate-950/60 dark:to-slate-900/40",
];
const iconClassMap = [
  "bg-gradient-to-br from-indigo-500/35 to-indigo-400/20 text-indigo-600 dark:text-indigo-300",
  "bg-gradient-to-br from-emerald-400/30 to-emerald-300/20 text-emerald-600 dark:text-emerald-300",
  "bg-gradient-to-br from-sky-400/30 to-sky-300/15 text-sky-600 dark:text-sky-300",
  "bg-gradient-to-br from-amber-400/30 to-amber-300/20 text-amber-600 dark:text-amber-300",
];

export default function DashboardPage() {
  const { data: adminStats, isLoading, error } = useAdminStats();
  const { toast } = useToast();

  if (error) {
    toast({
      title: "Error loading dashboard data",
      description:
        "Failed to fetch the latest statistics. Please try refreshing the page.",
      variant: "destructive",
    });
  }

  const stats = adminStats
    ? formatAdminStatsForDisplay(adminStats).map((stat, index) => ({
        ...stat,
        icon: iconMap[index],
        accentClass: accentClassMap[index],
        cardClass: cardClassMap[index],
        iconClass: iconClassMap[index],
      }))
    : null;
  return (
    <div className="flex-1 space-y-8">
      <PageHeader
        description="Monitor your Charge Here operations at a glance"
        title="Dashboard"
      ></PageHeader>
      {}
      <Card className="relative overflow-hidden border border-green-200/60 bg-gradient-to-br from-green-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(34,197,94,0.45)] dark:border-green-800/40 dark:from-green-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
        <span className="pointer-events-none absolute top-0 bottom-0 left-0 w-1 rounded-tl-xl rounded-bl-xl bg-green-500/90 dark:opacity-90" />
        <span className="pointer-events-none absolute top-0 -right-12 h-32 w-32 rounded-full bg-green-100/50 blur-3xl dark:bg-green-500/10" />
        <CardContent className="relative p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                {}
                <span className="absolute inset-0 -m-2 animate-ping rounded-full bg-green-500/20"></span>
                <span className="absolute inset-0 -m-1 animate-pulse rounded-full bg-green-500/15"></span>
                {}
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-green-500">
                  <span className="h-3 w-3 animate-pulse rounded-full bg-white"></span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-green-700 dark:text-green-300">
                  Live Updates
                </h3>
                <p className="text-sm text-green-600/80 dark:text-green-400/80">
                  Real-time data synchronization active
                </p>
              </div>
            </div>
            <Badge className="border-green-200 bg-green-100 text-green-700 hover:border-green-200 hover:bg-green-100 hover:text-green-700 dark:border-green-700 dark:bg-green-900/50 dark:text-green-300 dark:hover:border-green-700 dark:hover:bg-green-900/50 dark:hover:text-green-300">
              Connected
            </Badge>
          </div>
        </CardContent>
      </Card>
      {}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? // Loading skeletons
            Array.from({ length: 4 }, (_, index) => (
              <Card className="animate-pulse" key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <Skeleton className="h-4 w-[120px]" />
                  <Skeleton className="h-9 w-9 rounded-xl" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="mb-2 h-8 w-[100px]" />
                  <Skeleton className="h-4 w-[80px]" />
                </CardContent>
              </Card>
            ))
          : stats
            ? // Live data
              stats.map(stat => {
                const Icon = stat.icon;
                return (
                  <Card
                    key={stat.title}
                    className={cn(
                      "relative overflow-hidden border border-white/60 transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl dark:border-white/10",
                      stat.cardClass
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "pointer-events-none absolute top-0 bottom-0 left-0 w-1 rounded-tl-xl rounded-bl-xl",
                        stat.accentClass,
                        "dark:opacity-90"
                      )}
                    />
                    <span className="pointer-events-none absolute top-0 -right-12 h-32 w-32 rounded-full bg-white/25 blur-3xl dark:bg-white/10" />
                    <span className="pointer-events-none absolute -bottom-16 left-1/2 h-36 w-36 -translate-x-1/2 rounded-full bg-white/20 blur-3xl dark:bg-white/5" />
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                      <CardTitle className="text-muted-foreground text-sm font-medium">
                        {stat.title}
                      </CardTitle>
                      <div
                        className={cn(
                          "rounded-xl p-2.5 ring-1 ring-white/40 backdrop-blur-sm dark:ring-white/10",
                          stat.iconClass
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-semibold text-[color:var(--foreground)]">
                        {stat.value}
                      </div>
                      <BodySmall className="mt-2 flex items-center gap-2 text-[color:var(--foreground-muted)]">
                        <SuccessText className="rounded-full bg-white/60 px-2 py-0.5 leading-none font-medium shadow-sm dark:bg-emerald-500/10">
                          {stat.change}
                        </SuccessText>
                      </BodySmall>
                    </CardContent>
                  </Card>
                );
              })
            : // Error state - show empty cards with error message
              Array.from({ length: 4 }, (_, index) => (
                <Card
                  className="border-red-200 dark:border-red-800"
                  key={index}
                >
                  <CardHeader>
                    <CardTitle className="text-sm text-red-600 dark:text-red-400">
                      Unable to load data
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-lg text-gray-400">--</div>
                    <BodySmall className="text-red-500 dark:text-red-400">
                      Please refresh
                    </BodySmall>
                  </CardContent>
                </Card>
              ))}
      </div>
      {}
      <EvOwnersPreview />
      {}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="relative col-span-4 overflow-hidden border border-white/60 bg-gradient-to-br from-white/85 via-white/70 to-white/50 shadow-[0_32px_60px_-40px_rgba(15,23,42,0.35)] transition-transform hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:from-slate-950/80 dark:via-slate-950/60 dark:to-slate-900/40">
          <span className="pointer-events-none absolute -top-16 -right-24 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/25" />
          <span className="pointer-events-none absolute bottom-0 -left-20 h-52 w-52 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-500/20" />
          <CardHeader className="relative pb-4">
            <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
              Overview
            </CardTitle>
            <CardDescription>System performance and trends</CardDescription>
          </CardHeader>
          <CardContent className="relative pl-2">
            <OverviewPerformanceChart />
          </CardContent>
        </Card>
        <Card className="relative col-span-3 overflow-hidden border border-white/60 bg-gradient-to-br from-white/85 via-white/70 to-white/50 shadow-[0_32px_60px_-40px_rgba(79,70,229,0.35)] transition-transform hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:from-slate-950/80 dark:via-slate-950/60 dark:to-slate-900/40">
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
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400/25 to-emerald-400/10 shadow-inner">
                  <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    New EV Owner Registration
                  </p>
                  <p className="text-muted-foreground text-sm">
                    John Doe registered with premium membership
                  </p>
                </div>
                <div className="text-muted-foreground text-sm font-medium">
                  2m
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-400/25 to-sky-400/15 shadow-inner">
                  <Zap className="h-5 w-5 text-indigo-500 dark:text-indigo-300" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    Station Maintenance Complete
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Downtown Station #3 is back online and operational
                  </p>
                </div>
                <div className="text-muted-foreground text-sm font-medium">
                  1h
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-400/25 to-purple-400/15 shadow-inner">
                  <Calendar className="h-5 w-5 text-purple-500 dark:text-purple-300" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    Booking Confirmed
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Sarah Johnson booked premium slot for tomorrow
                  </p>
                </div>
                <div className="text-muted-foreground text-sm font-medium">
                  3h
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
