import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MapPin, Zap, Clock, DollarSign } from "lucide-react";
import React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCreateStation, useUpdateStation } from "@/hooks/use-stations";
import {
  CreateStationSchema,
  UpdateStationSchema,
  type CreateStationInput,
  type UpdateStationInput,
  type ChargingStation,
  StationType,
  StationStatus,
  STATION_TYPE_LABELS,
  STATION_STATUS_LABELS,
  DEFAULT_SCHEDULE,
  DAY_OF_WEEK_LABELS,
} from "@/types";

interface StationFormDialogProps {
  station?: ChargingStation;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function StationFormDialog({
  station,
  trigger,
  open,
  onOpenChange,
}: StationFormDialogProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const createMutation = useCreateStation();
  const updateMutation = useUpdateStation();

  const isEditing = !!station;
  const isLoading = createMutation.isPending || updateMutation.isPending;

  // Use controlled open state if provided, otherwise use internal state
  const dialogOpen = open !== undefined ? open : isOpen;
  const setDialogOpen = onOpenChange || setIsOpen;

  const form = useForm<CreateStationInput | UpdateStationInput>({
    resolver: zodResolver(
      isEditing ? UpdateStationSchema : CreateStationSchema
    ),
    defaultValues: isEditing
      ? {
          id: station.id,
          name: station.name,
          type: station.type,
          location: station.location,
          totalSlots: station.totalSlots,
          pricePerHour: station.pricePerHour,
          status: station.status,
          schedule: station.schedule,
          operatorId: station.operatorId,
        }
      : {
          name: "",
          type: StationType.AC,
          location: {
            address: "",
            city: "",
            latitude: 0,
            longitude: 0,
          },
          totalSlots: 4,
          pricePerHour: 250,
          status: StationStatus.ACTIVE,
          schedule: DEFAULT_SCHEDULE,
        },
  });

  const onSubmit = async (data: CreateStationInput | UpdateStationInput) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync(data as UpdateStationInput);
        toast.success("Station updated successfully");
      } else {
        await createMutation.mutateAsync(data as CreateStationInput);
        toast.success("Station created successfully");
      }
      setDialogOpen(false);
      form.reset();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save station"
      );
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !isLoading) {
      form.reset();
    }
    setDialogOpen(newOpen);
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {isEditing ? "Edit Station" : "Create New Station"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the charging station information."
              : "Create a new charging station with location and scheduling details."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
            <Tabs className="w-full" defaultValue="basic">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="location">Location</TabsTrigger>
                <TabsTrigger value="schedule">Schedule</TabsTrigger>
              </TabsList>

              <TabsContent className="space-y-4" value="basic">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-4 w-4" />
                      Station Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Station Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., Downtown Charging Hub"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Charging Type</FormLabel>
                            <Select
                              value={field.value || ""}
                              onValueChange={field.onChange}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select charging type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {Object.entries(STATION_TYPE_LABELS).map(
                                  ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                      {label}
                                    </SelectItem>
                                  )
                                )}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="totalSlots"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total Charging Slots</FormLabel>
                            <FormControl>
                              <Input
                                max={50}
                                min={1}
                                placeholder="4"
                                type="number"
                                {...field}
                                onChange={e =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="pricePerHour"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              Price per Hour (LKR)
                            </FormLabel>
                            <FormControl>
                              <Input
                                min={0}
                                placeholder="250.00"
                                step={0.01}
                                type="number"
                                {...field}
                                onChange={e =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <Select
                              value={field.value || ""}
                              onValueChange={field.onChange}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {Object.entries(STATION_STATUS_LABELS).map(
                                  ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                      {label}
                                    </SelectItem>
                                  )
                                )}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="operatorId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Station Operator ID (Optional)
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Assigned operator ID"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent className="space-y-4" value="location">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Location Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="location.address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Street Address</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="123 Main Street, Building A"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location.city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="Colombo" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="location.latitude"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Latitude</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="6.9271"
                                step="any"
                                type="number"
                                {...field}
                                onChange={e =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="location.longitude"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Longitude</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="79.8612"
                                step="any"
                                type="number"
                                {...field}
                                onChange={e =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent className="space-y-4" value="schedule">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Operating Schedule
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {form.watch("schedule")?.map((daySchedule, index) => (
                        <div
                          className="flex items-center gap-4 rounded-lg border p-4"
                          key={daySchedule.dayOfWeek}
                        >
                          <div className="w-24">
                            <span className="font-medium">
                              {DAY_OF_WEEK_LABELS[daySchedule.dayOfWeek]}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              checked={daySchedule.isOpen}
                              className="rounded"
                              type="checkbox"
                              onChange={e => {
                                const schedule = form.getValues("schedule");
                                if (schedule) {
                                  schedule[index].isOpen = e.target.checked;
                                  form.setValue("schedule", [...schedule]);
                                }
                              }}
                            />
                            <span className="text-sm">Open</span>
                          </div>
                          {daySchedule.isOpen && daySchedule.timeSlots && (
                            <div className="flex items-center gap-2">
                              <Input
                                className="w-32"
                                type="time"
                                value={
                                  daySchedule.timeSlots[0]?.startTime || "00:00"
                                }
                                onChange={e => {
                                  const schedule = form.getValues("schedule");
                                  if (schedule && schedule[index].timeSlots) {
                                    schedule[index].timeSlots![0].startTime =
                                      e.target.value;
                                    form.setValue("schedule", [...schedule]);
                                  }
                                }}
                              />
                              <span className="text-sm">to</span>
                              <Input
                                className="w-32"
                                type="time"
                                value={
                                  daySchedule.timeSlots[0]?.endTime || "23:59"
                                }
                                onChange={e => {
                                  const schedule = form.getValues("schedule");
                                  if (schedule && schedule[index].timeSlots) {
                                    schedule[index].timeSlots![0].endTime =
                                      e.target.value;
                                    form.setValue("schedule", [...schedule]);
                                  }
                                }}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-2">
              <Button
                disabled={isLoading}
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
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
                  <>{isEditing ? "Update Station" : "Create Station"}</>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
