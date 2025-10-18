"use client";

import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  CheckCircle2,
  Clock,
  User,
  Battery,
  QrCode,
  XCircle,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { use, useEffect, useMemo, useState } from "react";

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

function BookingDetailCard({ booking }: { booking: Booking }) {
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [qrImageData, setQrImageData] = useState<string | null>(null);

  const normalizedStatus = normalizeBookingStatus(booking.status);
  const statusLabel =
    BOOKING_STATUS_CONFIG[normalizedStatus]?.label ?? normalizedStatus;
  const bookingNumber = safeExtractString(booking.bookingNumber || booking.id);
  const stationName = safeExtractStationName(booking.chargingStationName);
  const reservationDisplay = safeFormatDate(
    booking.reservationDateTime,
    "PPP 'at' p"
  );

  const qrPayload = useMemo(() => {
    const lines = [
      `Booking Number: ${bookingNumber}`,
      `Booking ID: ${booking.id}`,
      `Status: ${statusLabel}`,
      `Station: ${stationName} (${booking.stationCode})`,
      `Reservation: ${safeFormatDate(
        booking.reservationDateTime,
        "yyyy-MM-dd HH:mm"
      )}`,
      `EV Owner NIC: ${safeExtractString(booking.evOwnerNIC)}`,
    ];

    if (booking.qrCode) {
      lines.push(`Reference: ${booking.qrCode}`);
    }

    return lines.join("\n");
  }, [
    booking.evOwnerNIC,
    booking.id,
    booking.qrCode,
    booking.reservationDateTime,
    booking.stationCode,
    bookingNumber,
    stationName,
    statusLabel,
  ]);

  useEffect(() => {
    if (!qrDialogOpen) {
      setQrImageData(null);
      return;
    }

    let isCancelled = false;

    QRCode.toDataURL(qrPayload, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: "M",
    })
      .then((url: string) => {
        if (!isCancelled) {
          setQrImageData(url);
        }
      })
      .catch((error: unknown) => {
        console.error("Failed to generate booking QR code:", error);
        if (!isCancelled) {
          setQrImageData(null);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [qrPayload, qrDialogOpen]);

  type TimelineStep = {
    key: string;
    title: string;
    date: unknown;
    icon: LucideIcon;
    borderClass: string;
    iconBgClass: string;
    iconColor: string;
    description?: string;
  };

  const approvedAt =
    booking.approvedDate ??
    ((normalizedStatus === BookingStatus.APPROVED ||
      normalizedStatus === BookingStatus.COMPLETED) &&
    booking.updatedDate
      ? booking.updatedDate
      : undefined);

  const completedAt =
    booking.completedDate ??
    (normalizedStatus === BookingStatus.COMPLETED
      ? booking.updatedDate
      : undefined);

  const timelineSteps = useMemo(() => {
    const steps: TimelineStep[] = [
      {
        key: "created",
        title: "Created",
        date: booking.createdDate,
        icon: Calendar,
        borderClass: "border-green-200",
        iconBgClass: "bg-green-100",
        iconColor: "text-green-600",
        description: "Booking was created successfully.",
      },
    ];

    if (
      (normalizedStatus === BookingStatus.APPROVED ||
        normalizedStatus === BookingStatus.COMPLETED) &&
      approvedAt
    ) {
      steps.push({
        key: "approved",
        title: "Approved",
        date: approvedAt,
        icon: CheckCircle,
        borderClass: "border-blue-200",
        iconBgClass: "bg-blue-100",
        iconColor: "text-blue-600",
        description: "Booking approved and QR code issued.",
      });
    }

    if (normalizedStatus === BookingStatus.COMPLETED && completedAt) {
      steps.push({
        key: "completed",
        title: "Completed",
        date: completedAt,
        icon: CheckCircle2,
        borderClass: "border-emerald-200",
        iconBgClass: "bg-emerald-100",
        iconColor: "text-emerald-600",
        description: "Charging session marked as completed.",
      });
    }

    if (normalizedStatus === BookingStatus.CANCELLED) {
      const cancelledAt = booking.cancelledDate ?? booking.updatedDate;
      if (cancelledAt) {
        steps.push({
          key: "cancelled",
          title: "Cancelled",
          date: cancelledAt,
          icon: XCircle,
          borderClass: "border-red-200",
          iconBgClass: "bg-red-100",
          iconColor: "text-red-600",
          description: booking.cancellationReason
            ? "Reservation was cancelled."
            : "Booking marked as cancelled.",
        });
      }
      return steps;
    }

    return steps;
  }, [
    approvedAt,
    booking.cancelledDate,
    booking.cancellationReason,
    booking.createdDate,
    booking.updatedDate,
    completedAt,
    normalizedStatus,
  ]);

  const canDisplayQrCode = Boolean(booking.qrCode);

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

                  {canDisplayQrCode && (
                    <div>
                      <p className="text-muted-foreground mb-2 text-sm font-bold tracking-wide uppercase">
                        QR Code
                      </p>
                      <button
                        className="group inline-flex items-center gap-2 rounded-md border border-green-200 bg-white px-3 py-2 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:outline-none"
                        type="button"
                        onClick={() => setQrDialogOpen(true)}
                      >
                        <QrCode className="h-4 w-4 text-green-600 transition-transform group-hover:scale-105" />
                        <span>View QR Code</span>
                      </button>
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
                {timelineSteps.map((step, index) => {
                  const Icon = step.icon;
                  const isLast = index === timelineSteps.length - 1;
                  return (
                    <div className="relative" key={step.key}>
                      <div
                        className={`bg-background rounded-xl border-2 p-6 text-center shadow-sm transition-shadow hover:shadow-md ${step.borderClass}`}
                      >
                        <div
                          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${step.iconBgClass}`}
                        >
                          <Icon className={`h-6 w-6 ${step.iconColor}`} />
                        </div>
                        <p
                          className={`mb-3 text-sm font-bold tracking-wide uppercase ${step.iconColor}`}
                        >
                          {step.title}
                        </p>
                        <p className="text-foreground mb-1 text-lg font-bold">
                          {safeFormatDate(step.date, "MMM dd, yyyy")}
                        </p>
                        <p className="text-muted-foreground text-sm font-medium">
                          {safeFormatDate(step.date, "h:mm a")}
                        </p>
                        {step.description && (
                          <p className="text-muted-foreground mt-3 text-xs">
                            {step.description}
                          </p>
                        )}
                      </div>
                      {!isLast && (
                        <div className="absolute top-1/2 right-0 z-10 hidden h-0.5 w-6 translate-x-full -translate-y-1/2 transform bg-gradient-to-r from-gray-300 to-gray-200 md:block"></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Booking QR Code</DialogTitle>
                  <DialogDescription>
                    Scan to view booking {bookingNumber} details scheduled for{" "}
                    {reservationDisplay}.
                  </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col items-center gap-4 py-4">
                  {qrImageData ? (
                    <Image
                      unoptimized
                      alt={`QR code for booking ${bookingNumber}`}
                      className="border-muted h-56 w-56 rounded-lg border bg-white p-2 shadow-sm"
                      height={224}
                      src={qrImageData}
                      width={224}
                    />
                  ) : (
                    <Skeleton className="h-56 w-56 rounded-lg" />
                  )}
                  <div className="bg-muted/60 text-muted-foreground rounded-md p-3 font-mono text-xs leading-relaxed">
                    {qrPayload.split("\n").map(line => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setQrDialogOpen(false)}
                  >
                    Close
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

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
