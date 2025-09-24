import { BarChart3, Users, Zap, Calendar, TrendingUp } from "lucide-react";

import { DataLayerTest } from "@/components/data-layer-test";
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
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">Live Updates</Badge>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className="text-muted-foreground h-4 w-4" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-muted-foreground text-xs">
                  <span className="text-green-600">{stat.change}</span> from
                  last month
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Data Layer Test */}
      <DataLayerTest />

      {/* Dashboard Content Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="text-muted-foreground flex h-[200px] items-center justify-center">
              <div className="flex flex-col items-center space-y-2">
                <BarChart3 className="h-8 w-8" />
                <span>Chart Component Placeholder</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system events and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="flex items-center">
                <div className="ml-4 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    New EV Owner Registration
                  </p>
                  <p className="text-muted-foreground text-sm">
                    John Doe registered 2 minutes ago
                  </p>
                </div>
                <div className="text-muted-foreground ml-auto text-sm">2m</div>
              </div>

              <div className="flex items-center">
                <div className="ml-4 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    Station Maintenance Complete
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Downtown Station #3 is back online
                  </p>
                </div>
                <div className="text-muted-foreground ml-auto text-sm">1h</div>
              </div>

              <div className="flex items-center">
                <div className="ml-4 space-y-1">
                  <p className="text-sm leading-none font-medium">
                    Booking Confirmed
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Sarah Johnson booked slot for tomorrow
                  </p>
                </div>
                <div className="text-muted-foreground ml-auto text-sm">3h</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
