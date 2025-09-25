import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  shimmer?: boolean;
}

export function Skeleton({
  className,
  shimmer = true,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-busy={shimmer ? "true" : undefined}
      aria-live={shimmer ? "polite" : undefined}
      className={cn(
        "relative isolate overflow-hidden rounded-lg border border-[color:var(--skeleton-border)] bg-[color:var(--skeleton-base)]",
        shimmer && "skeleton-shimmer",
        className
      )}
      {...props}
    />
  );
}
