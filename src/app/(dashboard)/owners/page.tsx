import {
  Users,
  Search,
  Plus,
  MoreHorizontal,
  CheckCircle,
  XCircle,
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
const mockEvOwners = [
  {
    id: "1",
    nic: "123456789V",
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "+94771234567",
    status: "Active",
    registeredDate: "2024-01-15",
    lastBooking: "2024-01-20",
  },
  {
    id: "2",
    nic: "987654321V",
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "+94779876543",
    status: "Active",
    registeredDate: "2024-01-10",
    lastBooking: "2024-01-19",
  },
  {
    id: "3",
    nic: "456789123V",
    name: "Mike Wilson",
    email: "mike.w@email.com",
    phone: "+94771111222",
    status: "Inactive",
    registeredDate: "2024-01-05",
    lastBooking: "2024-01-08",
  },
];

function StatusBadge({ status }: { status: string }) {
  const variant = status === "Active" ? "default" : "secondary";
  const icon = status === "Active" ? CheckCircle : XCircle;
  const Icon = icon;

  return (
    <Badge className="flex items-center gap-1" variant={variant}>
      <Icon className="h-3 w-3" />
      {status}
    </Badge>
  );
}

export default function EvOwnersPage() {
  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">EV Owners</h2>
          <p className="text-muted-foreground">
            Manage electric vehicle owners and their accounts
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add EV Owner
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total EV Owners
            </CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-muted-foreground text-xs">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Owners</CardTitle>
            <CheckCircle className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,156</div>
            <p className="text-muted-foreground text-xs">
              93.7% of total owners
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              New This Month
            </CardTitle>
            <Plus className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89</div>
            <p className="text-muted-foreground text-xs">
              +15% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>EV Owners Directory</CardTitle>
          <CardDescription>
            View and manage all registered EV owners
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex items-center py-4">
            <div className="relative max-w-sm">
              <Search className="text-muted-foreground absolute top-2.5 left-2 h-4 w-4" />
              <Input
                className="pl-8"
                placeholder="Search by name, NIC, or email..."
              />
            </div>
            <div className="ml-auto">
              <Button variant="outline">Filter</Button>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>NIC</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Last Booking</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockEvOwners.map(owner => (
                  <TableRow key={owner.id}>
                    <TableCell className="font-medium">{owner.name}</TableCell>
                    <TableCell>{owner.nic}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{owner.email}</div>
                        <div className="text-muted-foreground">
                          {owner.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={owner.status} />
                    </TableCell>
                    <TableCell>{owner.registeredDate}</TableCell>
                    <TableCell>{owner.lastBooking}</TableCell>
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
                          <DropdownMenuItem>Edit Owner</DropdownMenuItem>
                          <DropdownMenuItem>View Bookings</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            {owner.status === "Active"
                              ? "Deactivate"
                              : "Activate"}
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
