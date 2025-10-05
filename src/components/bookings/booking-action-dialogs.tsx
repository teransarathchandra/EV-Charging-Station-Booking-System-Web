"use client";

import { CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface BookingApproveDialogProps {
  isOpen: boolean;
  isPending: boolean;
  bookingNumber: string;
  onClose: () => void;
  onConfirm: () => void;
}

interface BookingCancelDialogProps {
  isOpen: boolean;
  isPending: boolean;
  bookingNumber: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function BookingApproveDialog({
  isOpen,
  isPending,
  bookingNumber,
  onClose,
  onConfirm,
}: BookingApproveDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Approve Booking
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to approve booking {bookingNumber}? This will
            confirm the reservation and generate a QR code for the EV owner.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button disabled={isPending} variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={isPending} onClick={onConfirm}>
            {isPending ? "Approving..." : "Approve Booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function BookingCancelDialog({
  isOpen,
  isPending,
  bookingNumber,
  onClose,
  onConfirm,
}: BookingCancelDialogProps) {
  const [cancellationReason, setCancellationReason] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (!cancellationReason.trim()) {
      setError("Cancellation reason is required");
      return;
    }
    if (cancellationReason.trim().length < 10) {
      setError("Cancellation reason must be at least 10 characters");
      return;
    }
    onConfirm(cancellationReason.trim());
  };

  const handleClose = () => {
    setCancellationReason("");
    setError("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-600" />
            Cancel Booking
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to cancel booking {bookingNumber}? This action
            will free up the time slot and notify the EV owner.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="cancellation-reason">
            Cancellation Reason <span className="text-red-500">*</span>
          </Label>
          <Textarea
            className={error ? "border-red-500" : ""}
            id="cancellation-reason"
            placeholder="Please provide a reason for cancelling this booking (minimum 10 characters)"
            rows={4}
            value={cancellationReason}
            onChange={e => {
              setCancellationReason(e.target.value);
              setError("");
            }}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <DialogFooter>
          <Button disabled={isPending} variant="outline" onClick={handleClose}>
            Go Back
          </Button>
          <Button
            disabled={isPending}
            variant="destructive"
            onClick={handleConfirm}
          >
            {isPending ? "Cancelling..." : "Cancel Booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
