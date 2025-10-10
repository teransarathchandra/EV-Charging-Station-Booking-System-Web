"use client";

import { format } from "date-fns";
import {
  MapPin,
  Zap,
  Clock,
  DollarSign,
  Building2,
  Hash,
  Calendar,
  Eye,
  Shield,
  Activity,
} from "lucide-react";

import { MapDisplay } from "@/components/maps";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Separator,
} from "@/components/ui";
import {
  STATION_STATUS_CONFIG,
  STATION_TYPE_LABELS,
  STATION_DIALOG_MESSAGES,
} from "@/constants";
import {
  type ChargingStation,
  type DailySchedule,
  type TimeSlot,
  DAY_OF_WEEK_LABELS,
} from "@/types";

interface StationViewDialogProps {
  station: ChargingStation | null;
  isOpen: boolean;
  onClose: () => void;
}

export function StationViewDialog({
  station,
  isOpen,
  onClose,
}: StationViewDialogProps) {
  if (!station) return null;

  const statusConfig = STATION_STATUS_CONFIG[station.status];
  const typeLabel = STATION_TYPE_LABELS[station.type];

  const formatTimeSlot = (timeSlot: TimeSlot): string => {
    return `${timeSlot.startTime} - ${timeSlot.endTime}`;
  };

  const renderScheduleDay = (schedule: DailySchedule) => {
    const dayLabel = DAY_OF_WEEK_LABELS[schedule.dayOfWeek];

    if (!schedule.isOpen) {
      return (
        <div
          className="flex items-center justify-between py-3"
          key={schedule.dayOfWeek}
        >
          <span className="text-foreground text-sm font-medium">
            {dayLabel}
          </span>
          <Badge className="text-xs" variant="secondary">
            Closed
          </Badge>
        </div>
      );
    }

    return (
      <div
        className="flex items-center justify-between py-3"
        key={schedule.dayOfWeek}
      >
        <span className="text-foreground text-sm font-medium">{dayLabel}</span>
        <div className="flex flex-col items-end gap-1">
          {schedule.timeSlots?.map((slot, index) => (
            <span
              className="text-muted-foreground bg-muted rounded px-2 py-1 font-mono text-xs"
              key={index}
            >
              {formatTimeSlot(slot)}
            </span>
          )) || (
            <Badge className="text-xs" variant="outline">
              24/7
            </Badge>
          )}
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
              <Eye className="text-primary h-5 w-5" />
            </div>
            Station Details
          </DialogTitle>
          <DialogDescription className="text-base">
            {STATION_DIALOG_MESSAGES.VIEW_DETAILS_DESCRIPTION}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm font-medium">
                    Station Name
                  </label>
                  <p className="text-sm font-medium">{station.name}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm font-medium">
                    Status
                  </label>
                  <div>
                    <Badge variant={statusConfig.variant}>
                      <Shield className="mr-1 h-3 w-3" />
                      {statusConfig.label}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm font-medium">
                    Charging Type
                  </label>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-blue-500" />
                    <span className="text-sm font-medium">{typeLabel}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm font-medium">
                    Price per Hour
                  </label>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">
                      LKR {station.pricePerHour?.toLocaleString() || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm font-medium">
                    Total Slots
                  </label>
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4 text-orange-500" />
                    <span className="text-sm font-medium">
                      {station.totalSlots}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm font-medium">
                    Available Slots
                  </label>
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-emerald-500" />
                    <span className="text-sm font-medium">
                      {station.availableSlots}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5" />
                Location Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm font-medium">
                    City
                  </label>
                  <p className="text-sm font-medium">{station.location.city}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-muted-foreground text-sm font-medium">
                    Map Location
                  </label>
                  <MapDisplay
                    height={200}
                    title={`${station.name} - ${station.location.city}`}
                    zoom={15}
                    center={{
                      lat: station.location.latitude,
                      lng: station.location.longitude,
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Schedule Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5" />
                Operating Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="divide-border space-y-0 divide-y">
                {station.schedule?.map(renderScheduleDay)}
              </div>
            </CardContent>
          </Card>

          {/* Metadata */}
          {(station.createdAt || station.updatedAt) && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="h-5 w-5" />
                  System Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {station.createdAt && (
                    <div className="space-y-2">
                      <label className="text-muted-foreground text-sm font-medium">
                        Created At
                      </label>
                      <p className="text-muted-foreground font-mono text-sm">
                        {format(new Date(station.createdAt), "PPp")}
                      </p>
                    </div>
                  )}

                  {station.updatedAt && (
                    <div className="space-y-2">
                      <label className="text-muted-foreground text-sm font-medium">
                        Last Updated
                      </label>
                      <p className="text-muted-foreground font-mono text-sm">
                        {format(new Date(station.updatedAt), "PPp")}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
