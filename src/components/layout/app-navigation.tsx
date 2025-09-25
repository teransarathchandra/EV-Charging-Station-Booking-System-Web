"use client";

import {
  LayoutDashboard,
  Users,
  Zap,
  Calendar,
  Menu,
  X,
  Building2,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { PermissionGate } from "@/components/auth/permission-gate";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ROUTES } from "@/constants";
import { useAuth } from "@/contexts/auth-context";
import type { FeaturePermissions } from "@/lib/permissions";
import { cn } from "@/lib/utils";

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: keyof FeaturePermissions;
  permissions?: (keyof FeaturePermissions)[];
  requireAny?: boolean;
}

const navigation: NavigationItem[] = [
  {
    name: "Dashboard",
    href: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    // Dashboard is accessible by all authenticated users
  },
  {
    name: "EV Owners",
    href: ROUTES.EV_OWNERS,
    icon: Users,
    permission: "canViewEvOwners",
  },
  {
    name: "Charging Stations",
    href: ROUTES.STATIONS,
    icon: Zap,
    permission: "canViewStations",
  },
  {
    name: "Bookings",
    href: ROUTES.BOOKINGS,
    icon: Calendar,
    permissions: ["canViewAllBookings", "canViewOwnStationBookings"],
    requireAny: true, // User needs ANY of these permissions
  },
];

interface SidebarProps {
  className?: string;
}

function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  const renderNavButton = (item: NavigationItem) => {
    const isActive = pathname === item.href;

    const button = (
      <Button
        asChild
        data-active={isActive ? "true" : undefined}
        size="sm"
        variant="ghost"
        className={cn(
          "group relative h-11 w-full justify-start gap-3 rounded-lg px-4 text-sm font-medium",
          "transition-[background-color,color,border-color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
          "text-[color:var(--foreground-muted)] hover:bg-[color:var(--background-muted)] hover:text-[color:var(--foreground)]",
          "focus-visible:ring-offset-2",
          "before:absolute before:top-2 before:bottom-2 before:left-0 before:w-1 before:rounded-full before:bg-[color:var(--primary)] before:opacity-0 before:content-['']",
          "data-[active=true]:bg-[color:var(--primary-subtle)] data-[active=true]:text-[color:var(--primary)] data-[active=true]:shadow-sm data-[active=true]:before:opacity-100"
        )}
      >
        <Link
          aria-current={isActive ? "page" : undefined}
          className="flex w-full items-center gap-3"
          href={item.href}
        >
          <item.icon className="h-5 w-5 transition-colors group-data-[active=true]:text-[color:var(--primary)]" />
          <span className="truncate">{item.name}</span>
        </Link>
      </Button>
    );

    if (item.permission) {
      return (
        <PermissionGate key={item.name} permission={item.permission}>
          {button}
        </PermissionGate>
      );
    }

    if (item.permissions) {
      return (
        <PermissionGate
          key={item.name}
          permissions={item.permissions}
          requireAll={!item.requireAny}
        >
          {button}
        </PermissionGate>
      );
    }

    return <div key={item.name}>{button}</div>;
  };

  return (
    <div
      className={cn(
        "flex h-full min-h-screen flex-col bg-[color:var(--background)]",
        className
      )}
    >
      <div className="flex h-full flex-col">
        <div className="border-b border-[color:var(--border-subtle)] px-6 py-5">
          <Link className="flex items-center gap-3" href={ROUTES.DASHBOARD}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[color:var(--primary-subtle)] text-[color:var(--primary)]">
              <Zap className="h-4 w-4" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-[color:var(--foreground)]">
                EV Station Hub
              </span>
              <span className="text-xs text-[color:var(--foreground-subtle)]">
                Management Console
              </span>
            </div>
          </Link>
        </div>
        {/* Navigation */}
        <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-6">
          <div className="space-y-1.5">{navigation.map(renderNavButton)}</div>
        </nav>
      </div>
    </div>
  );
}

interface HeaderProps {
  onMenuClick?: () => void;
}

function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[color:var(--border-subtle)] bg-[color:var(--background)]/95 backdrop-blur supports-[backdrop-filter]:bg-[color:var(--background)]/80">
      <div className="mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between px-6 lg:px-10">
        <div className="flex items-center gap-4">
          <Button
            aria-label="Toggle navigation"
            className="mr-1 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
            variant="ghost"
            onClick={onMenuClick}
          >
            <Menu className="h-6 w-6" />
          </Button>

          <div className="hidden items-center md:flex">
            <span className="text-sm font-semibold text-[color:var(--foreground)]">
              Dashboard
            </span>
            <span
              aria-hidden
              className="mx-3 h-2 w-2 rounded-full bg-[color:var(--border)]"
            />
            <span className="text-xs font-medium tracking-widest text-[color:var(--foreground-subtle)] uppercase">
              EV Station Hub
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Future: Search component placeholder */}
          <div className="hidden min-w-0 items-center md:flex">
            {/* Search will go here */}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  className="relative h-9 w-9 rounded-full border border-transparent bg-transparent text-[color:var(--foreground)] transition-[background-color,color,border-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] hover:bg-[color:var(--background-muted)]"
                  variant="ghost"
                >
                  <User className="h-5 w-5" />
                  <span className="sr-only">Open user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <div className="flex items-center justify-start gap-3 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--background-muted)] text-[color:var(--foreground)]">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="text-sm font-semibold">
                      {user?.name || "User"}
                    </p>
                    <p className="text-xs text-[color:var(--foreground-subtle)]">
                      {user?.email || "user@example.com"}
                    </p>
                    <Badge className="mt-1 w-fit text-xs" variant="secondary">
                      {user?.role || "User"}
                    </Badge>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive cursor-pointer"
                  onClick={handleSignOut}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
export function AppSidebar() {
  return (
    <aside className="hidden border-r border-[color:var(--border-subtle)] bg-[color:var(--background)] md:block">
      <Sidebar className="w-64" />
    </aside>
  );
}

export function AppHeader() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Header onMenuClick={() => setOpen(true)} />

      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button className="hidden" variant="ghost">
            Open menu
          </Button>
        </SheetTrigger>
        <SheetContent
          className="w-80 border-r border-[color:var(--border-subtle)] bg-[color:var(--background)] px-0 py-0"
          side="left"
        >
          <div className="border-b border-[color:var(--border-subtle)] px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color:var(--primary-subtle)] text-[color:var(--primary)]">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-base font-bold">EV Management</span>
                  <span className="text-muted-foreground text-xs">
                    Admin Portal
                  </span>
                </div>
              </div>
              <Button
                className="h-8 w-8 p-0"
                size="sm"
                variant="ghost"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Sidebar className="w-full border-none" />
        </SheetContent>
      </Sheet>
    </>
  );
}
