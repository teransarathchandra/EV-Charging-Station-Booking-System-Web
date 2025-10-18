"use client";

import { format } from "date-fns";
import {
  Eye,
  CheckCircle,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PermissionGate } from "@/components/auth/permission-gate";
import {
  BookingFormDialog,
  BookingApproveDialog,
  BookingCancelDialog,
} from "@/components/bookings";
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
import { HighlightedText } from "@/components/ui/highlight";
import { BOOKING_STATUS_CONFIG, HIGHLIGHT_TYPES } from "@/constants";
import {
  useBookings,
  useCancelBooking,
  useApproveBooking,
  useCompleteBooking,
  useTableState,
  useAuthStatus,
} from "@/hooks";
import { useTableColumns } from "@/hooks/use-data-table";
import { useToast } from "@/hooks/use-toast";
import { hasPermission } from "@/lib/permissions";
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
      Cancelled: BookingStatus.CANCELLED,
      Completed: BookingStatus.COMPLETED,
      // Handle lowercase versions
      pending: BookingStatus.PENDING,
      approved: BookingStatus.APPROVED,
      cancelled: BookingStatus.CANCELLED,
      completed: BookingStatus.COMPLETED,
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
    sortBy: "createdDate",
    sortOrder: "desc",
  });

  const [approveDialog, setApproveDialog] = useState<{
    open: boolean;
    booking?: Booking;
  }>({ open: false });

  const [cancelDialog, setCancelDialog] = useState<{
    open: boolean;
    booking?: Booking;
  }>({ open: false });

  const { toast } = useToast();
  const { user } = useAuthStatus();
  const router = useRouter();

  const { data, isLoading, error, refetch } = useBookings(memoizedSearchParams);
  const cancelMutation = useCancelBooking();
  const approveMutation = useApproveBooking();
  const completeMutation = useCompleteBooking();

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

  const handleApproveBooking = async () => {
    if (!approveDialog.booking) return;

    try {
      await approveMutation.mutateAsync(approveDialog.booking.id);
      toast({
        title: "Success",
        description: "Booking approved successfully",
        variant: "success",
      });
      setApproveDialog({ open: false });
    } catch (error: unknown) {
      console.error("Failed to approve booking:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to approve booking",
        variant: "destructive",
      });
    }
  };

  const handleCancelBooking = async (cancellationReason: string) => {
    if (!cancelDialog.booking) return;

    try {
      await cancelMutation.mutateAsync({
        id: cancelDialog.booking.id,
        cancellationReason,
      });
      toast({
        title: "Success",
        description: "Booking cancelled successfully",
        variant: "success",
      });
      setCancelDialog({ open: false });
    } catch (error: unknown) {
      console.error("Failed to cancel booking:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to cancel booking",
        variant: "destructive",
      });
    }
  };

  const handleCompleteBooking = async (booking: Booking) => {
    const normalizedStatus = normalizeBookingStatus(booking.status);
    if (normalizedStatus !== BookingStatus.APPROVED) {
      return;
    }

    const bookingNumber =
      booking.bookingNumber || (booking.id as string).slice(-8);

    const confirmed = window.confirm(
      `Mark booking ${bookingNumber} as completed?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await completeMutation.mutateAsync(booking.id);
      toast({
        title: "Success",
        description: "Booking marked as completed",
        variant: "success",
      });
    } catch (error: unknown) {
      console.error("Failed to complete booking:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to mark booking as completed",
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
    ...(hasPermission(user || null, "canApproveBookings")
      ? [
          {
            label: "Approve",
            icon: CheckCircle,
            onClick: (booking: Booking) =>
              setApproveDialog({
                open: true,
                booking,
              }),
            disabled: (booking: Booking) => {
              const normalizedStatus = normalizeBookingStatus(booking.status);
              return normalizedStatus !== BookingStatus.PENDING;
            },
          },
        ]
      : []),
    ...(hasPermission(user || null, "canCompleteBookings")
      ? [
          {
            label: "Complete",
            icon: CheckCircle2,
            onClick: (booking: Booking) => handleCompleteBooking(booking),
            disabled: (booking: Booking) => {
              const normalizedStatus = normalizeBookingStatus(booking.status);
              return (
                completeMutation.isPending ||
                normalizedStatus !== BookingStatus.APPROVED
              );
            },
          },
        ]
      : []),
    ...(hasPermission(user || null, "canCancelBookings")
      ? [
          {
            label: "Cancel",
            icon: XCircle,
            onClick: (booking: Booking) =>
              setCancelDialog({
                open: true,
                booking,
              }),
            disabled: (booking: Booking) => {
              const normalizedStatus = normalizeBookingStatus(booking.status);
              return (
                !canModifyBooking(booking) ||
                ![BookingStatus.PENDING, BookingStatus.APPROVED].includes(
                  normalizedStatus
                )
              );
            },
            variant: "destructive" as const,
          },
        ]
      : []),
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

      {/* Action Dialogs */}
      <BookingApproveDialog
        isOpen={approveDialog.open}
        isPending={approveMutation.isPending}
        bookingNumber={
          approveDialog.booking?.bookingNumber ||
          approveDialog.booking?.id.slice(-8) ||
          ""
        }
        onClose={() => setApproveDialog({ open: false })}
        onConfirm={handleApproveBooking}
      />

      <BookingCancelDialog
        isOpen={cancelDialog.open}
        isPending={cancelMutation.isPending}
        bookingNumber={
          cancelDialog.booking?.bookingNumber ||
          cancelDialog.booking?.id.slice(-8) ||
          ""
        }
        onClose={() => setCancelDialog({ open: false })}
        onConfirm={handleCancelBooking}
      />
    </div>
  );
}
