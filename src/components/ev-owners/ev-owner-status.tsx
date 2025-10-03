import { Shield } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EV_OWNER_STATUS_CONFIG } from "@/constants";
import {
  EvOwnerStatus,
  getEvOwnerStatusVariant,
  getEvOwnerStatusText,
} from "@/types";

interface StatusBadgeProps {
  status: EvOwnerStatus;
}

interface StatusChangeDialogProps {
  isOpen: boolean;
  isPending: boolean;
  targetStatus?: EvOwnerStatus;
  title?: string;
  description?: string;
  confirmText?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variant = getEvOwnerStatusVariant(status);
  const text = getEvOwnerStatusText(status);
  return <Badge variant={variant}>{text}</Badge>;
}

export function StatusChangeDialog({
  isOpen,
  isPending,
  title,
  description,
  confirmText,
  onClose,
  onConfirm,
}: StatusChangeDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {title || "Change Status"}
          </DialogTitle>
          <DialogDescription>
            {description || "This will change the status."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={isPending} onClick={onConfirm}>
            {isPending ? "Updating..." : confirmText || "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function getNextStatus(
  currentStatus: EvOwnerStatus
): EvOwnerStatus | null {
  switch (currentStatus) {
    case EvOwnerStatus.ACTIVE:
      return EvOwnerStatus.INACTIVE;
    case EvOwnerStatus.INACTIVE:
      return EvOwnerStatus.ACTIVE;
    case EvOwnerStatus.DEACTIVATED:
      return EvOwnerStatus.REACTIVATED;
    case EvOwnerStatus.REACTIVATED:
      return EvOwnerStatus.INACTIVE;
    default:
      return null;
  }
}

export function getStatusChangeInfo(targetStatus: EvOwnerStatus): {
  title: string;
  description: string;
  confirmText: string;
} {
  switch (targetStatus) {
    case EvOwnerStatus.ACTIVE:
      return {
        title: "Activate EV Owner",
        description:
          "This will activate the EV owner account, allowing them to log in and make bookings.",
        confirmText: "Activate",
      };
    case EvOwnerStatus.INACTIVE:
      return {
        title: "Deactivate EV Owner",
        description:
          "This will temporarily deactivate the EV owner account. They won't be able to log in or make new bookings.",
        confirmText: "Deactivate",
      };
    case EvOwnerStatus.REACTIVATED:
      return {
        title: "Reactivate EV Owner",
        description:
          "This will reactivate the EV owner account, restoring their access to the system.",
        confirmText: "Reactivate",
      };
    default:
      return {
        title: "Change Status",
        description: "This will change the EV owner status.",
        confirmText: "Confirm",
      };
  }
}

export function getStatusDescription(status: EvOwnerStatus): string {
  const config = EV_OWNER_STATUS_CONFIG[status];
  switch (status) {
    case EvOwnerStatus.ACTIVE:
      return "Account is active and can make bookings";
    case EvOwnerStatus.INACTIVE:
      return "Account is inactive and cannot make bookings";
    case EvOwnerStatus.DEACTIVATED:
      return "Account has been deactivated by an administrator";
    case EvOwnerStatus.REACTIVATED:
      return "Account has been reactivated and is pending review";
    default:
      return config?.label || "Unknown status";
  }
}
