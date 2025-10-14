"use client";

import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

interface MapSkeletonProps {
  height?: string;
  label?: string;
  description?: string;
  fullScreen?: boolean;
}

export function MapSkeleton({
  height = "350px",
  label = "Loading Map",
  description = "Preparing the map experience...",
  fullScreen = false,
}: MapSkeletonProps) {
  const style = fullScreen
    ? { minHeight: "100vh", height: "100vh" }
    : { minHeight: height };

  return (
    <div
      aria-live="polite"
      role="status"
      style={style}
      className={cn(
        "flex w-full items-center justify-center overflow-hidden px-6",
        fullScreen
          ? "bg-[color:var(--background)] text-[color:var(--foreground)]"
          : "border-muted/60 bg-muted/40 rounded-lg border"
      )}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[color:var(--border-subtle)] bg-[color:var(--background)]">
          <Loader2 className="h-7 w-7 text-[color:var(--primary)] motion-safe:animate-spin" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[color:var(--foreground)]">
            {label}
          </p>
          <p className="text-muted-foreground max-w-[220px] text-xs">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
