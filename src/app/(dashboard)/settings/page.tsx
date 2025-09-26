"use client";

import { Building2, CreditCard, Globe2, LockKeyhole, Save } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "@/components/ui";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";

const notificationOptions = [
  {
    id: "activity",
    label: "Operational alerts",
    description:
      "Notify me about station downtime, maintenance, and incidents.",
  },
  {
    id: "bookings",
    label: "Booking updates",
    description: "Receive daily booking summaries and escalation alerts.",
  },
  {
    id: "billing",
    label: "Billing reminders",
    description: "Send invoices, receipts, and payment reminders to my inbox.",
  },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [timezone, setTimezone] = useState("America/New_York");
  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    activity: true,
    bookings: true,
    billing: false,
  });

  const handleNotificationToggle = (id: string) => {
    setNotifications(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSave = () => {
    toast({
      title: "Settings updated",
      description: "Your workspace preferences were saved successfully.",
      variant: "success",
    });
  };

  return (
    <div className="flex-1 space-y-8">
      <PageHeader
        description="Configure workspace defaults, notifications, and account preferences for your team."
        title="Workspace settings"
        breadcrumbs={[
          { href: "/dashboard", label: "Dashboard" },
          { label: "Settings" },
        ]}
      >
        <Button onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" />
          Save all changes
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border border-white/60 shadow-[0_32px_60px_-40px_rgba(15,23,42,0.35)] lg:col-span-2 dark:border-white/10">
          <CardHeader className="space-y-1">
            <CardTitle>General preferences</CardTitle>
            <CardDescription>
              Update workspace-level defaults and localization options.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="workspace-name">Workspace name</Label>
              <Input
                defaultValue="ChargeHere Operations"
                id="workspace-name"
                placeholder="ChargeHere Operations"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timezone">Default timezone</Label>
              <Input
                id="timezone"
                value={timezone}
                onChange={event => setTimezone(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reply-to">Support reply-to email</Label>
              <Input
                defaultValue="support@chargehere.io"
                id="reply-to"
                placeholder="support@chargehere.io"
              />
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                <Globe2 className="h-5 w-5 text-indigo-500" />
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-[color:var(--foreground)]">
                    Locale defaults
                  </p>
                  <p className="text-xs text-[color:var(--foreground-subtle)]">
                    Applied to new team members during onboarding
                  </p>
                </div>
                <Badge className="ml-auto" variant="outline">
                  {timezone}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-white/60 shadow-[0_28px_48px_-30px_rgba(79,70,229,0.4)] dark:border-white/10">
          <CardHeader className="space-y-1">
            <CardTitle>Workspace owner</CardTitle>
            <CardDescription>
              Primary contact responsible for billing and compliance.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-white/5">
              <Building2 className="h-5 w-5 text-sky-500" />
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-[color:var(--foreground)]">
                  {user?.name ?? "Workspace owner"}
                </p>
                <p className="text-xs text-[color:var(--foreground-subtle)]">
                  {user?.email ?? "owner@chargehere.io"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/60 px-4 py-3 text-sm text-[color:var(--foreground)] dark:border-white/10 dark:bg-white/5">
              <CreditCard className="h-5 w-5 text-emerald-500" />
              Billing responsibilities
              <Badge className="ml-auto" variant="secondary">
                Active
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border border-white/60 shadow-[0_32px_60px_-40px_rgba(79,70,229,0.45)] lg:col-span-2 dark:border-white/10">
          <CardHeader className="space-y-1">
            <CardTitle>Notification preferences</CardTitle>
            <CardDescription>
              Choose the alerts that should reach your inbox.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {notificationOptions.map(option => (
              <button
                className="flex w-full items-start gap-3 rounded-xl border border-white/60 bg-white/60 px-4 py-3 text-left transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/5"
                key={option.id}
                type="button"
                onClick={() => handleNotificationToggle(option.id)}
              >
                <div className="mt-1 flex h-4 w-4 items-center justify-center rounded-[4px] border border-[color:var(--border)] bg-white dark:bg-slate-950">
                  <span
                    className="h-2.5 w-2.5 rounded-[3px] bg-[color:var(--primary)] transition-opacity"
                    style={{ opacity: notifications[option.id] ? 1 : 0 }}
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[color:var(--foreground)]">
                    {option.label}
                  </p>
                  <p className="text-xs text-[color:var(--foreground-subtle)]">
                    {option.description}
                  </p>
                </div>
                <Badge
                  variant={notifications[option.id] ? "success" : "outline"}
                >
                  {notifications[option.id] ? "On" : "Off"}
                </Badge>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="border border-white/60 shadow-[0_28px_48px_-30px_rgba(15,23,42,0.4)] dark:border-white/10">
          <CardHeader className="space-y-1">
            <CardTitle>Security controls</CardTitle>
            <CardDescription>
              Strengthen authentication and session policies.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-white/60 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-white/5">
              <LockKeyhole className="mt-1 h-5 w-5 text-rose-500" />
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium text-[color:var(--foreground)]">
                  Session expiration
                </p>
                <p className="text-xs text-[color:var(--foreground-subtle)]">
                  Users will be asked to re-authenticate after 12 hours of
                  activity.
                </p>
              </div>
              <Badge variant="outline">12h</Badge>
            </div>
            <Button className="w-full" variant="outline" onClick={handleSave}>
              Regenerate API credentials
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
