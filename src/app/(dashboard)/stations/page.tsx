import {
  Zap,
  Search,
  Plus,
  MoreHorizontal,
  CheckCircle,
  AlertTriangle,
  MapPin,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Mock data - will be replaced with API calls
const mockStations = [
  {
    id: "1",
    name: "Downtown Station",
    location: "Colombo 01",
    type: "DC Fast",
    slots: { total: 4, available: 2 },
    status: "Active",
    operator: "John Smith",
    lastMaintenance: "2024-01-15",
    totalBookings: 156,
  },
  {
    id: "2",
    name: "Mall Parking Station",
    location: "Colombo 03",
    type: "AC Standard",
    slots: { total: 6, available: 4 },
    status: "Active",
    operator: "Sarah Wilson",
    lastMaintenance: "2024-01-10",
    totalBookings: 234,
  },
  {
    id: "3",
    name: "Airport Station",
    location: "Katunayake",
    type: "DC Fast",
    slots: { total: 8, available: 0 },
    status: "Maintenance",
    operator: "Mike Johnson",
    lastMaintenance: "2024-01-20",
    totalBookings: 89,
  },
];

function StationStatusBadge({ status }: { status: string }) {
  const config = {
    Active: { variant: "default" as const, icon: CheckCircle },
    Maintenance: { variant: "destructive" as const, icon: AlertTriangle },
    Inactive: { variant: "secondary" as const, icon: AlertTriangle },
  };

  const { variant, icon: Icon } = config[status as keyof typeof config];

  return (
    <Badge className="flex items-center gap-1" variant={variant}>
      <Icon className="h-3 w-3" />
      {status}
    </Badge>
  );
}

function StationTypeBadge({ type }: { type: string }) {
  const variant = type === "DC Fast" ? "default" : "outline";

  return <Badge variant={variant}>{type}</Badge>;
}

function SlotAvailability({
  available,
  total,
}: {
  available: number;
  total: number;
}) {
  const percentage = (available / total) * 100;
  const color =
    percentage > 50
      ? "text-green-600"
      : percentage > 25
        ? "text-yellow-600"
        : "text-red-600";

  return (
    <div className="text-sm">
      <span className={`font-medium ${color}`}>
        {available}/{total}
      </span>
      <span className="text-muted-foreground ml-1">available</span>
    </div>
  );
}

export default function StationsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Charging Stations
          </h2>
          <p className="text-muted-foreground">
            Manage charging stations, schedules and availability
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Station
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Stations
            </CardTitle>
            <Zap className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89</div>
            <p className="text-muted-foreground text-xs">+3 new this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Stations
            </CardTitle>
            <CheckCircle className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">82</div>
            <p className="text-muted-foreground text-xs">92.1% operational</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Available Slots
            </CardTitle>
            <MapPin className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">234</div>
            <p className="text-muted-foreground text-xs">
              out of 456 total slots
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Under Maintenance
            </CardTitle>
            <AlertTriangle className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7</div>
            <p className="text-muted-foreground text-xs">
              Expected back online soon
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Stations Directory</CardTitle>
          <CardDescription>
            View and manage all charging stations and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex items-center py-4">
            <div className="relative max-w-sm">
              <Search className="text-muted-foreground absolute top-2.5 left-2 h-4 w-4" />
              <Input
                className="pl-8"
                placeholder="Search by name or location..."
              />
            </div>
            <div className="ml-auto space-x-2">
              <Button variant="outline">Filter by Status</Button>
              <Button variant="outline">Filter by Type</Button>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Station Name</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Slots</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Operator</TableHead>
                  <TableHead>Total Bookings</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockStations.map(station => (
                  <TableRow key={station.id}>
                    <TableCell className="font-medium">
                      {station.name}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <MapPin className="text-muted-foreground mr-2 h-4 w-4" />
                        {station.location}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StationTypeBadge type={station.type} />
                    </TableCell>
                    <TableCell>
                      <SlotAvailability
                        available={station.slots.available}
                        total={station.slots.total}
                      />
                    </TableCell>
                    <TableCell>
                      <StationStatusBadge status={station.status} />
                    </TableCell>
                    <TableCell>{station.operator}</TableCell>
                    <TableCell>{station.totalBookings}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button className="h-8 w-8 p-0" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>Edit Station</DropdownMenuItem>
                          <DropdownMenuItem>Manage Schedule</DropdownMenuItem>
                          <DropdownMenuItem>View Bookings</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            {station.status === "Active"
                              ? "Deactivate"
                              : "Reactivate"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
