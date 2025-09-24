import { BarChart3, Users, Zap, Calendar, TrendingUp } from "lucide-react";

import { DataLayerTest } from "@/components/data-layer-test";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const stats = [
  {
    title: "Total EV Owners",
    value: "1,234",
    change: "+12%",
    changeType: "positive" as const,
    icon: Users,
  },
  {
    title: "Active Stations",
    value: "89",
    change: "+3",
    changeType: "positive" as const,
    icon: Zap,
  },
  {
    title: "Today's Bookings",
    value: "156",
    change: "+8%",
    changeType: "positive" as const,
    icon: Calendar,
  },
  {
    title: "Revenue This Month",
    value: "$12,345",
    change: "+15%",
    changeType: "positive" as const,
    icon: TrendingUp,
  },
];

export default function DashboardPage() {
  return (
    <div className="flex-1 space-y-8">
      <PageHeader
        description="Monitor your EV charging station operations at a glance"
        title="Dashboard"
      >
        <Badge variant="outline">Live Updates</Badge>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <Card
              className="transition-shadow hover:shadow-md"
              key={stat.title}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="text-muted-foreground text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className="bg-primary/10 rounded-lg p-2">
                  <Icon className="text-primary h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-muted-foreground mt-1 flex items-center gap-1 text-sm">
                  <span className="font-medium text-green-600">
                    {stat.change}
                  </span>
                  from last month
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Data Layer Test */}
      <DataLayerTest />

      {/* Dashboard Content Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 transition-shadow hover:shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Overview</CardTitle>
            <CardDescription>System performance and trends</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="text-muted-foreground flex h-[240px] items-center justify-center">
              <div className="flex flex-col items-center space-y-3">
                <div className="bg-muted rounded-full p-4">
                  <BarChart3 className="h-8 w-8" />
                </div>
                <div className="text-center">
                  <p className="font-medium">Chart Component Placeholder</p>
                  <p className="text-muted-foreground text-sm">
                    Analytics will be displayed here
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 transition-shadow hover:shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Recent Activity</CardTitle>
            <CardDescription>Latest system events and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
                  <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    New EV Owner Registration
                  </p>
                  <p className="text-muted-foreground text-sm">
                    John Doe registered with premium membership
                  </p>
                </div>
                <div className="text-muted-foreground text-sm font-medium">
                  2m
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/20">
                  <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    Station Maintenance Complete
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Downtown Station #3 is back online and operational
                  </p>
                </div>
                <div className="text-muted-foreground text-sm font-medium">
                  1h
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/20">
                  <Calendar className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    Booking Confirmed
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Sarah Johnson booked premium slot for tomorrow
                  </p>
                </div>
                <div className="text-muted-foreground text-sm font-medium">
                  3h
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
