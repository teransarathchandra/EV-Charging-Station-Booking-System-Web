"use client";

import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Battery,
  QrCode,
  RefreshCw,
  XCircle,
  Zap,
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
      Cancelled: BookingStatus.CANCELLED,
      // Handle lowercase versions
      pending: BookingStatus.PENDING,
      approved: BookingStatus.APPROVED,
      cancelled: BookingStatus.CANCELLED,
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
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/20 border-b pb-6">
          <CardTitle className="flex items-center gap-3 text-xl">
            <Calendar className="text-primary h-6 w-6" />
            Booking Details
          </CardTitle>
          <CardDescription className="text-base">
            Complete information about this booking reservation
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <div className="space-y-8">
            {/* Primary Information - Highlighted Section */}
            <div className="border-primary bg-primary/5 rounded-lg border-l-4 p-8">
              <div className="grid grid-cols-3 gap-8">
                <div className="text-center">
                  <p className="text-muted-foreground mb-3 text-sm font-bold tracking-wide uppercase">
                    Booking ID
                  </p>
                  <p className="text-primary font-mono text-xl font-bold">
                    {safeExtractString(booking.bookingNumber || booking.id)}
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-muted-foreground mb-3 text-sm font-bold tracking-wide uppercase">
                    Status
                  </p>
                  <div className="flex justify-center">
                    <div className="scale-125 transform">
                      <StatusBadge status={booking.status} />
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-muted-foreground mb-3 text-sm font-bold tracking-wide uppercase">
                    Can Modify
                  </p>
                  <div className="flex justify-center">
                    <Badge
                      className="px-3 py-1 text-base font-bold"
                      variant={booking.canBeModified ? "default" : "secondary"}
                    >
                      {booking.canBeModified ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Information Grid */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Booking Information */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <h3 className="text-foreground mb-4 flex items-center gap-2 text-lg font-bold">
                    <Calendar className="text-primary h-5 w-5" />
                    Booking Information
                  </h3>
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                      Booking Date
                    </p>
                    <div className="flex items-center gap-3 text-base">
                      <Calendar className="h-4 w-4 text-indigo-600" />
                      <span className="font-medium">
                        {safeFormatDate(booking.bookingDate, "PPP")}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                      Reservation Date & Time
                    </p>
                    <div className="flex items-center gap-3 text-base">
                      <Clock className="h-4 w-4 text-orange-600" />
                      <span className="font-medium">
                        {safeFormatDate(
                          booking.reservationDateTime,
                          "PPP 'at' p"
                        )}
                      </span>
                    </div>
                  </div>

                  {booking.qrCode && (
                    <div>
                      <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                        QR Code
                      </p>
                      <div className="flex items-center gap-3">
                        <QrCode className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-600">
                          Available
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Customer & Station Information */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <h3 className="text-foreground mb-4 flex items-center gap-2 text-lg font-bold">
                    <User className="text-primary h-5 w-5" />
                    Customer & Station
                  </h3>
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                      Customer NIC
                    </p>
                    <div className="flex items-center gap-3 text-base">
                      <User className="h-4 w-4 text-blue-600" />
                      <span className="font-mono font-medium">
                        {safeExtractString(booking.evOwnerNIC)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                      Charging Station
                    </p>
                    <div className="flex items-center gap-3 text-base">
                      <Battery className="h-4 w-4 text-green-600" />
                      <span className="font-medium">
                        {safeExtractStationName(booking.chargingStationName)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                      Station Code
                    </p>
                    <div className="flex items-center gap-3 text-base">
                      <Zap className="h-4 w-4 text-purple-600" />
                      <span className="font-mono font-medium">
                        {safeExtractString(
                          booking.stationCode || booking.chargingStationId
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline Information */}
            <div className="from-muted/40 to-muted/20 rounded-xl border bg-gradient-to-br p-8">
              <div className="mb-8 text-center">
                <h3 className="text-foreground mb-2 flex items-center justify-center gap-3 text-xl font-bold">
                  <Clock className="text-primary h-6 w-6" />
                  Booking Timeline
                </h3>
                <p className="text-muted-foreground text-sm">
                  Track the progress of your booking
                </p>
              </div>

              <div className="relative mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
                <div className="relative">
                  <div className="bg-background rounded-xl border-2 border-green-200 p-6 text-center shadow-sm transition-shadow hover:shadow-md">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                      <Calendar className="h-6 w-6 text-green-600" />
                    </div>
                    <p className="mb-3 text-sm font-bold tracking-wide text-green-700 uppercase">
                      Created
                    </p>
                    <p className="text-foreground mb-1 text-lg font-bold">
                      {safeFormatDate(booking.createdDate, "MMM dd, yyyy")}
                    </p>
                    <p className="text-muted-foreground text-sm font-medium">
                      {safeFormatDate(booking.createdDate, "h:mm a")}
                    </p>
                  </div>
                  {/* Connector line from Created to next step */}
                  {(booking.updatedDate || booking.cancelledDate) && (
                    <div className="absolute top-1/2 right-0 z-10 hidden h-0.5 w-6 translate-x-full -translate-y-1/2 transform bg-gradient-to-r from-green-400 to-blue-400 md:block"></div>
                  )}
                </div>

                {booking.updatedDate && (
                  <div className="relative">
                    <div className="bg-background rounded-xl border-2 border-blue-200 p-6 text-center shadow-sm transition-shadow hover:shadow-md">
                      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                        <RefreshCw className="h-6 w-6 text-blue-600" />
                      </div>
                      <p className="mb-3 text-sm font-bold tracking-wide text-blue-700 uppercase">
                        Updated
                      </p>
                      <p className="text-foreground mb-1 text-lg font-bold">
                        {safeFormatDate(booking.updatedDate, "MMM dd, yyyy")}
                      </p>
                      <p className="text-muted-foreground text-sm font-medium">
                        {safeFormatDate(booking.updatedDate, "h:mm a")}
                      </p>
                    </div>
                    {/* Connector line from Updated to Cancelled */}
                    {booking.cancelledDate && (
                      <div className="absolute top-1/2 right-0 z-10 hidden h-0.5 w-6 translate-x-full -translate-y-1/2 transform bg-gradient-to-r from-blue-400 to-red-400 md:block"></div>
                    )}
                  </div>
                )}

                {booking.cancelledDate && !booking.updatedDate && (
                  <div className="relative">
                    {/* Empty middle column when going directly from Created to Cancelled */}
                  </div>
                )}

                {booking.cancelledDate && (
                  <div className="relative">
                    <div className="bg-background rounded-xl border-2 border-red-200 p-6 text-center shadow-sm transition-shadow hover:shadow-md">
                      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                        <XCircle className="h-6 w-6 text-red-600" />
                      </div>
                      <p className="mb-3 text-sm font-bold tracking-wide text-red-700 uppercase">
                        Cancelled
                      </p>
                      <p className="text-foreground mb-1 text-lg font-bold">
                        {safeFormatDate(booking.cancelledDate, "MMM dd, yyyy")}
                      </p>
                      <p className="text-muted-foreground text-sm font-medium">
                        {safeFormatDate(booking.cancelledDate, "h:mm a")}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Cancellation Details Section - Only show for cancelled bookings */}
            {booking.status === BookingStatus.CANCELLED &&
              booking.cancellationReason && (
                <div className="space-y-6">
                  <div className="border-b pb-4">
                    <h3 className="text-foreground mb-4 flex items-center gap-2 text-lg font-bold">
                      <XCircle className="h-5 w-5 text-red-600" />
                      Cancellation Information
                    </h3>
                  </div>

                  <div className="rounded-lg border border-red-200 bg-red-50 p-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                          Cancellation Reason
                        </p>
                        <div className="flex items-start gap-3 text-base">
                          <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600" />
                          <span className="font-medium text-red-800">
                            {booking.cancellationReason}
                          </span>
                        </div>
                      </div>

                      {booking.cancelledByName && booking.cancelledByRole && (
                        <div>
                          <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                            Cancelled By
                          </p>
                          <div className="flex items-center gap-3 text-base">
                            <User className="h-4 w-4 text-red-600" />
                            <div className="flex flex-col">
                              <span className="font-medium text-red-800">
                                {booking.cancelledByName}
                              </span>
                              <span className="text-sm font-medium text-red-600">
                                {booking.cancelledByRole}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {booking.cancelledBy && !booking.cancelledByName && (
                        <div>
                          <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                            Cancelled By
                          </p>
                          <div className="flex items-center gap-3 text-base">
                            <User className="h-4 w-4 text-red-600" />
                            <span className="font-medium text-red-800">
                              User ID: {booking.cancelledBy}
                            </span>
                          </div>
                        </div>
                      )}

                      {booking.cancelledDate && (
                        <div>
                          <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                            Cancelled On
                          </p>
                          <div className="flex items-center gap-3 text-base">
                            <Calendar className="h-4 w-4 text-red-600" />
                            <span className="font-medium text-red-800">
                              {safeFormatDate(
                                booking.cancelledDate,
                                "MMM dd, yyyy 'at' h:mm a"
                              )}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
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
      <div className="mb-4">
        <Button size="sm" variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>

      <PageHeader
        description={`${safeExtractString(booking.bookingNumber || booking.id)} • ${safeExtractString(booking.evOwnerNIC)} • ${safeExtractStationName(booking.chargingStationName)}`}
        title="Booking Details"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Bookings", href: "/bookings" },
          { label: safeExtractString(booking.bookingNumber || booking.id) },
        ]}
      />

      <div className="grid grid-cols-1 gap-6">
        <BookingDetailCard booking={booking} />
      </div>
    </div>
  );
}
