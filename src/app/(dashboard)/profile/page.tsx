"use client";

import { CalendarDays, Mail, Shield, UserRoundCog } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  BodyText,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const handleUpdate = () => {
    toast({
      title: "Profile saved",
      description: "Your personal preferences were stored successfully.",
      variant: "success",
    });
  };

  const handleResetPassword = () => {
    toast({
      title: "Reset link sent",
      description: "Check your email inbox to finish updating your password.",
    });
  };

  return (
    <div className="flex-1 space-y-8">
      <PageHeader
        description="View and manage the personal information associated with your ChargeHere workspace."
        title="Profile overview"
        breadcrumbs={[
          { href: "/dashboard", label: "Dashboard" },
          { label: "Profile" },
        ]}
      >
        <Button variant="outline" onClick={handleUpdate}>
          Save changes
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border border-white/60 shadow-[0_32px_60px_-40px_rgba(79,70,229,0.45)] lg:col-span-2 dark:border-white/10">
          <CardHeader className="space-y-1">
            <CardTitle>Account details</CardTitle>
            <CardDescription>
              Keep your personal and contact information up to date.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wide text-[color:var(--foreground-subtle)] uppercase">
                Full name
              </p>
              <BodyText className="font-medium text-[color:var(--foreground)]">
                {user?.name ?? "Unknown user"}
              </BodyText>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wide text-[color:var(--foreground-subtle)] uppercase">
                Email address
              </p>
              <div className="flex items-center gap-2 text-[color:var(--foreground)]">
                <Mail className="h-4 w-4 text-[color:var(--foreground-muted)]" />
                <BodyText className="font-medium">
                  {user?.email ?? "user@chargehere.io"}
                </BodyText>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wide text-[color:var(--foreground-subtle)] uppercase">
                Role
              </p>
              <Badge className="w-fit" variant="secondary">
                {user?.role ?? "Member"}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wide text-[color:var(--foreground-subtle)] uppercase">
                Member since
              </p>
              <BodyText className="font-medium text-[color:var(--foreground)]">
                {user?.createdAt
                  ? new Intl.DateTimeFormat(undefined, {
                      dateStyle: "medium",
                    }).format(new Date(user.createdAt))
                  : "Not available"}
              </BodyText>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-white/60 shadow-[0_28px_48px_-30px_rgba(15,23,42,0.4)] dark:border-white/10">
          <CardHeader className="space-y-1">
            <CardTitle>Security status</CardTitle>
            <CardDescription>
              Review recent activity and protect your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
              <Shield className="h-5 w-5 text-emerald-500" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-[color:var(--foreground)]">
                  Multi-factor authentication
                </p>
                <p className="text-xs text-[color:var(--foreground-subtle)]">
                  Enabled for all sensitive actions
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
              <CalendarDays className="h-5 w-5 text-indigo-500" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-[color:var(--foreground)]">
                  Last login
                </p>
                <p className="text-xs text-[color:var(--foreground-subtle)]">
                  {user?.lastLogin
                    ? new Intl.DateTimeFormat(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(user.lastLogin))
                    : "No recent sessions recorded"}
                </p>
              </div>
            </div>
            <Button
              className="w-full"
              variant="outline"
              onClick={handleResetPassword}
            >
              Send password reset link
            </Button>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4" id="permissions">
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-[color:var(--foreground)]">
            Permissions & access
          </h2>
          <p className="text-sm text-[color:var(--foreground-subtle)]">
            The capabilities currently granted to this account.
          </p>
        </div>
        <Card className="border border-white/60 shadow-[0_28px_48px_-32px_rgba(79,70,229,0.45)] dark:border-white/10">
          <CardContent className="grid gap-3 px-4 py-5 sm:grid-cols-2 md:grid-cols-3">
            {user?.permissions?.length ? (
              user.permissions.map(permission => (
                <div
                  className="flex items-center gap-2 rounded-lg border border-white/50 bg-white/70 px-3 py-2 text-sm font-medium text-[color:var(--foreground)] dark:border-white/10 dark:bg-slate-950/40"
                  key={permission}
                >
                  <UserRoundCog className="h-4 w-4 text-indigo-500" />
                  <span className="truncate">{permission}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[color:var(--foreground-subtle)]">
                No explicit permissions assigned to this profile.
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
