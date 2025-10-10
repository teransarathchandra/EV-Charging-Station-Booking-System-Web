import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

interface PageLoadingProps {
  label?: string;
  description?: string;
  className?: string;
  variant?: "fullscreen" | "container";
  height?: string;
}

export function PageLoading({
  label = "Loading",
  description = "We're preparing the next view for you.",
  className,
  variant = "fullscreen",
  height = "auto",
}: PageLoadingProps) {
  const isFullscreen = variant === "fullscreen";

  return (
    <div
      aria-live="polite"
      role="status"
      style={!isFullscreen && height !== "auto" ? { height } : undefined}
      className={cn(
        "page-loading flex flex-col items-center justify-center gap-6 px-6",
        isFullscreen
          ? "fixed inset-0 z-[999] bg-[color:var(--background)] text-[color:var(--foreground)]"
          : "relative min-h-[300px] w-full text-[color:var(--foreground)]",
        className
      )}
    >
      <div className="flex flex-col items-center gap-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[color:var(--border-subtle)] bg-[color:var(--background-muted)]">
          <Loader2 className="h-7 w-7 text-[color:var(--primary)] motion-safe:animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-base leading-tight font-semibold">{label}</p>
          <p className="text-muted-foreground mt-2 max-w-xs text-sm leading-relaxed">
            {description}
          </p>
        </div>
        <div className="page-loading__bar mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-[color:var(--border-subtle)]">
          <span className="page-loading__indicator block h-full bg-[color:var(--primary)]" />
        </div>
      </div>
    </div>
  );
}
