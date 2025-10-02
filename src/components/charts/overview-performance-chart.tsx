"use client";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Activity } from "lucide-react";
import { useMemo } from "react";
import { Doughnut } from "react-chartjs-2";

import { BodySmall, MutedText } from "@/components/ui";
ChartJS.register(ArcElement, Tooltip, Legend);
const SEGMENTS = [
  { label: "Peak usage", value: 38, color: "#6366F1" },
  { label: "Off-peak", value: 27, color: "#22D3EE" },
  { label: "Available", value: 23, color: "#34D399" },
  { label: "Maintenance", value: 12, color: "#FBBF24" },
] as const;
const OPTIONS: ChartOptions<"doughnut"> = {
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
    legend: { display: false },
  },
};
export function OverviewPerformanceChart() {
  const data = useMemo<ChartData<"doughnut">>(() => {
    return {
      labels: SEGMENTS.map(segment => segment.label),
      datasets: [
        {
          data: SEGMENTS.map(segment => segment.value),
          backgroundColor: SEGMENTS.map(segment => segment.color),
          borderColor: "rgba(255,255,255,0.7)",
          borderWidth: 2,
          hoverBorderWidth: 2,
        },
      ],
    };
  }, []);
  const total = useMemo(
    () => SEGMENTS.reduce((sum, segment) => sum + segment.value, 0),
    []
  );
  const maintenance = SEGMENTS.find(segment => segment.label === "Maintenance");
  const uptime = Math.max(0, 100 - (maintenance?.value ?? 0));
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
      <div className="relative mx-auto flex h-56 w-56 items-center justify-center lg:mx-0">
        <Doughnut data={data} options={OPTIONS} />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="mb-1 flex items-center gap-1 text-xs font-medium tracking-wide text-indigo-500 uppercase dark:text-indigo-300">
            <Activity className="h-4 w-4" /> Performance
          </span>
          <span className="text-3xl font-semibold text-[color:var(--foreground)]">
            {uptime}%
          </span>
          <MutedText className="text-[11px]">System uptime</MutedText>
        </div>
      </div>
      <div className="grid w-full gap-3 sm:grid-cols-2">
        {SEGMENTS.map(segment => (
          <div
            className="flex items-center justify-between gap-3 rounded-xl border border-white/50 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/45"
            key={segment.label}
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: segment.color }}
              />
              <div>
                <BodySmall className="font-medium text-[color:var(--foreground)]">
                  {segment.label}
                </BodySmall>
                <span className="text-[11px] font-medium text-[color:var(--foreground-muted)]">
                  {total > 0 ? ((segment.value / total) * 100).toFixed(0) : 0}%
                  share
                </span>
              </div>
            </div>
            <BodySmall className="text-sm font-semibold text-[color:var(--foreground)]">
              {segment.value}
            </BodySmall>
          </div>
        ))}
      </div>
    </div>
  );
}
