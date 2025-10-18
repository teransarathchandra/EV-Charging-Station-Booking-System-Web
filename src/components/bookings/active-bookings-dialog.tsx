"use client";

import { format } from "date-fns";
import { Calendar, Clock, MapPin, Loader2, AlertCircle } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BOOKING_STATUS_CONFIG } from "@/constants";
import { useActiveBookingsByEvOwner } from "@/hooks/use-bookings";
import type { BookingStatus } from "@/types";

interface ActiveBookingsDialogProps {
  evOwnerNIC: string;
  evOwnerName: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerButton?: React.ReactNode;
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const config = BOOKING_STATUS_CONFIG[status];

  if (!config) {
    return <Badge variant="secondary">{String(status || "Unknown")}</Badge>;
  }

  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function ActiveBookingsDialog({
  evOwnerNIC,
  evOwnerName,
  open: controlledOpen,
  onOpenChange,
  triggerButton,
}: ActiveBookingsDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = (value: boolean) => {
    if (onOpenChange) {
      onOpenChange(value);
    } else {
      setInternalOpen(value);
    }
  };

  const {
    data: bookings,
    isLoading,
    error,
  } = useActiveBookingsByEvOwner(evOwnerNIC, open);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {triggerButton && <DialogTrigger asChild>{triggerButton}</DialogTrigger>}
      <DialogContent className="max-h-[80vh] max-w-4xl overflow-hidden">
        <DialogHeader>
          <DialogTitle>Active Bookings</DialogTitle>
          <DialogDescription>
            View active bookings (Pending & Approved) for {evOwnerName}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="text-muted-foreground mx-auto h-8 w-8 animate-spin" />
                <p className="text-muted-foreground mt-2 text-sm">
                  Loading active bookings...
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <AlertCircle className="text-destructive mx-auto h-8 w-8" />
                <p className="text-destructive mt-2 font-medium">
                  Failed to load active bookings
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {error instanceof Error ? error.message : "Unknown error"}
                </p>
              </div>
            </div>
          )}

          {!isLoading && !error && bookings && bookings.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Calendar className="text-muted-foreground mx-auto h-12 w-12" />
                <p className="text-muted-foreground mt-4 font-medium">
                  No Active Bookings
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  This EV owner currently has no pending or approved bookings.
                </p>
              </div>
            </div>
          )}

          {!isLoading && !error && bookings && bookings.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Station</TableHead>
                  <TableHead>Reservation Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map(booking => (
                  <TableRow key={String(booking.id)}>
                    <TableCell className="font-mono text-xs">
                      {booking.bookingNumber || "N/A"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start gap-2">
                        <MapPin className="text-muted-foreground mt-0.5 h-4 w-4 flex-shrink-0" />
                        <div>
                          <div className="font-medium">
                            {booking.chargingStationName || "Unknown Station"}
                          </div>
                          {booking.stationCode && (
                            <div className="text-muted-foreground text-xs">
                              {booking.stationCode}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="text-muted-foreground h-4 w-4" />
                        <span>
                          {format(
                            new Date(booking.reservationDateTime),
                            "MMM dd, yyyy"
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="text-muted-foreground h-4 w-4" />
                        <span>
                          {format(
                            new Date(booking.reservationDateTime),
                            "hh:mm a"
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={booking.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
