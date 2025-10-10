"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function MapSkeleton({ height = "350px" }: { height?: string }) {
  return (
    <div
      className="bg-muted/20 relative w-full overflow-hidden rounded-lg border"
      style={{ height }}
    >
      {/* Map container skeleton */}
      <Skeleton className="h-full w-full" />

      {/* Map controls skeletons */}
      <div className="absolute top-3 right-3 space-y-2">
        <Skeleton className="h-8 w-8 rounded" />
        <Skeleton className="h-8 w-8 rounded" />
      </div>

      {/* Zoom controls skeleton */}
      <div className="absolute right-3 bottom-6 space-y-1">
        <Skeleton className="h-8 w-8 rounded" />
        <Skeleton className="h-8 w-8 rounded" />
      </div>

      {/* Loading indicator */}
      <div className="bg-background/80 absolute inset-0 flex items-center justify-center">
        <div className="space-y-2 text-center">
          <Skeleton className="mx-auto h-6 w-6 rounded-full" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
    </div>
  );
}
