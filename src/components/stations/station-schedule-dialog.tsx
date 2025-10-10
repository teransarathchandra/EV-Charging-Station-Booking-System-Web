import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Save, RotateCcw, Loader2 } from "lucide-react";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TimePicker } from "@/components/ui/date-time-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUpdateStationSchedule } from "@/hooks/use-stations";
import { useToast } from "@/hooks/use-toast";
import { convertOperatingHoursToSchedule } from "@/lib/utils/schedule-utils";
import {
  type ChargingStation,
  DayOfWeek,
  DAY_OF_WEEK_LABELS,
  DEFAULT_SCHEDULE,
} from "@/types";
const ScheduleFormSchema = z.object({
  schedule: z
    .array(
      z.object({
        dayOfWeek: z.nativeEnum(DayOfWeek),
        isOpen: z.boolean(),
        timeSlots: z
          .array(
            z.object({
              startTime: z
                .string()
                .regex(
                  /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
                  "Invalid time format"
                ),
              endTime: z
                .string()
                .regex(
                  /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
                  "Invalid time format"
                ),
            })
          )
          .optional(),
      })
    )
    .length(7),
});
type ScheduleFormInput = z.infer<typeof ScheduleFormSchema>;
interface StationScheduleDialogProps {
  station: ChargingStation;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function StationScheduleDialog({
  station,
  open,
  onOpenChange,
}: StationScheduleDialogProps) {
  const { toast } = useToast();
  const updateScheduleMutation = useUpdateStationSchedule();
  const form = useForm<ScheduleFormInput>({
    resolver: zodResolver(ScheduleFormSchema),
    defaultValues: {
      schedule: station.operatingHours
        ? convertOperatingHoursToSchedule(station.operatingHours)
        : station.schedule || DEFAULT_SCHEDULE,
    },
  });
  const isLoading = updateScheduleMutation.isPending;
  const onSubmit = async (data: ScheduleFormInput) => {
    try {
      await updateScheduleMutation.mutateAsync({
        id: station.id!,
        schedule: data.schedule,
      });
      toast({
        title: "Station schedule updated successfully",
        variant: "success",
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title:
          error instanceof Error ? error.message : "Failed to update schedule",
        variant: "destructive",
      });
    }
  };
  const resetToDefault = () => {
    form.setValue("schedule", DEFAULT_SCHEDULE);
    toast({ title: "Schedule reset to 24/7 operation", variant: "info" });
  };
  const copyPreviousDay = (dayIndex: number) => {
    if (dayIndex === 0) return;
    const schedule = form.getValues("schedule");
    const previousDay = schedule[dayIndex - 1];
    schedule[dayIndex] = {
      ...schedule[dayIndex],
      isOpen: previousDay.isOpen,
      timeSlots: previousDay.timeSlots ? [...previousDay.timeSlots] : undefined,
    };
    form.setValue("schedule", [...schedule]);
    toast({
      title: `Copied ${DAY_OF_WEEK_LABELS[previousDay.dayOfWeek]} schedule`,
      variant: "info",
    });
  };
  const toggleDay = (dayIndex: number) => {
    const schedule = form.getValues("schedule");
    const wasOpen = schedule[dayIndex].isOpen;
    schedule[dayIndex] = {
      ...schedule[dayIndex],
      isOpen: !wasOpen,
      timeSlots: !wasOpen ? [{ startTime: "00:00", endTime: "23:59" }] : [],
    };
    form.setValue("schedule", [...schedule]);
  };
  const updateTimeSlot = (
    dayIndex: number,
    field: "startTime" | "endTime",
    value: string
  ) => {
    const schedule = form.getValues("schedule");
    if (schedule[dayIndex].timeSlots && schedule[dayIndex].timeSlots![0]) {
      schedule[dayIndex].timeSlots![0][field] = value;
      form.setValue("schedule", [...schedule]);
    }
  };
  const schedule = form.watch("schedule");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Station Schedule - {station.name}
          </DialogTitle>
          <DialogDescription>
            Configure the operating hours for this charging station. Times are
            in 24-hour format.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex items-center justify-between">
            <div className="text-muted-foreground text-sm">
              Set the operating schedule for each day of the week
            </div>
            <Button
              className="flex items-center gap-1"
              size="sm"
              type="button"
              variant="outline"
              onClick={resetToDefault}
            >
              <RotateCcw className="h-3 w-3" />
              Reset to 24/7
            </Button>
          </div>
          <div className="space-y-3">
            {schedule.map((daySchedule, index) => (
              <Card className="p-4" key={daySchedule.dayOfWeek}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-20">
                      <span className="text-sm font-medium">
                        {DAY_OF_WEEK_LABELS[daySchedule.dayOfWeek]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        checked={daySchedule.isOpen}
                        className="rounded"
                        type="checkbox"
                        onChange={() => toggleDay(index)}
                      />
                      <Badge
                        variant={daySchedule.isOpen ? "default" : "secondary"}
                      >
                        {daySchedule.isOpen ? "Open" : "Closed"}
                      </Badge>
                    </div>
                    {daySchedule.isOpen &&
                      daySchedule.timeSlots &&
                      daySchedule.timeSlots[0] && (
                        <div className="flex items-center gap-2">
                          <TimePicker
                            className="w-32"
                            value={daySchedule.timeSlots[0].startTime}
                            onChange={value =>
                              updateTimeSlot(index, "startTime", value)
                            }
                          />
                          <span className="text-muted-foreground text-sm">
                            to
                          </span>
                          <TimePicker
                            className="w-32"
                            value={daySchedule.timeSlots[0].endTime}
                            onChange={value =>
                              updateTimeSlot(index, "endTime", value)
                            }
                          />
                        </div>
                      )}
                  </div>
                  {index > 0 && (
                    <Button
                      className="text-xs"
                      size="sm"
                      type="button"
                      variant="ghost"
                      onClick={() => copyPreviousDay(index)}
                    >
                      Copy Previous
                    </Button>
                  )}
                </div>
                {daySchedule.isOpen &&
                  daySchedule.timeSlots &&
                  daySchedule.timeSlots[0] && (
                    <div className="text-muted-foreground mt-2 text-xs">
                      Duration:{" "}
                      {(() => {
                        const start = daySchedule.timeSlots[0].startTime
                          .split(":")
                          .map(Number);
                        const end = daySchedule.timeSlots[0].endTime
                          .split(":")
                          .map(Number);
                        const startMinutes = start[0] * 60 + start[1];
                        const endMinutes = end[0] * 60 + end[1];
                        const durationMinutes =
                          endMinutes >= startMinutes
                            ? endMinutes - startMinutes
                            : 24 * 60 - startMinutes + endMinutes;
                        const hours = Math.floor(durationMinutes / 60);
                        const minutes = durationMinutes % 60;
                        return `${hours}h ${minutes}m`;
                      })()}
                    </div>
                  )}
              </Card>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              disabled={isLoading}
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button disabled={isLoading} type="submit">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Schedule
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
