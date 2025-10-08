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
          <CardTitle className="text-base">AC vs DC Sessions</CardTitle>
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
          <CardTitle className="text-base text-red-600 dark:text-red-400">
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
        <CardTitle className="text-base">AC vs DC Sessions</CardTitle>
        <CardDescription>Last 30 days distribution</CardDescription>
      </CardHeader>
      <CardContent className="h-[280px]">
        <div className="flex h-full items-center justify-between">
          <div className="h-40 w-40">
            <Doughnut data={chartData} options={PIE_CHART_OPTIONS} />
          </div>
          <div className="ml-6 flex-1">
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
      CHART_COLORS.secondary, // InProgress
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
          <CardTitle className="text-base">Booking Status</CardTitle>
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
          <CardTitle className="text-base text-red-600 dark:text-red-400">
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
        <CardTitle className="text-base">Booking Status</CardTitle>
        <CardDescription>Today&apos;s distribution</CardDescription>
      </CardHeader>
      <CardContent className="h-[280px]">
        <div className="flex h-full items-center justify-between">
          <div className="h-40 w-40">
            <Doughnut data={chartData} options={PIE_CHART_OPTIONS} />
          </div>
          <div className="ml-6 flex-1">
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
          <CardTitle className="text-base">Daily Bookings Trend</CardTitle>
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
          <CardTitle className="text-base text-red-600 dark:text-red-400">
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
        <CardTitle className="text-base">Daily Bookings Trend</CardTitle>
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
          <CardTitle className="text-base">Cancellation Reasons</CardTitle>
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
          <CardTitle className="text-base text-red-600 dark:text-red-400">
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
        <CardTitle className="text-base">Cancellation Reasons</CardTitle>
        <CardDescription>Last 30 days distribution</CardDescription>
      </CardHeader>
      <CardContent className="h-[280px]">
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <div className="h-40 w-40">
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
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Busiest Stations</CardTitle>
          <CardDescription>Today&apos;s utilization leaders</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div className="flex items-center justify-between" key={index}>
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-12" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data || data.length === 0) {
    return (
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-base text-red-600 dark:text-red-400">
            Top Busiest Stations
          </CardTitle>
          <CardDescription>Unable to load data</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-500 dark:text-red-400">
            Failed to load station data
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top Busiest Stations</CardTitle>
        <CardDescription>Today&apos;s utilization leaders</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((station, index) => (
            <div
              className="flex items-center justify-between"
              key={station.stationId}
            >
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold">
                  {index + 1}
                </div>
                <div>
                  <p className="text-sm font-medium">{station.stationName}</p>
                  <p className="text-muted-foreground text-xs">
                    {station.bookedSlotsToday}/{station.totalSlotsToday} slots
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">
                  {station.utilizationPct}%
                </p>
                <div className="mt-1 h-1.5 w-16 rounded-full bg-gray-200">
                  <div
                    className="bg-primary h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(station.utilizationPct, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
