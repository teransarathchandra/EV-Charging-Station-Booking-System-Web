import { Skeleton } from "@/components/ui/skeleton";

const skeletonRows = Array.from({ length: 4 });

export default function OwnersLoading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>

      <div className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--card)] p-4 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Skeleton className="h-10 w-full max-w-sm" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-28" />
          </div>
        </div>

        <div className="space-y-3">
          {skeletonRows.map((_, index) => (
            <div
              className="grid grid-cols-1 gap-3 rounded-lg border border-[color:var(--border-subtle)] p-4 md:grid-cols-6"
              key={index}
            >
              <Skeleton className="h-5 w-full md:col-span-2" />
              <Skeleton className="h-5 w-full md:col-span-2" />
              <Skeleton className="h-5 w-full md:col-span-1" />
              <Skeleton className="h-5 w-20 md:col-span-1" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
