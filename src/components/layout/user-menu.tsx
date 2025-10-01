"use client";
import {
  LifeBuoy,
  LogOut,
  Settings,
  ShieldCheck,
  UserCog,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, type ComponentType } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTES, USER_ROLE_LABELS } from "@/constants";
import { useAuthStatus, useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { UserRole } from "@/types";
type MenuAction = {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  onSelect: () => void;
};
const SUPPORT_EMAIL = "support@chargehere.io";
const formatLastLogin = (lastLogin?: string) => {
  if (!lastLogin) return null;
  try {
    const date = new Date(lastLogin);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch (error) {
    console.error("Failed to format last login", error);
    return null;
  }
};
const getInitials = (name?: string) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase();
  }
  return `${parts[0]!.charAt(0)}${parts[parts.length - 1]!.charAt(0)}`.toUpperCase();
};
export function UserMenu({ className }: { className?: string }) {
  const { user, isLoading } = useAuthStatus();
  const logoutMutation = useLogout();
  const router = useRouter();

  // useMemo must be called before early return
  const initials = useMemo(() => getInitials(user?.name), [user?.name]);

  // Show nothing while loading or if no user
  if (isLoading || !user) {
    return null;
  }

  const roleMap: Record<string, UserRole> = {
    [UserRole.BACKOFFICE]: UserRole.BACKOFFICE,
    [UserRole.STATION_OPERATOR]: UserRole.STATION_OPERATOR,
    Backoffice: UserRole.BACKOFFICE,
    StationOperator: UserRole.STATION_OPERATOR,
  };
  const normalizedRole = user?.role ? roleMap[user.role] : undefined;
  const roleLabel = normalizedRole
    ? USER_ROLE_LABELS[normalizedRole]
    : (user?.role ?? null);
  const lastLogin = formatLastLogin(user?.lastLogin);
  const actions: MenuAction[] = [
    {
      icon: UserRound,
      title: "Profile",
      description: "Personal details and preferences",
      onSelect: () => router.push(ROUTES.PROFILE),
    },
    {
      icon: Settings,
      title: "Account settings",
      description: "Security, billing, and workspace",
      onSelect: () => router.push(ROUTES.SETTINGS),
    },
    {
      icon: ShieldCheck,
      title: "Role & permissions",
      description: "View your access level",
      onSelect: () => router.push(`${ROUTES.PROFILE}#permissions`),
    },
  ];
  const supportActions: MenuAction[] = [
    {
      icon: LifeBuoy,
      title: "Support",
      description: "Get help from our team",
      onSelect: () => {
        if (typeof window !== "undefined") {
          window.open(`mailto:${SUPPORT_EMAIL}`);
        }
      },
    },
    {
      icon: UserCog,
      title: "Manage workspace",
      description: "Invite teammates and manage roles",
      onSelect: () => router.push(`${ROUTES.SETTINGS}#team`),
    },
  ];
  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    router.push(ROUTES.LOGIN);
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className={cn(
            "relative h-9 w-9 shrink-0 overflow-hidden rounded-full border-0 bg-transparent p-0",
            "transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
            "hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0",
            className
          )}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/90 to-sky-500/90 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(99,102,241,0.45)]">
            {initials}
          </span>
          <span className="sr-only">Open user menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 overflow-hidden rounded-xl border border-white/30 bg-white/90 p-0 shadow-[0_24px_60px_-28px_rgba(79,70,229,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90"
      >
        <div className="flex items-start gap-3 border-b border-white/40 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-slate-950/80">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-sky-500 text-sm font-semibold text-white shadow-[0_10px_24px_-14px_rgba(79,70,229,0.65)]">
            {initials}
          </div>
          <div className="flex flex-1 flex-col">
            <span className="text-sm font-semibold text-[color:var(--foreground)]">
              {user?.name || "User"}
            </span>
            <span className="text-xs text-[color:var(--foreground-subtle)]">
              {user?.email || "user@chargehere.io"}
            </span>
            {roleLabel ? (
              <Badge className="mt-2 w-fit text-xs" variant="secondary">
                {roleLabel}
              </Badge>
            ) : null}
          </div>
        </div>
        {lastLogin ? (
          <div className="border-b border-white/40 px-4 py-2 text-xs text-[color:var(--foreground-muted)] dark:border-white/10">
            Last active {lastLogin}
          </div>
        ) : null}
        <div className="flex flex-col gap-1 p-1">
          {actions.map(action => (
            <DropdownMenuItem
              className="items-start gap-3 rounded-lg px-3 py-2"
              key={action.title}
              onSelect={event => {
                event.preventDefault();
                action.onSelect();
              }}
            >
              <action.icon className="mt-0.5 h-4 w-4 text-[color:var(--foreground-muted)]" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-[color:var(--foreground)]">
                  {action.title}
                </span>
                {action.description ? (
                  <span className="text-xs text-[color:var(--foreground-subtle)]">
                    {action.description}
                  </span>
                ) : null}
              </div>
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuSeparator className="bg-white/40 dark:bg-white/10" />
        <div className="flex flex-col gap-1 p-1">
          {supportActions.map(action => (
            <DropdownMenuItem
              className="items-start gap-3 rounded-lg px-3 py-2"
              key={action.title}
              onSelect={event => {
                event.preventDefault();
                action.onSelect();
              }}
            >
              <action.icon className="mt-0.5 h-4 w-4 text-[color:var(--foreground-muted)]" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-[color:var(--foreground)]">
                  {action.title}
                </span>
                {action.description ? (
                  <span className="text-xs text-[color:var(--foreground-subtle)]">
                    {action.description}
                  </span>
                ) : null}
              </div>
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuSeparator className="bg-white/40 dark:bg-white/10" />
        <DropdownMenuItem
          className="text-destructive hover:text-destructive focus:text-destructive flex items-center gap-3 rounded-none px-4 py-3 text-sm font-medium"
          onSelect={event => {
            event.preventDefault();
            void handleSignOut();
          }}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
