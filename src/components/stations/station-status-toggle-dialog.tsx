"use client";

import { Shield, AlertTriangle, Power, Settings } from "lucide-react";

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
import { STATION_STATUS_CONFIG, STATION_DIALOG_MESSAGES } from "@/constants";
import { type ChargingStation, StationStatus } from "@/types";

interface StationStatusToggleDialogProps {
  station: ChargingStation | null;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const STATION_STATUS_TRANSITIONS = {
  [StationStatus.ACTIVE]: {
    nextStatus: StationStatus.INACTIVE,
    action: "deactivate",
    title: "Deactivate Station",
    description: STATION_DIALOG_MESSAGES.DEACTIVATE_DESCRIPTION,
    confirmText: "Deactivate",
    icon: Power,
    iconColor: "text-red-500",
    variant: "destructive" as const,
  },
  [StationStatus.INACTIVE]: {
    nextStatus: StationStatus.ACTIVE,
    action: "activate",
    title: "Activate Station",
    description: STATION_DIALOG_MESSAGES.ACTIVATE_DESCRIPTION,
    confirmText: "Activate",
    icon: Power,
    iconColor: "text-green-500",
    variant: "default" as const,
  },
  [StationStatus.MAINTENANCE]: {
    nextStatus: StationStatus.ACTIVE,
    action: "activate",
    title: "Activate Station",
    description: STATION_DIALOG_MESSAGES.MAINTENANCE_ACTIVATE_DESCRIPTION,
    confirmText: "Activate",
    icon: Settings,
    iconColor: "text-green-500",
    variant: "default" as const,
  },
} as const;

export function StationStatusToggleDialog({
  station,
  isOpen,
  isPending,
  onClose,
  onConfirm,
}: StationStatusToggleDialogProps) {
  if (!station) return null;

  const currentStatusConfig = STATION_STATUS_CONFIG[station.status];
  const transitionConfig = STATION_STATUS_TRANSITIONS[station.status];
  const nextStatusConfig = STATION_STATUS_CONFIG[transitionConfig.nextStatus];
  const IconComponent = transitionConfig.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconComponent
              className={`h-5 w-5 ${transitionConfig.iconColor}`}
            />
            {transitionConfig.title}
          </DialogTitle>
          <DialogDescription className="space-y-4">
            <div className="text-base">{transitionConfig.description}</div>

            <div className="bg-muted/50 flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-1">
                <p className="text-sm font-medium">Station: {station.name}</p>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-xs">
                    Current Status:
                  </span>
                  <Badge variant={currentStatusConfig.variant}>
                    <Shield className="mr-1 h-3 w-3" />
                    {currentStatusConfig.label}
                  </Badge>
                </div>
              </div>
              <div className="text-center">
                <div className="text-muted-foreground mb-1 text-xs">
                  Will change to:
                </div>
                <Badge variant={nextStatusConfig.variant}>
                  <Shield className="mr-1 h-3 w-3" />
                  {nextStatusConfig.label}
                </Badge>
              </div>
            </div>

            {station.status === StationStatus.ACTIVE && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950">
                <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-600 dark:text-amber-400" />
                <div className="text-xs text-amber-700 dark:text-amber-300">
                  <strong>Important:</strong>{" "}
                  {STATION_DIALOG_MESSAGES.STATUS_TOGGLE_WARNING}
                </div>
              </div>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button disabled={isPending} variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={isPending}
            variant={transitionConfig.variant}
            onClick={onConfirm}
          >
            {isPending ? "Processing..." : transitionConfig.confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
