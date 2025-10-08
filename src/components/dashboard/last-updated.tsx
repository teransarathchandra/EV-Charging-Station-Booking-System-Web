"use client";
import { format } from "date-fns";
import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui";

interface LastUpdatedProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function LastUpdated({
  onRefresh,
  isRefreshing = false,
}: LastUpdatedProps) {
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setLastUpdated(new Date());
    onRefresh?.();
  };

  return (
    <div className="text-muted-foreground flex items-center gap-2 text-sm">
      <span>Last updated: {format(lastUpdated, "MMM d, h:mm a")}</span>
      {onRefresh && (
        <Button
          className="h-6 w-6 p-0"
          disabled={isRefreshing}
          size="sm"
          variant="ghost"
          onClick={handleRefresh}
        >
          <RefreshCw
            className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`}
          />
        </Button>
      )}
    </div>
  );
}
