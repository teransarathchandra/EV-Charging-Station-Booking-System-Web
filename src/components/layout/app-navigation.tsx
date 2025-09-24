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
    <div className={cn("min-h-screen pb-12", className)}>
      <div className="space-y-4 py-4">
        {/* Logo */}
        <div className="px-3 py-2">
          <div className="flex items-center space-x-2">
            <div className="bg-primary flex h-8 w-8 items-center justify-center rounded">
              <Building2 className="text-primary-foreground h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">EV Management</span>
              <span className="text-muted-foreground text-xs">
                Admin Portal
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-3 py-2">
          <div className="space-y-1">
            {navigation.map(item => {
              // If item has permission requirements, wrap in PermissionGate
              if (item.permission) {
                return (
                  <PermissionGate key={item.name} permission={item.permission}>
                    <Link href={item.href}>
                      <Button
                        className="w-full justify-start"
                        size="sm"
                        variant={pathname === item.href ? "secondary" : "ghost"}
                      >
                        <item.icon className="mr-2 h-4 w-4" />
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
                        className="w-full justify-start"
                        size="sm"
                        variant={pathname === item.href ? "secondary" : "ghost"}
                      >
                        <item.icon className="mr-2 h-4 w-4" />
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
                    className="w-full justify-start"
                    size="sm"
                    variant={pathname === item.href ? "secondary" : "ghost"}
                  >
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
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
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <div className="flex items-center space-x-2">
            <div className="bg-primary flex h-6 w-6 items-center justify-center rounded">
              <Building2 className="text-primary-foreground h-4 w-4" />
            </div>
            <span className="font-bold">EV Management</span>
          </div>
        </div>

        <Button
          className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
          variant="ghost"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>

        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            {/* Future: Search component */}
          </div>

          <div className="flex items-center space-x-2">
            <ThemeToggle />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  className="relative h-8 w-8 rounded-full"
                  variant="ghost"
                >
                  <User className="h-4 w-4" />
                  <span className="sr-only">Open user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{user?.name || "User"}</p>
                    <p className="text-muted-foreground text-xs">
                      {user?.email || ""}
                    </p>
                    <Badge className="w-fit text-xs" variant="secondary">
                      {user?.role || "User"}
                    </Badge>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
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
    <div className="bg-muted/40 hidden border-r md:block">
      <Sidebar className="w-64" />
    </div>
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
        <SheetContent className="pr-0 pl-1" side="left">
          <div className="px-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="bg-primary flex h-6 w-6 items-center justify-center rounded">
                  <Building2 className="text-primary-foreground h-4 w-4" />
                </div>
                <span className="font-bold">EV Management</span>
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
          <Sidebar className="w-full" />
        </SheetContent>
      </Sheet>
    </>
  );
}
