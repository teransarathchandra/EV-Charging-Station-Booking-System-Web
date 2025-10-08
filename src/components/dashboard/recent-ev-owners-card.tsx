"use client";
import { format } from "date-fns";
import { ArrowRight, UserPlus } from "lucide-react";
import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
  Badge,
} from "@/components/ui";
import { ROUTES } from "@/constants";
import { useDashboardRecent } from "@/hooks/use-dashboard";
import { cn } from "@/lib/utils";

interface EVOwnerItemProps {
  name: string;
  nic: string;
  email: string;
  createdAt: string;
}

function EVOwnerItem({ name, nic, email, createdAt }: EVOwnerItemProps) {
  const formatTimeAgo = (dateTime: string): string => {
    const date = new Date(dateTime);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return format(date, "MMM d");
  };

  // Mask NIC for privacy (show first 3 and last 2 characters)
  const maskedNIC =
    nic.length > 5 ? `${nic.slice(0, 3)}***${nic.slice(-2)}` : nic;

  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/50 p-2 transition-colors hover:bg-white/80 dark:bg-slate-900/30 dark:hover:bg-slate-900/50">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/20 to-indigo-400/10 text-indigo-600 dark:text-indigo-300">
        <UserPlus className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm leading-tight font-medium">{name}</p>
          <Badge
            className="flex-shrink-0 px-2 py-0.5 text-xs"
            variant="secondary"
          >
            {maskedNIC}
          </Badge>
        </div>
        <p className="text-muted-foreground truncate text-xs leading-tight">
          {email}
        </p>
        <p className="text-muted-foreground truncate text-xs leading-tight">
          NIC: {maskedNIC} • Registered
        </p>
      </div>
      <div className="text-muted-foreground flex-shrink-0 text-xs font-medium">
        {formatTimeAgo(createdAt)}
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <Card className="relative overflow-hidden border border-indigo-200/60 bg-gradient-to-br from-indigo-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(79,70,229,0.45)] dark:border-indigo-800/40 dark:from-indigo-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-indigo-400/10">
            <UserPlus className="h-6 w-6 text-indigo-600 dark:text-indigo-300" />
          </div>
          <div>
            <Skeleton className="mb-2 h-5 w-[180px]" />
            <Skeleton className="h-4 w-[220px]" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <div className="space-y-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div className="flex items-center gap-3 rounded-lg p-2" key={index}>
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-[100px]" />
                  <Skeleton className="h-5 w-[60px] rounded-full" />
                </div>
                <Skeleton className="h-3 w-[120px]" />
                <Skeleton className="h-3 w-[100px]" />
              </div>
              <Skeleton className="h-3 w-[40px]" />
            </div>
          ))}
          <Skeleton className="mt-3 h-9 w-full rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

function ErrorState() {
  return (
    <Card className="relative overflow-hidden border border-red-200/60 bg-gradient-to-br from-red-50/80 via-white/80 to-white/40 dark:border-red-800/40 dark:from-red-950/25">
      <CardHeader className="relative pb-4">
        <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
          Recently Joined EV Owners
        </CardTitle>
        <CardDescription>Unable to load recent registrations</CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <p className="py-3 text-center text-sm text-red-600 dark:text-red-400">
          Failed to fetch recent EV owner data. Please try refreshing the page.
        </p>
      </CardContent>
    </Card>
  );
}

export function RecentEvOwnersCard() {
  const { data, isLoading, error } = useDashboardRecent(5);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error || !data) {
    return <ErrorState />;
  }

  const recentOwners = data.recentEvOwners.slice(0, 2);

  return (
    <Card className="relative overflow-hidden border border-indigo-200/60 bg-gradient-to-br from-indigo-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(79,70,229,0.45)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl dark:border-indigo-800/40 dark:from-indigo-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <span className="pointer-events-none absolute top-0 bottom-0 left-0 w-1 rounded-tl-xl rounded-bl-xl bg-indigo-500/90 dark:opacity-90" />
      <span className="pointer-events-none absolute top-0 -right-12 h-32 w-32 rounded-full bg-indigo-100/50 blur-3xl dark:bg-indigo-500/10" />

      <CardHeader className="relative pb-4">
        <CardTitle className="text-xl font-semibold text-[color:var(--foreground)]">
          Recently Joined EV Owners
        </CardTitle>
        <CardDescription>New customer registrations</CardDescription>
      </CardHeader>

      <CardContent className="relative">
        <div className="space-y-4">
          {recentOwners.length > 0 ? (
            <>
              {recentOwners.map(owner => (
                <EVOwnerItem
                  createdAt={owner.createdAtUtc}
                  email={owner.email}
                  key={owner.id}
                  name={owner.name}
                  nic={owner.nic}
                />
              ))}

              <Link
                href={ROUTES.EV_OWNERS}
                className={cn(
                  "mt-3 flex w-full items-center justify-center gap-2 rounded-lg p-2",
                  "bg-indigo-500/10 text-indigo-700 hover:bg-indigo-500/20 dark:text-indigo-300",
                  "group transition-colors duration-200"
                )}
              >
                <span className="text-sm font-medium">View All EV Owners</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </>
          ) : (
            <p className="text-muted-foreground py-3 text-center text-sm">
              No recent EV owner registrations
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
