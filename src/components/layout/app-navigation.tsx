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

  return (
    <div
      className={cn(
        "bg-background flex h-full min-h-screen flex-col",
        className
      )}
    >
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="border-b px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="bg-primary flex h-9 w-9 items-center justify-center rounded-lg shadow-sm">
              <Building2 className="text-primary-foreground h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight">
                EV Management
              </span>
              <span className="text-muted-foreground text-xs font-medium">
                Admin Portal
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <div className="space-y-2">
            {navigation.map(item => {
              // If item has permission requirements, wrap in PermissionGate
              if (item.permission) {
                return (
                  <PermissionGate key={item.name} permission={item.permission}>
                    <Link href={item.href}>
                      <Button
                        className="h-11 w-full justify-start px-3 font-medium"
                        size="sm"
                        variant={pathname === item.href ? "secondary" : "ghost"}
                      >
                        <item.icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </Button>
                    </Link>
                  </PermissionGate>
                );
              }

              // If item has multiple permissions with requireAny
              if (item.permissions) {
                return (
                  <PermissionGate
                    key={item.name}
                    permissions={item.permissions}
                    requireAll={!item.requireAny}
                  >
                    <Link href={item.href}>
                      <Button
                        className="h-11 w-full justify-start px-3 font-medium"
                        size="sm"
                        variant={pathname === item.href ? "secondary" : "ghost"}
                      >
                        <item.icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </Button>
                    </Link>
                  </PermissionGate>
                );
              }

              // Default: no permission check (Dashboard)
              return (
                <Link href={item.href} key={item.name}>
                  <Button
                    className="h-11 w-full justify-start px-3 font-medium"
                    size="sm"
                    variant={pathname === item.href ? "secondary" : "ghost"}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </div>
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
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 w-full border-b backdrop-blur">
      <div className="flex h-16 items-center justify-between px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Button
            className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
            variant="ghost"
            onClick={onMenuClick}
          >
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle Menu</span>
          </Button>

          <div className="mr-4 hidden md:flex">
            <div className="flex items-center space-x-3">
              <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
                <Building2 className="text-primary-foreground h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold">EV Management</span>
                <span className="text-muted-foreground hidden text-xs font-medium lg:block">
                  Admin Portal
                </span>
              </div>
            </div>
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
                  className="ring-offset-background focus-visible:ring-ring relative h-9 w-9 rounded-full focus-visible:ring-2 focus-visible:ring-offset-2"
                  variant="ghost"
                >
                  <User className="h-5 w-5" />
                  <span className="sr-only">Open user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <div className="flex items-center justify-start gap-3 p-4">
                  <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="text-sm font-semibold">
                      {user?.name || "User"}
                    </p>
                    <p className="text-muted-foreground text-xs">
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
    <aside className="bg-muted/30 hidden border-r md:block">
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
        <SheetContent className="w-80 pr-0 pl-0" side="left">
          <div className="border-b px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
                  <Building2 className="text-primary-foreground h-4 w-4" />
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
