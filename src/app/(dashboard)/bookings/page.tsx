import {
  Calendar,
  Search,
  Plus,
  MoreHorizontal,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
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
const mockBookings = [
  {
    id: "1",
    bookingRef: "BK001234",
    evOwner: {
      name: "John Doe",
      nic: "123456789V",
    },
    station: "Downtown Station",
    slot: "Slot A2",
    bookingDate: "2024-01-25",
    timeSlot: "10:00 - 12:00",
    status: "Confirmed",
    createdAt: "2024-01-20",
    amount: "LKR 450",
  },
  {
    id: "2",
    bookingRef: "BK001235",
    evOwner: {
      name: "Sarah Johnson",
      nic: "987654321V",
    },
    station: "Mall Parking Station",
    slot: "Slot B1",
    bookingDate: "2024-01-26",
    timeSlot: "14:00 - 16:00",
    status: "Pending",
    createdAt: "2024-01-21",
    amount: "LKR 350",
  },
  {
    id: "3",
    bookingRef: "BK001236",
    evOwner: {
      name: "Mike Wilson",
      nic: "456789123V",
    },
    station: "Airport Station",
    slot: "Slot C3",
    bookingDate: "2024-01-24",
    timeSlot: "08:00 - 10:00",
    status: "Cancelled",
    createdAt: "2024-01-19",
    amount: "LKR 500",
  },
];

function BookingStatusBadge({ status }: { status: string }) {
  const config = {
    Confirmed: { variant: "default" as const, icon: CheckCircle },
    Pending: { variant: "secondary" as const, icon: Clock },
    Cancelled: { variant: "destructive" as const, icon: XCircle },
    Completed: { variant: "outline" as const, icon: CheckCircle },
    "In Progress": { variant: "default" as const, icon: AlertTriangle },
  };

  const { variant, icon: Icon } = config[status as keyof typeof config];

  return (
    <Badge className="flex items-center gap-1" variant={variant}>
      <Icon className="h-3 w-3" />
      {status}
    </Badge>
  );
}

export default function BookingsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Bookings</h2>
          <p className="text-muted-foreground">
            Manage charging slot reservations and scheduling
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Booking
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Today&apos;s Bookings
            </CardTitle>
            <Calendar className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-muted-foreground text-xs">+8% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
            <CheckCircle className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">132</div>
            <p className="text-muted-foreground text-xs">
              84.6% confirmation rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-muted-foreground text-xs">
              Awaiting confirmation
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Today</CardTitle>
            <AlertTriangle className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">LKR 45,200</div>
            <p className="text-muted-foreground text-xs">+12% from yesterday</p>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Bookings Management</CardTitle>
          <CardDescription>
            View and manage all charging slot bookings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex items-center py-4">
            <div className="relative max-w-sm">
              <Search className="text-muted-foreground absolute top-2.5 left-2 h-4 w-4" />
              <Input
                className="pl-8"
                placeholder="Search by booking ref, owner name..."
              />
            </div>
            <div className="ml-auto space-x-2">
              <Button variant="outline">Filter by Status</Button>
              <Button variant="outline">Filter by Date</Button>
              <Button variant="outline">Export</Button>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking Ref</TableHead>
                  <TableHead>EV Owner</TableHead>
                  <TableHead>Station & Slot</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockBookings.map(booking => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-mono font-medium">
                      {booking.bookingRef}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">
                          {booking.evOwner.name}
                        </div>
                        <div className="text-muted-foreground">
                          {booking.evOwner.nic}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{booking.station}</div>
                        <div className="text-muted-foreground">
                          {booking.slot}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{booking.bookingDate}</div>
                        <div className="text-muted-foreground">
                          {booking.timeSlot}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <BookingStatusBadge status={booking.status} />
                    </TableCell>
                    <TableCell className="font-medium">
                      {booking.amount}
                    </TableCell>
                    <TableCell>{booking.createdAt}</TableCell>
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
                          <DropdownMenuItem>Edit Booking</DropdownMenuItem>
                          <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                          {booking.status === "Pending" && (
                            <>
                              <DropdownMenuItem>
                                Confirm Booking
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">
                                Cancel Booking
                              </DropdownMenuItem>
                            </>
                          )}
                          {booking.status === "Confirmed" && (
                            <DropdownMenuItem className="text-destructive">
                              Cancel Booking
                            </DropdownMenuItem>
                          )}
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
