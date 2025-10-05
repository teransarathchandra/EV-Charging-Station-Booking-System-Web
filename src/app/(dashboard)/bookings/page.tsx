"use client";

import { format } from "date-fns";
import { Eye, CheckCircle, XCircle, Calendar, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PermissionGate } from "@/components/auth/permission-gate";
import { BookingFormDialog } from "@/components/bookings";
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
import { DataTable } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HighlightedText } from "@/components/ui/highlight";
import { BOOKING_STATUS_CONFIG, HIGHLIGHT_TYPES } from "@/constants";
import { useAuth } from "@/contexts/auth-context";
import {
  useBookings,
  useCancelBooking,
  useApproveBooking,
  useRejectBooking,
  useTableState,
} from "@/hooks";
import { useTableColumns } from "@/hooks/use-data-table";
import { useToast } from "@/hooks/use-toast";
import {
  BookingStatus,
  type Booking,
  type TableFilter,
  type TableColumn,
} from "@/types";

// Helper function to normalize status values from the API
function normalizeBookingStatus(
  statusValue: string | BookingStatus
): BookingStatus {
  // Handle string values that might come from the API
  if (typeof statusValue === "string") {
    // Create a mapping for potential API response values
    const statusMapping: Record<string, BookingStatus> = {
      Pending: BookingStatus.PENDING,
      Approved: BookingStatus.APPROVED,
      Rejected: BookingStatus.REJECTED,
      Cancelled: BookingStatus.CANCELLED,
      Completed: BookingStatus.COMPLETED,
      InProgress: BookingStatus.IN_PROGRESS,
      "In Progress": BookingStatus.IN_PROGRESS,
      // Handle lowercase versions
      pending: BookingStatus.PENDING,
      approved: BookingStatus.APPROVED,
      rejected: BookingStatus.REJECTED,
      cancelled: BookingStatus.CANCELLED,
      completed: BookingStatus.COMPLETED,
      inprogress: BookingStatus.IN_PROGRESS,
      "in progress": BookingStatus.IN_PROGRESS,
    };

    return statusMapping[statusValue] || (statusValue as BookingStatus);
  }

  return statusValue;
}

function StatusBadge({ status }: { status: BookingStatus }) {
  // Normalize status value to handle any case mismatches
  const normalizedStatus = normalizeBookingStatus(status);
  const config = BOOKING_STATUS_CONFIG[normalizedStatus];

  // Fallback for unknown or undefined status
  if (!config) {
    console.warn(
      `Unknown booking status: "${status}" (type: ${typeof status})`
    );
    console.warn("Normalized to:", normalizedStatus);
    console.warn("Available statuses:", Object.keys(BOOKING_STATUS_CONFIG));
    return <Badge variant="secondary">{String(status || "Unknown")}</Badge>;
  }

  return <Badge variant={config.variant}>{config.label}</Badge>;
}

interface BookingSearchParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: BookingStatus;
  stationId?: string;
  evOwnerId?: string;
  evOwnerSearch?: string;
  stationSearch?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | boolean | undefined;
}

export default function BookingsPage() {
  const {
    searchParams,
    memoizedSearchParams,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handlePageSizeChange,
  } = useTableState<BookingSearchParams>({
    page: 1,
    pageSize: 10,
    sortBy: "reservationDateTime",
    sortOrder: "desc",
  });

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    action: "approve" | "reject" | "cancel";
    booking?: Booking;
  }>({ open: false, action: "approve" });

  const { toast } = useToast();
  const { user } = useAuth();
  const router = useRouter();

  const { data, isLoading, error, refetch } = useBookings(memoizedSearchParams);
  const cancelMutation = useCancelBooking();
  const approveMutation = useApproveBooking();
  const rejectMutation = useRejectBooking();

  const { createColumn, createStatusColumn } = useTableColumns<Booking>();

  const columns: TableColumn<Booking>[] = [
    createColumn("bookingNumber", "Booking ID", {
      width: "120px",
      highlightable: false,
      render: (_, booking) => {
        const bookingNumber =
          booking.bookingNumber || (booking.id as string).slice(-8);
        const searchTerm = searchParams.search || "";

        if (searchTerm) {
          return (
            <HighlightedText
              className="font-mono text-sm font-medium"
              options={{ type: HIGHLIGHT_TYPES.ACCENT }}
              searchTerm={searchTerm}
              text={bookingNumber}
            />
          );
        }

        return (
          <span className="font-mono text-sm font-medium">{bookingNumber}</span>
        );
      },
    }),
    createColumn("evOwnerFullName", "EV Owner", {
      width: "200px",
      highlightable: false,
      render: (value, booking) => {
        const searchTerm = searchParams.search || "";

        return (
          <div className="space-y-1">
            {searchTerm ? (
              <HighlightedText
                className="font-medium"
                searchTerm={searchTerm}
                text={value as string}
              />
            ) : (
              <span className="font-medium">{value as string}</span>
            )}
            <div className="text-muted-foreground font-mono text-sm">
              {searchTerm ? (
                <HighlightedText
                  options={{ type: HIGHLIGHT_TYPES.SECONDARY }}
                  searchTerm={searchTerm}
                  text={booking.evOwnerNIC}
                />
              ) : (
                booking.evOwnerNIC
              )}
            </div>
          </div>
        );
      },
    }),
    createColumn("chargingStationName", "Station", {
      width: "200px",
      highlightable: false,
      render: (value, booking) => {
        const searchTerm = searchParams.search || "";
        const stationCode =
          booking.stationCode ||
          (booking.chargingStationId as string).slice(-6);

        return (
          <div className="space-y-1">
            {searchTerm ? (
              <HighlightedText
                className="font-medium"
                options={{ type: HIGHLIGHT_TYPES.SECONDARY }}
                searchTerm={searchTerm}
                text={value as string}
              />
            ) : (
              <span className="font-medium">{value as string}</span>
            )}
            <div className="text-muted-foreground font-mono text-xs">
              {stationCode}
            </div>
          </div>
        );
      },
    }),
    createColumn("reservationDateTime", "Schedule", {
      width: "180px",
      render: value => (
        <div className="space-y-1">
          <div className="font-medium">
            {format(new Date(value as string), "MMM dd, yyyy")}
          </div>
          <div className="text-muted-foreground text-sm">
            {format(new Date(value as string), "hh:mm a")}
          </div>
        </div>
      ),
    }),
    createStatusColumn("status", "Status", value => (
      <StatusBadge status={value as BookingStatus} />
    )),
  ];

  const filters: TableFilter[] = [
    {
      key: "status",
      label: "Status",
      type: "select",
      options: Object.values(BookingStatus).map(status => ({
        label: BOOKING_STATUS_CONFIG[status].label,
        value: status,
      })),
    },
    {
      key: "evOwnerSearch",
      label: "EV Owner",
      type: "text",
      placeholder: "Search by name or NIC...",
    },
    {
      key: "stationSearch",
      label: "Station",
      type: "text",
      placeholder: "Search station name...",
    },
  ];

  const handleAction = async () => {
    if (!confirmDialog.booking) return;

    try {
      switch (confirmDialog.action) {
        case "approve":
          await approveMutation.mutateAsync(confirmDialog.booking.id);
          toast({ title: "Booking approved successfully" });
          break;
        case "reject":
          await rejectMutation.mutateAsync(confirmDialog.booking.id);
          toast({ title: "Booking rejected successfully" });
          break;
        case "cancel":
          await cancelMutation.mutateAsync(confirmDialog.booking.id);
          toast({ title: "Booking cancelled successfully" });
          break;
      }
      setConfirmDialog({ open: false, action: "approve" });
    } catch (error) {
      toast({
        title: "Action failed",
        description:
          error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    }
  };

  const canModifyBooking = (booking: Booking): boolean => {
    const reservationDateTime = new Date(booking.reservationDateTime);
    const now = new Date();
    const twelveHoursFromNow = new Date(now.getTime() + 12 * 60 * 60 * 1000);
    return reservationDateTime > twelveHoursFromNow;
  };

  const actions = [
    {
      label: "View Details",
      icon: Eye,
      onClick: (booking: Booking) => {
        router.push(`/bookings/${booking.id}`);
      },
    },
    {
      label: "Approve",
      icon: CheckCircle,
      onClick: (booking: Booking) =>
        setConfirmDialog({
          open: true,
          action: "approve",
          booking,
        }),
      disabled: (booking: Booking) =>
        booking.status !== BookingStatus.PENDING || user?.role !== "Backoffice",
    },
    {
      label: "Reject",
      icon: XCircle,
      onClick: (booking: Booking) =>
        setConfirmDialog({
          open: true,
          action: "reject",
          booking,
        }),
      disabled: (booking: Booking) =>
        booking.status !== BookingStatus.PENDING || user?.role !== "Backoffice",
    },
    {
      label: "Cancel",
      icon: Calendar,
      onClick: (booking: Booking) =>
        setConfirmDialog({
          open: true,
          action: "cancel",
          booking,
        }),
      disabled: (booking: Booking) =>
        !canModifyBooking(booking) ||
        ![BookingStatus.PENDING, BookingStatus.APPROVED].includes(
          booking.status
        ),
      variant: "destructive" as const,
    },
  ];

  if (error) {
    return (
      <div className="flex-1 space-y-8">
        <PageHeader
          description="Manage Charge Here bookings and reservations"
          title="Booking Management"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Bookings" },
          ]}
        />
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <h3 className="text-destructive text-lg font-semibold">
              Error Loading Bookings
            </h3>
            <p className="text-muted-foreground mt-2">
              Failed to load bookings data
            </p>
            <Button className="mt-4" onClick={() => refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-8">
      <PageHeader
        description="Manage Charge Here bookings and reservations"
        title="Booking Management"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Bookings" },
        ]}
      >
        <PermissionGate permission="canCreateBookings">
          <BookingFormDialog />
        </PermissionGate>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>Booking Management</CardTitle>
          <CardDescription>
            View and manage all charging station bookings and reservations.
            {data && ` Total: ${data.pagination.total} bookings`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            actions={actions}
            columns={columns}
            data={data?.data || []}
            emptyMessage="No bookings found. Click 'Create Booking' to add the first one."
            enableHighlighting={true}
            error={error ? String(error) : undefined}
            filterValues={{ status: searchParams.status }}
            filters={filters}
            highlightOptions={{ type: HIGHLIGHT_TYPES.PRIMARY }}
            loading={isLoading}
            searchPlaceholder="Search by ID, owner, station..."
            searchQuery={searchParams.search || ""}
            sorting={[]}
            pagination={{
              page: searchParams.page || 1,
              limit: searchParams.pageSize || 10,
              total: data?.pagination.total || 0,
              totalPages: data?.pagination.totalPages || 0,
            }}
            onFilterChange={handleFilterChange}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSearchChange={handleSearch}
            onSelectionChange={() => {}}
            onSortChange={() => {}}
          />
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onOpenChange={open => setConfirmDialog({ ...confirmDialog, open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmDialog.action === "approve" && "Approve Booking"}
              {confirmDialog.action === "reject" && "Reject Booking"}
              {confirmDialog.action === "cancel" && "Cancel Booking"}
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to {confirmDialog.action} this booking?
              {confirmDialog.booking && (
                <div className="mt-2 text-sm">
                  <strong>Booking ID:</strong>{" "}
                  {confirmDialog.booking.id.slice(-8)}
                  <br />
                  <strong>EV Owner:</strong> {confirmDialog.booking.evOwnerNIC}
                  <br />
                  <strong>Station:</strong>{" "}
                  {confirmDialog.booking.chargingStationName}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setConfirmDialog({ open: false, action: "approve" })
              }
            >
              Cancel
            </Button>
            <Button
              variant={
                confirmDialog.action === "cancel" ? "destructive" : "default"
              }
              onClick={handleAction}
            >
              {confirmDialog.action === "approve" && "Approve"}
              {confirmDialog.action === "reject" && "Reject"}
              {confirmDialog.action === "cancel" && "Cancel Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
