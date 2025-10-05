"use client";

import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Battery,
  QrCode,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { use } from "react";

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
import { Skeleton } from "@/components/ui/skeleton";
import { BOOKING_STATUS_CONFIG, ROUTES } from "@/constants";
import { useBooking } from "@/hooks/use-bookings";
import { BookingStatus } from "@/types";
import type { Booking } from "@/types";

interface BookingDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

// Helper function to safely format dates that might come as objects or strings
function safeFormatDate(dateValue: unknown, formatString: string): string {
  if (!dateValue) return "N/A";

  try {
    // Handle different date formats from the API
    let date: Date;

    if (typeof dateValue === "string") {
      date = new Date(dateValue);
    } else if (dateValue instanceof Date) {
      date = dateValue;
    } else if (typeof dateValue === "object" && dateValue !== null) {
      // Handle objects with timestamp or creationTime properties
      const obj = dateValue as Record<string, unknown>;
      if (obj.timestamp) {
        date = new Date(obj.timestamp as string);
      } else if (obj.creationTime) {
        date = new Date(obj.creationTime as string);
      } else {
        console.warn("Unknown date object format:", dateValue);
        return String(dateValue);
      }
    } else {
      console.warn("Unknown date format:", dateValue);
      return String(dateValue);
    }

    // Validate the date
    if (isNaN(date.getTime())) {
      console.warn("Invalid date:", dateValue);
      return String(dateValue);
    }

    return format(date, formatString);
  } catch (error) {
    console.error("Error formatting date:", error, dateValue);
    return String(dateValue);
  }
}

// Helper function to safely extract string from potentially complex objects
function safeExtractString(value: unknown): string {
  if (!value) return "";

  // If it's already a string, return it
  if (typeof value === "string") return value;

  // If it's an object, try to extract string representation
  if (typeof value === "object") {
    // Handle MongoDB ObjectId timestamp pattern
    if (
      value &&
      typeof value === "object" &&
      "timestamp" in value &&
      "creationTime" in value
    ) {
      const timestampObj = value as { timestamp: number; creationTime: string };
      // Convert timestamp to a readable ID (use last 8 characters of hex representation)
      return timestampObj.timestamp.toString(16).slice(-8).toUpperCase();
    }

    // Handle MongoDB ObjectId pattern
    if (value && typeof value === "object" && "$oid" in value) {
      return String((value as { $oid: string }).$oid);
    }

    // Handle objects with toString method (but avoid [object Object])
    if (
      value &&
      typeof value === "object" &&
      "toString" in value &&
      typeof value.toString === "function"
    ) {
      const str = value.toString();
      // Avoid "[object Object]" results
      if (str !== "[object Object]") return str;
    }

    // Handle objects with id property
    if (value && typeof value === "object" && "id" in value) {
      return String((value as { id: unknown }).id);
    }

    // Handle objects with _id property
    if (value && typeof value === "object" && "_id" in value) {
      return String((value as { _id: unknown })._id);
    }

    // Handle objects with name property (for station names)
    if (value && typeof value === "object" && "name" in value) {
      return String((value as { name: unknown }).name);
    }

    // Last resort: return a placeholder for complex objects
    console.warn("Unable to extract string from object:", value);
    return "N/A";
  }

  return String(value);
}

// Specific helper for station names that might be in a different format
function safeExtractStationName(value: unknown): string {
  // First try normal extraction
  const result = safeExtractString(value);
  if (result && result !== "N/A") return result;

  // If it's an object, check for common station name patterns
  if (typeof value === "object" && value) {
    const obj = value as Record<string, unknown>;

    // Try common station name fields
    if (obj.stationName) return String(obj.stationName);
    if (obj.name) return String(obj.name);
    if (obj.title) return String(obj.title);
    if (obj.label) return String(obj.label);
  }

  return "Unknown Station";
}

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

function BookingDetailCard({ booking }: { booking: Booking }) {
  try {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Booking Details
          </CardTitle>
          <CardDescription>
            Complete information about this booking reservation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Booking Information */}
            <div className="space-y-4">
              <div>
                <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                  Booking ID
                </h4>
                <p className="font-mono text-sm">
                  {safeExtractString(booking.bookingNumber || booking.id)}
                </p>
              </div>

              <div>
                <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                  Status
                </h4>
                <StatusBadge status={booking.status} />
              </div>

              <div>
                <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                  Booking Date
                </h4>
                <div className="flex items-center gap-2">
                  <Calendar className="text-muted-foreground h-4 w-4" />
                  <span>{safeFormatDate(booking.bookingDate, "PPP")}</span>
                </div>
              </div>

              <div>
                <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                  Reservation Date & Time
                </h4>
                <div className="flex items-center gap-2">
                  <Clock className="text-muted-foreground h-4 w-4" />
                  <span>
                    {safeFormatDate(booking.reservationDateTime, "PPP p")}
                  </span>
                </div>
              </div>

              {booking.qrCode && (
                <div>
                  <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                    QR Code
                  </h4>
                  <div className="flex items-center gap-2">
                    <QrCode className="text-muted-foreground h-4 w-4" />
                    <span className="text-sm text-green-600">Generated</span>
                  </div>
                </div>
              )}
            </div>

            {/* Customer Information */}
            <div className="space-y-4">
              <div>
                <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                  Customer
                </h4>
                <div className="flex items-center gap-2">
                  <User className="text-muted-foreground h-4 w-4" />
                  <span>{safeExtractString(booking.evOwnerNIC)}</span>
                </div>
              </div>

              <div>
                <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                  NIC
                </h4>
                <p className="font-mono text-sm">
                  {safeExtractString(booking.evOwnerNIC)}
                </p>
              </div>

              <div>
                <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                  Charging Station
                </h4>
                <div className="flex items-center gap-2">
                  <Battery className="text-muted-foreground h-4 w-4" />
                  <span>
                    {safeExtractStationName(booking.chargingStationName)}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-muted-foreground mb-2 text-sm font-medium">
                  Station Code
                </h4>
                <p className="font-mono text-sm">
                  {safeExtractString(
                    booking.stationCode || booking.chargingStationId
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="border-t pt-4">
            <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
              <div>
                <span className="text-muted-foreground">Created:</span>
                <p>{safeFormatDate(booking.createdDate, "PPP p")}</p>
              </div>

              {booking.updatedDate && (
                <div>
                  <span className="text-muted-foreground">Updated:</span>
                  <p>{safeFormatDate(booking.updatedDate, "PPP p")}</p>
                </div>
              )}

              {booking.cancelledDate && (
                <div>
                  <span className="text-muted-foreground">Cancelled:</span>
                  <p>{safeFormatDate(booking.cancelledDate, "PPP p")}</p>
                </div>
              )}
            </div>
          </div>

          {/* Modification Status */}
          <div className="border-t pt-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Can be modified:</span>
              <Badge variant={booking.canBeModified ? "default" : "secondary"}>
                {String(booking.canBeModified ? "Yes" : "No")}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  } catch (error) {
    console.error("Error rendering BookingDetailCard:", error);
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <h3 className="text-lg font-medium">Error Rendering Booking</h3>
          <p className="text-muted-foreground mt-2">
            There was an error displaying the booking details.
          </p>
        </CardContent>
      </Card>
    );
  }
}

export default function BookingDetailPage({ params }: BookingDetailPageProps) {
  const router = useRouter();
  const { id } = use(params);
  const { data: booking, isLoading, error } = useBooking(id);

  if (isLoading) {
    return (
      <div className="flex-1 space-y-8">
        <PageHeader
          description="Loading booking details..."
          title="Loading..."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Bookings", href: "/bookings" },
            { label: "Details" },
          ]}
        />

        <div className="grid grid-cols-1 gap-6">
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex-1 space-y-8">
        <PageHeader
          description="The booking you're looking for doesn't exist."
          title="Booking Not Found"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Bookings", href: "/bookings" },
            { label: "Not Found" },
          ]}
        />

        <Card>
          <CardContent className="py-12 text-center">
            <h3 className="text-lg font-medium">Booking Not Found</h3>
            <p className="text-muted-foreground mt-2">
              The booking with ID {id} was not found.
            </p>
            <Button
              className="mt-4"
              onClick={() => router.push(ROUTES.BOOKINGS)}
            >
              Back to Bookings
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-8">
      <PageHeader
        description={`Booking for ${safeExtractString(booking.evOwnerNIC)} - ${safeExtractStationName(booking.chargingStationName)}`}
        title="Booking Details"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Bookings", href: "/bookings" },
          { label: `Booking ${safeExtractString(booking.id).slice(-8)}` },
        ]}
      >
        <Button size="sm" variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6">
        <BookingDetailCard booking={booking} />
      </div>
    </div>
  );
}
