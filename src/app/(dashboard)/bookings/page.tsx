"use client";

import { CalendarIcon, Clock, MapPin, User, Zap } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/contexts/auth-context";
import {
  useBookings,
  useCancelBooking,
  useApproveBooking,
  useRejectBooking,
} from "@/hooks";
import { BookingStatus, type Booking } from "@/types";

const BOOKING_STATUS_LABELS = {
  [BookingStatus.PENDING]: { label: "Pending", variant: "secondary" as const },
  [BookingStatus.APPROVED]: { label: "Approved", variant: "default" as const },
  [BookingStatus.REJECTED]: {
    label: "Rejected",
    variant: "destructive" as const,
  },
  [BookingStatus.COMPLETED]: {
    label: "Completed",
    variant: "outline" as const,
  },
  [BookingStatus.CANCELLED]: {
    label: "Cancelled",
    variant: "destructive" as const,
  },
  [BookingStatus.NO_SHOW]: {
    label: "No Show",
    variant: "destructive" as const,
  },
};

export default function BookingsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">(
    "all"
  );

  const {
    data: bookingsResponse,
    isLoading,
    error,
  } = useBookings({
    page,
    limit: 10,
    ...(search && { search }),
    ...(statusFilter !== "all" && { status: statusFilter }),
  });

  const cancelBooking = useCancelBooking();
  const approveBooking = useApproveBooking();
  const rejectBooking = useRejectBooking();

  const bookings = bookingsResponse?.data || [];
  const pagination = bookingsResponse?.pagination;

  const handleCancel = async (booking: Booking) => {
    if (!window.confirm("Are you sure you want to cancel this booking?"))
      return;

    try {
      await cancelBooking.mutateAsync(booking.id);
    } catch (error) {
      console.error("Failed to cancel booking:", error);
    }
  };

  const handleApprove = async (booking: Booking) => {
    if (!window.confirm("Are you sure you want to approve this booking?"))
      return;

    try {
      await approveBooking.mutateAsync(booking.id);
    } catch (error) {
      console.error("Failed to approve booking:", error);
    }
  };

  const handleReject = async (booking: Booking) => {
    if (!window.confirm("Are you sure you want to reject this booking?"))
      return;

    try {
      await rejectBooking.mutateAsync(booking.id);
    } catch (error) {
      console.error("Failed to reject booking:", error);
    }
  };

  const canModifyBooking = (booking: Booking): boolean => {
    const reservationDateTime = new Date(
      `${booking.reservationDate}T${booking.reservationTime}`
    );
    const now = new Date();
    const twelveHoursFromNow = new Date(now.getTime() + 12 * 60 * 60 * 1000);

    return reservationDateTime > twelveHoursFromNow;
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) return `${remainingMinutes}m`;
    if (remainingMinutes === 0) return `${hours}h`;
    return `${hours}h ${remainingMinutes}m`;
  };

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            Failed to load bookings. Please try again.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex-1 space-y-8">
      {/* Page Header */}
      <PageHeader
        description="Manage EV charging station bookings and reservations"
        title="Booking Management"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Bookings" },
        ]}
      >
        {/* TODO: Add create booking functionality */}
        {user && (
          <Button disabled>
            <CalendarIcon className="mr-2 h-4 w-4" />
            Add Booking (Coming Soon)
          </Button>
        )}
      </PageHeader>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filters</CardTitle>
          <CardDescription>
            Find and filter bookings by various criteria
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by booking ID, owner name, or station..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={value =>
                setStatusFilter(value as BookingStatus | "all")
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.values(BookingStatus).map(status => (
                  <SelectItem key={status} value={status}>
                    {BOOKING_STATUS_LABELS[status].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bookings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Bookings</CardTitle>
          <CardDescription>
            {pagination &&
              `Showing ${(pagination.page - 1) * pagination.limit + 1}-${Math.min(pagination.page * pagination.limit, pagination.total)} of ${pagination.total} bookings`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="p-6 text-center">Loading bookings...</div>
          ) : bookings.length === 0 ? (
            <div className="text-muted-foreground p-6 text-center">
              No bookings found.{" "}
              {search || statusFilter !== "all"
                ? "Try adjusting your filters."
                : ""}
            </div>
          ) : (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking Details</TableHead>
                    <TableHead>EV Owner</TableHead>
                    <TableHead>Station & Location</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map(booking => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">#{booking.id}</div>
                          <div className="text-muted-foreground text-sm">
                            Slot {booking.slotNumber} •{" "}
                            {formatDuration(booking.duration)}
                          </div>
                          {booking.qrCode && (
                            <div className="text-xs text-blue-600">
                              QR: {booking.qrCode}
                            </div>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            <span className="font-medium">
                              {booking.evOwnerName}
                            </span>
                          </div>
                          <div className="text-muted-foreground text-sm">
                            NIC: {booking.evOwnerNic}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Zap className="h-3 w-3" />
                            <span className="font-medium">
                              {booking.stationName}
                            </span>
                          </div>
                          <div className="text-muted-foreground flex items-center gap-1 text-sm">
                            <MapPin className="h-3 w-3" />
                            {booking.stationLocation}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3" />
                            <span className="font-medium">
                              {booking.reservationDate}
                            </span>
                          </div>
                          <div className="text-muted-foreground flex items-center gap-1 text-sm">
                            <Clock className="h-3 w-3" />
                            {booking.reservationTime}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            BOOKING_STATUS_LABELS[booking.status].variant
                          }
                        >
                          {BOOKING_STATUS_LABELS[booking.status].label}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex gap-2">
                          {/* Backoffice actions */}
                          {/* TODO: Fix role comparison - user?.role === UserRole.BACKOFFICE */}
                          {user && (
                            <>
                              {booking.status === BookingStatus.PENDING && (
                                <>
                                  <Button
                                    disabled={approveBooking.isPending}
                                    size="sm"
                                    variant="default"
                                    onClick={() => handleApprove(booking)}
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    disabled={rejectBooking.isPending}
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleReject(booking)}
                                  >
                                    Reject
                                  </Button>
                                </>
                              )}
                            </>
                          )}

                          {/* Cancel action (both roles, with conditions) */}
                          {(booking.status === BookingStatus.PENDING ||
                            booking.status === BookingStatus.APPROVED) && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={
                                cancelBooking.isPending ||
                                /* TODO: Fix role comparison - (user?.role !== UserRole.BACKOFFICE && */ !canModifyBooking(
                                  booking
                                ) /* ) */
                              }
                              onClick={() => handleCancel(booking)}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>

                        {/* Show modification deadline warning */}
                        {!canModifyBooking(booking) &&
                          (booking.status === BookingStatus.PENDING ||
                            booking.status === BookingStatus.APPROVED) &&
                          /* TODO: Fix role comparison - user?.role !== UserRole.BACKOFFICE && */ true && (
                            <div className="mt-1 text-xs text-amber-600">
                              Modification deadline passed
                            </div>
                          )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <div className="text-muted-foreground text-sm">
                    Page {pagination.page} of {pagination.totalPages}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      disabled={!pagination.hasPrev}
                      size="sm"
                      variant="outline"
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      disabled={!pagination.hasNext}
                      size="sm"
                      variant="outline"
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
