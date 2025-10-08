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
  useDailyBookingsTrend,
} from "@/hooks/use-dashboard";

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
      display: true,
      position: "bottom",
      labels: {
        padding: 20,
        usePointStyle: true,
        font: { size: 12 },
      },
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

  const chartData = useMemo<ChartData<"doughnut">>(() => {
    if (!data || data.length === 0) {
      return {
        labels: ["No Data"],
        datasets: [
          {
            data: [1],
            backgroundColor: ["#E5E7EB"],
            borderWidth: 0,
          },
        ],
      };
    }

    return {
      labels: data.map(item => item.label),
      datasets: [
        {
          data: data.map(item => item.value),
          backgroundColor: [CHART_COLORS.primary, CHART_COLORS.secondary],
          borderColor: "rgba(255,255,255,0.7)",
          borderWidth: 2,
          hoverBorderWidth: 2,
        },
      ],
    };
  }, [data]);

  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="text-base">AC vs DC Sessions</CardTitle>
          <CardDescription>Last 7 days distribution</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-[200px] items-center justify-center">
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
        <CardDescription>Last 7 days distribution</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <Doughnut data={chartData} options={PIE_CHART_OPTIONS} />
        </div>
      </CardContent>
    </Card>
  );
}

export function BookingStatusChart() {
  const { data, isLoading, error } = useBookingStatusDistribution();

  const chartData = useMemo<ChartData<"doughnut">>(() => {
    if (!data || data.length === 0) {
      return {
        labels: ["No Data"],
        datasets: [
          {
            data: [1],
            backgroundColor: ["#E5E7EB"],
            borderWidth: 0,
          },
        ],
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
    };
  }, [data]);

  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="text-base">Booking Status</CardTitle>
          <CardDescription>Today&apos;s distribution</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-[200px] items-center justify-center">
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
      <CardContent>
        <div className="h-[200px]">
          <Doughnut data={chartData} options={PIE_CHART_OPTIONS} />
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
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Daily Bookings Trend</CardTitle>
          <CardDescription>Last 14 days overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-[200px] items-center justify-center">
            <Skeleton className="h-full w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="col-span-2 border-red-200 dark:border-red-800">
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
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="text-base">Daily Bookings Trend</CardTitle>
        <CardDescription>Last 14 days overview</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <Line data={chartData} options={LINE_CHART_OPTIONS} />
        </div>
      </CardContent>
    </Card>
  );
}
