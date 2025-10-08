"use client";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { useMemo } from "react";
import { Doughnut, Line } from "react-chartjs-2";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@/components/ui";
import {
  useAcDcDistribution,
  useBookingStatusDistribution,
  useCancellationReasons,
  useDailyBookingsTrend,
  useTopBusiestStations,
} from "@/hooks/use-dashboard";
import { cn } from "@/lib/utils";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
);

const CHART_COLORS = {
  primary: "#6366F1",
  secondary: "#22D3EE",
  success: "#34D399",
  warning: "#FBBF24",
  danger: "#F87171",
  purple: "#A855F7",
  pink: "#EC4899",
} as const;

interface ChartLegendProps {
  data: Array<{
    label: string;
    value: number;
    color: string;
  }>;
  className?: string;
}

function ChartLegend({ data, className }: ChartLegendProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className={cn("space-y-2", className)}>
      {data.map((item, index) => {
        const percentage =
          total > 0 ? ((item.value / total) * 100).toFixed(1) : "0.0";
        return (
          <div className="flex items-center justify-between gap-3" key={index}>
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm font-medium">{item.label}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm font-semibold">{item.value}</span>
              <span className="text-muted-foreground text-xs">
                ({percentage}%)
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const PIE_CHART_OPTIONS: ChartOptions<"doughnut"> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "68%",
  plugins: {
    tooltip: {
      backgroundColor: "rgba(15, 23, 42, 0.85)",
      titleFont: { size: 12, weight: 600 },
      bodyFont: { size: 12 },
      padding: 10,
      cornerRadius: 10,
      displayColors: false,
    },
    legend: {
      display: false, // Hide default legend since we'll create custom ones
    },
  },
};

const LINE_CHART_OPTIONS: ChartOptions<"line"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top",
    },
    tooltip: {
      backgroundColor: "rgba(15, 23, 42, 0.85)",
      titleFont: { size: 12, weight: 600 },
      bodyFont: { size: 12 },
      padding: 10,
      cornerRadius: 10,
    },
  },
  scales: {
    x: {
      display: true,
      grid: {
        display: false,
      },
    },
    y: {
      display: true,
      beginAtZero: true,
      grid: {
        color: "rgba(0, 0, 0, 0.1)",
      },
    },
  },
};

export function AcDcDistributionChart() {
  const { data, isLoading, error } = useAcDcDistribution(7);

  const { chartData, legendData } = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        chartData: {
          labels: ["No Data"],
          datasets: [
            {
              data: [1],
              backgroundColor: ["#E5E7EB"],
              borderWidth: 0,
            },
          ],
        } as ChartData<"doughnut">,
        legendData: [],
      };
    }

    const colors = [CHART_COLORS.primary, CHART_COLORS.secondary];

    return {
      chartData: {
        labels: data.map(item => item.label),
        datasets: [
          {
            data: data.map(item => item.value),
            backgroundColor: colors.slice(0, data.length),
            borderColor: "rgba(255,255,255,0.7)",
            borderWidth: 2,
            hoverBorderWidth: 2,
          },
        ],
      } as ChartData<"doughnut">,
      legendData: data.map((item, index) => ({
        label: item.label,
        value: item.value,
        color: colors[index] || CHART_COLORS.primary,
      })),
    };
  }, [data]);

  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            AC vs DC Sessions
          </CardTitle>
          <CardDescription>Last 7 days distribution</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px]">
          <div className="flex h-full items-center justify-center">
            <Skeleton className="h-32 w-32 rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="col-span-1 border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-red-600 dark:text-red-400">
            AC vs DC Sessions
          </CardTitle>
          <CardDescription>Unable to load data</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-500 dark:text-red-400">
            Failed to load chart data
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">
          AC vs DC Sessions
        </CardTitle>
        <CardDescription>Last 30 days distribution</CardDescription>
      </CardHeader>
      <CardContent className="h-[280px]">
        <div className="flex h-full items-center justify-between">
          <div className="h-36 w-36">
            <Doughnut data={chartData} options={PIE_CHART_OPTIONS} />
          </div>
          <div className="ml-4 flex-1">
            <ChartLegend data={legendData} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function BookingStatusChart() {
  const { data, isLoading, error } = useBookingStatusDistribution();

  const { chartData, legendData } = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        chartData: {
          labels: ["No Data"],
          datasets: [
            {
              data: [1],
              backgroundColor: ["#E5E7EB"],
              borderWidth: 0,
            },
          ],
        } as ChartData<"doughnut">,
        legendData: [],
      };
    }

    const colors = [
      CHART_COLORS.warning, // Pending
      CHART_COLORS.primary, // Approved
      CHART_COLORS.success, // Completed
      CHART_COLORS.danger, // Cancelled
    ];

    return {
      chartData: {
        labels: data.map(item => item.label),
        datasets: [
          {
            data: data.map(item => item.value),
            backgroundColor: colors.slice(0, data.length),
            borderColor: "rgba(255,255,255,0.7)",
            borderWidth: 2,
            hoverBorderWidth: 2,
          },
        ],
      } as ChartData<"doughnut">,
      legendData: data.map((item, index) => ({
        label: item.label,
        value: item.value,
        color: colors[index] || CHART_COLORS.primary,
      })),
    };
  }, [data]);

  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            Booking Status
          </CardTitle>
          <CardDescription>Today&apos;s distribution</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px]">
          <div className="flex h-full items-center justify-center">
            <Skeleton className="h-32 w-32 rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="col-span-1 border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-red-600 dark:text-red-400">
            Booking Status
          </CardTitle>
          <CardDescription>Unable to load data</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-500 dark:text-red-400">
            Failed to load chart data
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Booking Status</CardTitle>
        <CardDescription>Today&apos;s distribution</CardDescription>
      </CardHeader>
      <CardContent className="h-[280px]">
        <div className="flex h-full items-center justify-between">
          <div className="h-36 w-36">
            <Doughnut data={chartData} options={PIE_CHART_OPTIONS} />
          </div>
          <div className="ml-4 flex-1">
            <ChartLegend className="text-xs" data={legendData} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DailyBookingsTrendChart() {
  const { data, isLoading, error } = useDailyBookingsTrend(14);

  const chartData = useMemo<ChartData<"line">>(() => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        datasets: [],
      };
    }

    return {
      labels: data.map(item =>
        new Date(item.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
      ),
      datasets: [
        {
          label: "Total Bookings",
          data: data.map(item => item.total),
          borderColor: CHART_COLORS.primary,
          backgroundColor: `${CHART_COLORS.primary}20`,
          fill: false,
          tension: 0.4,
        },
        {
          label: "Completed",
          data: data.map(item => item.completed),
          borderColor: CHART_COLORS.success,
          backgroundColor: `${CHART_COLORS.success}20`,
          fill: false,
          tension: 0.4,
        },
        {
          label: "Cancelled",
          data: data.map(item => item.cancelled),
          borderColor: CHART_COLORS.danger,
          backgroundColor: `${CHART_COLORS.danger}20`,
          fill: false,
          tension: 0.4,
        },
      ],
    };
  }, [data]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            Daily Bookings Trend
          </CardTitle>
          <CardDescription>Last 14 days overview</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px]">
          <div className="flex h-full items-center justify-center">
            <Skeleton className="h-full w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-red-600 dark:text-red-400">
            Daily Bookings Trend
          </CardTitle>
          <CardDescription>Unable to load data</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-500 dark:text-red-400">
            Failed to load chart data
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-semibold">
          Daily Bookings Trend
        </CardTitle>
        <CardDescription>Last 14 days overview</CardDescription>
      </CardHeader>
      <CardContent className="h-[280px]">
        <div className="h-full">
          <Line data={chartData} options={LINE_CHART_OPTIONS} />
        </div>
      </CardContent>
    </Card>
  );
}

export function CancellationReasonsChart() {
  const { data, isLoading, error } = useCancellationReasons(30);

  const { chartData, legendData } = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        chartData: {
          labels: ["No Data"],
          datasets: [
            {
              data: [1],
              backgroundColor: ["#E5E7EB"],
              borderWidth: 0,
            },
          ],
        } as ChartData<"doughnut">,
        legendData: [],
      };
    }

    const colors = [
      CHART_COLORS.danger,
      CHART_COLORS.warning,
      CHART_COLORS.purple,
      CHART_COLORS.pink,
      CHART_COLORS.secondary,
    ];

    return {
      chartData: {
        labels: data.map(item => item.label),
        datasets: [
          {
            data: data.map(item => item.value),
            backgroundColor: colors.slice(0, data.length),
            borderColor: "rgba(255,255,255,0.7)",
            borderWidth: 2,
            hoverBorderWidth: 2,
          },
        ],
      } as ChartData<"doughnut">,
      legendData: data.map((item, index) => ({
        label: item.label,
        value: item.value,
        color: colors[index] || CHART_COLORS.primary,
      })),
    };
  }, [data]);

  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            Cancellation Reasons
          </CardTitle>
          <CardDescription>Last 30 days distribution</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px]">
          <div className="flex h-full items-center justify-center">
            <Skeleton className="h-32 w-32 rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="col-span-1 border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-red-600 dark:text-red-400">
            Cancellation Reasons
          </CardTitle>
          <CardDescription>Unable to load data</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-500 dark:text-red-400">
            Failed to load chart data
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">
          Cancellation Reasons
        </CardTitle>
        <CardDescription>Last 30 days distribution</CardDescription>
      </CardHeader>
      <CardContent className="h-[280px]">
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <div className="h-36 w-36">
            <Doughnut data={chartData} options={PIE_CHART_OPTIONS} />
          </div>
          <ChartLegend className="text-xs" data={legendData} />
        </div>
      </CardContent>
    </Card>
  );
}

export function TopBusiestStationsWidget() {
  const { data, isLoading, error } = useTopBusiestStations(5);

  if (isLoading) {
    return (
      <Card className="relative overflow-hidden border border-white/60 bg-gradient-to-br from-white/85 via-white/70 to-white/50 shadow-[0_32px_60px_-40px_rgba(79,70,229,0.35)] transition-transform hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:from-slate-950/80 dark:via-slate-950/60 dark:to-slate-900/40">
        <span className="pointer-events-none absolute top-10 -right-24 h-52 w-52 rounded-full bg-blue-400/15 blur-3xl dark:bg-blue-500/20" />
        <span className="pointer-events-none absolute -top-10 -left-10 h-48 w-48 rounded-full bg-violet-400/15 blur-3xl dark:bg-violet-500/20" />
        <CardHeader className="relative pb-4">
          <CardTitle className="text-xl font-semibold">
            Top Busiest Stations
          </CardTitle>
          <CardDescription>Today&apos;s utilization leaders</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="space-y-6">
            {Array.from({ length: 5 }).map((_, index) => (
              <div className="flex items-center gap-4" key={index}>
                <Skeleton className="h-11 w-11 rounded-2xl" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-[150px]" />
                  <Skeleton className="h-3 w-[120px]" />
                  <Skeleton className="h-3 w-[100px]" />
                </div>
                <Skeleton className="h-4 w-[40px]" />
              </div>
            ))}
            {/* Loading skeleton for summary section */}
            <div className="mt-6 border-t border-gray-200/60 pt-4 dark:border-gray-700/60">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-4 w-[60px]" />
              </div>
              <div className="mt-2 flex items-center justify-between">
                <Skeleton className="h-4 w-[140px]" />
                <Skeleton className="h-4 w-[50px]" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data || data.length === 0) {
    return (
      <Card className="relative overflow-hidden border border-red-200/60 bg-gradient-to-br from-red-50/80 via-white/80 to-white/40 dark:border-red-800/40 dark:from-red-950/25">
        <CardHeader className="relative pb-4">
          <CardTitle className="text-xl font-semibold text-red-700 dark:text-red-300">
            Top Busiest Stations
          </CardTitle>
          <CardDescription>Unable to load station data</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <p className="text-sm text-red-600 dark:text-red-400">
            Failed to load station data. Please try refreshing the page.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden border border-white/60 bg-gradient-to-br from-white/85 via-white/70 to-white/50 shadow-[0_32px_60px_-40px_rgba(79,70,229,0.35)] transition-transform hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:from-slate-950/80 dark:via-slate-950/60 dark:to-slate-900/40">
      <span className="pointer-events-none absolute top-10 -right-24 h-52 w-52 rounded-full bg-blue-400/15 blur-3xl dark:bg-blue-500/20" />
      <span className="pointer-events-none absolute -top-10 -left-10 h-48 w-48 rounded-full bg-violet-400/15 blur-3xl dark:bg-violet-500/20" />
      <CardHeader className="relative pb-4">
        <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
          Top Busiest Stations
        </CardTitle>
        <CardDescription>Today&apos;s utilization leaders</CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <div className="space-y-6">
          {data.map((station, index) => (
            <div className="flex items-center gap-4" key={station.stationId}>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-inner ${
                  index === 0
                    ? "bg-gradient-to-br from-yellow-400/25 to-yellow-400/10 text-yellow-600 dark:text-yellow-300"
                    : index === 1
                      ? "bg-gradient-to-br from-gray-400/25 to-gray-400/10 text-gray-600 dark:text-gray-300"
                      : index === 2
                        ? "bg-gradient-to-br from-orange-400/25 to-orange-400/10 text-orange-600 dark:text-orange-300"
                        : "bg-gradient-to-br from-blue-400/25 to-blue-400/10 text-blue-600 dark:text-blue-300"
                }`}
              >
                <span className="text-lg font-bold">#{index + 1}</span>
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm leading-none font-medium">
                  {station.stationName}
                </p>
                <p className="text-muted-foreground text-sm">
                  {station.bookedSlotsToday}/{station.totalSlotsToday} slots
                  booked
                </p>
                <p className="text-muted-foreground text-xs">
                  Peak activity today •{" "}
                  {station.bookedSlotsToday > 5
                    ? "High demand"
                    : "Moderate demand"}
                </p>
              </div>
              <div className="text-right">
                <div className="text-muted-foreground mb-1 text-sm font-medium">
                  {station.utilizationPct}%
                </div>
                <div className="h-2 w-16 rounded-full bg-gray-200/60 dark:bg-gray-700/60">
                  <div
                    className={`h-full rounded-full transition-all ${
                      station.utilizationPct >= 80
                        ? "bg-gradient-to-r from-red-500 to-red-400"
                        : station.utilizationPct >= 60
                          ? "bg-gradient-to-r from-orange-500 to-orange-400"
                          : station.utilizationPct >= 40
                            ? "bg-gradient-to-r from-yellow-500 to-yellow-400"
                            : "bg-gradient-to-r from-green-500 to-green-400"
                    }`}
                    style={{
                      width: `${Math.min(station.utilizationPct, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Additional summary info for height consistency */}
          <div className="mt-6 border-t border-gray-200/60 pt-4 dark:border-gray-700/60">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Total active stations:
              </span>
              <span className="font-medium">{data.length} stations</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Average utilization:
              </span>
              <span className="font-medium">
                {(
                  data.reduce(
                    (sum, station) => sum + station.utilizationPct,
                    0
                  ) / data.length
                ).toFixed(1)}
                %
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
