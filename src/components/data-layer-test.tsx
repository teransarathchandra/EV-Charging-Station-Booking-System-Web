"use client";

import { Mail, Users } from "lucide-react";

import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  BodySmall,
  MutedText,
} from "@/components/ui";
import { useEvOwners } from "@/hooks/use-ev-owners";

const statusStyles: Record<string, string> = {
  active:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  inactive:
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200",
  deactivated:
    "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200",
  reactivated:
    "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200",
};

function toTitleCase(value: string) {
  return value
    .split("_")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getInitials(firstName: string, lastName: string) {
  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`;
  return initials.toUpperCase() || "EV";
}

export function DataLayerTest() {
  const { data, isLoading, error } = useEvOwners({ page: 1, limit: 5 });

  if (isLoading) {
    return (
      <Card className="relative overflow-hidden border border-white/50 bg-gradient-to-br from-white/95 via-white/80 to-white/60 shadow-[0_32px_60px_-44px_rgba(79,70,229,0.45)] dark:border-white/10 dark:from-slate-950/85 dark:via-slate-950/65 dark:to-slate-900/45">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[color:var(--foreground)]">
            EV Owners Snapshot
          </CardTitle>
          <CardDescription>Loading recent records…</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-10 rounded-xl bg-[color:var(--background-muted)]/70" />
            <div className="h-10 rounded-xl bg-[color:var(--background-muted)]/60" />
            <div className="h-10 rounded-xl bg-[color:var(--background-muted)]/50" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border border-rose-500/30 bg-rose-500/5 text-rose-600 dark:border-rose-400/30 dark:bg-rose-950/40 dark:text-rose-200">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Unable to load EV owners
          </CardTitle>
          <CardDescription>Please try refreshing the page.</CardDescription>
        </CardHeader>
        <CardContent>
          <BodySmall className="font-medium">Error: {error.message}</BodySmall>
        </CardContent>
      </Card>
    );
  }

  const owners = data?.data ?? [];
  const totalOwners = data?.pagination?.total ?? owners.length;
  const page = data?.pagination?.page ?? 1;
  const totalPages = data?.pagination?.totalPages ?? 1;
  const rawLimit = data?.pagination?.limit ?? owners.length;
  const limit = rawLimit && rawLimit > 0 ? rawLimit : 1;
  const utilization = Math.round((owners.length / limit) * 100);
  const normalizedUtilization = Math.min(100, Math.max(0, utilization));
  const totalFormatted = new Intl.NumberFormat("en-US").format(totalOwners);
  const hasOwners = owners.length > 0;

  return (
    <Card className="relative overflow-hidden border border-white/60 bg-gradient-to-br from-white/90 via-white/75 to-white/55 shadow-[0_32px_60px_-44px_rgba(79,70,229,0.35)] dark:border-white/10 dark:from-slate-950/80 dark:via-slate-950/60 dark:to-slate-900/45">
      <span className="pointer-events-none absolute -top-20 -right-28 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl dark:bg-indigo-500/30" />
      <span className="pointer-events-none absolute -bottom-24 -left-12 h-52 w-52 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-500/25" />
      <CardHeader className="relative pb-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-semibold text-[color:var(--foreground)]">
              EV Owners Snapshot
            </CardTitle>
            <CardDescription>
              Live data pulled from the owners data layer
            </CardDescription>
          </div>
          <Badge className="gap-2 border-white/50 bg-white/70 text-[color:var(--foreground)] shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60">
            <Users className="h-4 w-4 text-indigo-500 dark:text-indigo-300" />
            {totalFormatted} total
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="relative space-y-5">
        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl border border-white/50 bg-white/70 px-4 py-3 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/40">
            <BodySmall className="text-xs tracking-wide text-[color:var(--foreground-muted)] uppercase">
              Showing
            </BodySmall>
            <p className="text-lg font-semibold text-[color:var(--foreground)]">
              {owners.length} owners
            </p>
            <span className="text-xs font-medium text-[color:var(--foreground-muted)]">
              Page {page} of {totalPages}
            </span>
          </div>
          <div className="rounded-xl border border-white/40 bg-white/60 px-4 py-3 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/45">
            <BodySmall className="text-xs tracking-wide text-[color:var(--foreground-muted)] uppercase">
              Total records
            </BodySmall>
            <p className="text-lg font-semibold text-[color:var(--foreground)]">
              {totalFormatted}
            </p>
            <span className="text-xs font-medium text-[color:var(--foreground-muted)]">
              Across {totalPages} total pages
            </span>
          </div>
          <div className="rounded-xl border border-white/30 bg-white/55 px-4 py-3 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/35">
            <BodySmall className="text-xs tracking-wide text-[color:var(--foreground-muted)] uppercase">
              Response
            </BodySmall>
            <p className="text-lg font-semibold text-[color:var(--foreground)]">
              {hasOwners ? `${normalizedUtilization}%` : "–"}
            </p>
            <span className="text-xs font-medium text-[color:var(--foreground-muted)]">
              Utilized per request
            </span>
          </div>
        </div>

        {hasOwners && (
          <div className="space-y-3">
            {owners.map(owner => {
              const status = owner.status?.toLowerCase() ?? "active";
              return (
                <div
                  className="group flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/50 bg-white/70 px-4 py-3 text-sm shadow-sm transition-colors duration-300 hover:border-white/80 hover:bg-white/80 dark:border-white/10 dark:bg-slate-950/45 dark:hover:bg-slate-950/60"
                  key={owner.id}
                >
                  <div className="flex min-w-[240px] flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-indigo-500/15 text-sm font-semibold text-indigo-600 shadow-inner dark:bg-indigo-500/20 dark:text-indigo-200">
                      {getInitials(owner.firstName, owner.lastName)}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium text-[color:var(--foreground)]">
                        {owner.firstName} {owner.lastName}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-[color:var(--foreground-muted)]">
                        <Mail className="h-3.5 w-3.5" />
                        {owner.email}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`border px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                      statusStyles[status] ?? statusStyles.active
                    }`}
                  >
                    {toTitleCase(owner.status)}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}

        {!hasOwners && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/50 bg-white/40 px-6 py-10 text-center backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/30">
            <Users className="mb-3 h-8 w-8 text-indigo-500 dark:text-indigo-300" />
            <BodySmall className="font-medium">No EV owners found</BodySmall>
            <MutedText>
              Try adjusting the filters or check back later.
            </MutedText>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
