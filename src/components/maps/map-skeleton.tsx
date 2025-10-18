"use client";

import { PageLoading } from "@/components/layout/page-loading";
import { cn } from "@/lib/utils";

interface MapSkeletonProps {
  height?: string | number;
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
  const resolvedHeight =
    typeof height === "number" ? `${height}px` : (height ?? "auto");

  return (
    <PageLoading
      description={description}
      height={fullScreen ? "auto" : resolvedHeight}
      label={label}
      variant={fullScreen ? "fullscreen" : "container"}
      className={cn(
        !fullScreen && "border-muted/60 bg-muted/40 rounded-lg border"
      )}
    />
  );
}
