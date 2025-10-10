import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  MapPin,
  Zap,
  Clock,
  DollarSign,
  Building2,
  Hash,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import React from "react";
import { useForm, useWatch } from "react-hook-form";

import { DirectMapSelector } from "@/components/maps/direct-map-selector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Combobox } from "@/components/ui/combobox";
import { TimePicker } from "@/components/ui/date-time-picker";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { GooglePlacesAutocomplete } from "@/components/ui/google-places-autocomplete";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCreateStation, useUpdateStation } from "@/hooks/use-stations";
import { useToast } from "@/hooks/use-toast";
import { useRequireMap } from "@/providers/conditional-map-provider";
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
  // Enable map loading when this dialog is used
  useRequireMap();

  const [isOpen, setIsOpen] = React.useState(false);
  const [currentStep, setCurrentStep] = React.useState("basic");
  const { toast } = useToast();
  const createMutation = useCreateStation();
  const updateMutation = useUpdateStation();
  const isEditing = !!station;
  const isLoading = createMutation.isPending || updateMutation.isPending;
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
            city: "",
            latitude: 0,
            longitude: 0,
          },
          totalSlots: 4,
          pricePerHour: undefined,
          status: StationStatus.ACTIVE,
          schedule: DEFAULT_SCHEDULE,
        },
  });

  // Watch location coordinates for map center updates
  const watchedLatitude = useWatch({
    control: form.control,
    name: "location.latitude",
  });
  const watchedLongitude = useWatch({
    control: form.control,
    name: "location.longitude",
  });

  const onSubmit = async (data: CreateStationInput | UpdateStationInput) => {
    // Only allow form submission on the last step
    if (!isLastStep) {
      console.warn(
        "Form submission prevented - not on the last step. Current step:",
        currentStep
      );
      return;
    }

    console.log("Form submission allowed - on last step:", currentStep);

    try {
      if (isEditing) {
        await updateMutation.mutateAsync(data as UpdateStationInput);
        toast({ title: "Station updated successfully", variant: "success" });
      } else {
        await createMutation.mutateAsync(data as CreateStationInput);
        toast({ title: "Station created successfully", variant: "success" });
      }

      // Close dialog and reset form
      setDialogOpen(false);
      setCurrentStep("basic");

      // Reset form to initial values for next use
      form.reset({
        name: "",
        type: StationType.AC,
        location: {
          city: "",
          latitude: 0,
          longitude: 0,
        },
        totalSlots: 4,
        pricePerHour: undefined,
        status: StationStatus.ACTIVE,
        schedule: DEFAULT_SCHEDULE,
      });
    } catch (error) {
      toast({
        title:
          error instanceof Error ? error.message : "Failed to save station",
        variant: "destructive",
      });
    }
  };
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // When closing, reset form and step
      form.reset();
      setCurrentStep("basic");
    } else {
      // When opening, ensure we start fresh for new stations
      if (!isEditing) {
        form.reset({
          name: "",
          type: StationType.AC,
          location: {
            city: "",
            latitude: 0,
            longitude: 0,
          },
          totalSlots: 4,
          pricePerHour: undefined,
          status: StationStatus.ACTIVE,
          schedule: DEFAULT_SCHEDULE,
        });
        setCurrentStep("basic");
      }
    }
    setDialogOpen(newOpen);
  };

  const steps = ["basic", "location", "schedule"];
  const currentStepIndex = steps.indexOf(currentStep);
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === steps.length - 1;

  const handleNext = () => {
    if (!isLastStep) {
      setCurrentStep(steps[currentStepIndex + 1]);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(steps[currentStepIndex - 1]);
    }
  };

  const validateCurrentStep = async () => {
    let fieldsToValidate: string[] = [];

    switch (currentStep) {
      case "basic":
        fieldsToValidate = ["name", "type", "totalSlots", "pricePerHour"];
        break;
      case "location":
        fieldsToValidate = ["location"];
        break;
      case "schedule":
        // Schedule is optional for creation - backend creates defaults
        // Only validate if user has made changes
        if (!isEditing) {
          return true; // Skip validation for creation
        }
        fieldsToValidate = ["schedule"];
        break;
    }

    // First trigger validation for all fields
    const isValid = await form.trigger(
      fieldsToValidate as (keyof CreateStationInput)[]
    );

    // Force validation state to show errors immediately
    const errors = form.formState.errors;
    console.log("Validation errors:", errors);

    // Check each field individually to ensure validation shows
    for (const field of fieldsToValidate) {
      if (field === "pricePerHour") {
        const value = form.getValues("pricePerHour");
        if (value === undefined || value === null || !value) {
          // Explicitly set error state for price field if empty
          form.setError("pricePerHour", {
            type: "required",
            message: "Price per hour is required",
          });
        }
      }
    }

    return isValid;
  };

  const handleStepNext = async (e?: React.MouseEvent) => {
    // Prevent any form submission
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    console.log("handleStepNext called for step:", currentStep);
    const isValid = await validateCurrentStep();
    console.log("Step validation result:", isValid);

    if (isValid) {
      handleNext();
    }
  };

  // Prevent form submission on Enter key press when not on the last step
  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter" && !isLastStep) {
      e.preventDefault();
      handleStepNext();
    }
  };
  return (
    <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-[95vh] w-[95vw] max-w-5xl overflow-y-auto">
        <DialogHeader className="space-y-3 border-b pb-6">
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
              <MapPin className="text-primary h-5 w-5" />
            </div>
            {isEditing ? "Edit Station" : "Create New Station"}
          </DialogTitle>
          <DialogDescription className="text-base">
            {isEditing
              ? "Update the charging station information below. Changes will be reflected across the system."
              : "Set up a new charging station with location details and operating schedule. All fields marked with an asterisk (*) are required."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            className="space-y-8"
            onKeyDown={handleFormKeyDown}
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <Tabs
              className="w-full"
              value={currentStep}
              onValueChange={setCurrentStep}
            >
              <TabsList className="mb-8 grid w-full grid-cols-3">
                <TabsTrigger className="flex items-center gap-2" value="basic">
                  <Zap className="h-4 w-4" />
                  Basic Info
                </TabsTrigger>
                <TabsTrigger
                  className="flex items-center gap-2"
                  disabled={!isEditing && currentStepIndex < 1}
                  value="location"
                >
                  <MapPin className="h-4 w-4" />
                  Location
                </TabsTrigger>
                <TabsTrigger
                  className="flex items-center gap-2"
                  disabled={!isEditing && currentStepIndex < 2}
                  value="schedule"
                >
                  <Clock className="h-4 w-4" />
                  Schedule
                </TabsTrigger>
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
                    {/* Station Name - Full Width Row */}
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            <Building2 className="text-muted-foreground h-4 w-4" />
                            Station Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="h-11"
                              placeholder="e.g., Downtown Charging Hub"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Charging Type and Total Slots - Same Row */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Zap className="text-muted-foreground h-4 w-4" />
                              Charging Type
                            </FormLabel>
                            <FormControl>
                              <Combobox
                                emptyMessage="No charging types found."
                                placeholder="Select charging type"
                                searchPlaceholder="Search charging types..."
                                value={field.value || ""}
                                options={Object.entries(
                                  STATION_TYPE_LABELS
                                ).map(([value, label]) => ({
                                  value,
                                  label,
                                }))}
                                onValueChange={field.onChange}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="totalSlots"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Hash className="text-muted-foreground h-4 w-4" />
                              Total Charging Slots
                            </FormLabel>
                            <FormControl>
                              <Input
                                className="h-11"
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
                    </div>

                    {/* Price per Hour and Status - Same Row */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="pricePerHour"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <DollarSign className="text-muted-foreground h-4 w-4" />
                              Price per Hour (LKR)
                            </FormLabel>
                            <FormControl>
                              <Input
                                className="h-11"
                                placeholder="Enter price (required)"
                                type="text"
                                value={
                                  field.value === 0
                                    ? ""
                                    : field.value?.toString() || ""
                                }
                                onBlur={() => {
                                  field.onBlur();
                                }}
                                onChange={e => {
                                  const value = e.target.value;

                                  // Allow empty value during typing
                                  if (value === "") {
                                    field.onChange(undefined);
                                    return;
                                  }

                                  // Only allow numbers and decimal point
                                  const numericValue = value.replace(
                                    /[^0-9.]/g,
                                    ""
                                  );

                                  // Prevent multiple decimal points
                                  const parts = numericValue.split(".");
                                  const cleanValue =
                                    parts[0] +
                                    (parts.length > 1 ? "." + parts[1] : "");

                                  // Remove leading zeros unless it's a decimal
                                  const finalValue =
                                    cleanValue.replace(/^0+(?!$|\.)/g, "") ||
                                    "0";

                                  // Convert to number if valid
                                  const numberValue = parseFloat(finalValue);
                                  if (!isNaN(numberValue) && numberValue >= 0) {
                                    field.onChange(numberValue);
                                  }
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                            <p className="text-muted-foreground text-xs">
                              Enter the charging price in LKR per hour (Range: 0
                              - 10,000)
                            </p>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="text-sm font-medium">
                              Status
                            </FormLabel>
                            <FormControl>
                              <Combobox
                                emptyMessage="No statuses found."
                                placeholder="Select status"
                                searchPlaceholder="Search statuses..."
                                value={field.value || ""}
                                options={Object.entries(
                                  STATION_STATUS_LABELS
                                ).map(([value, label]) => ({
                                  value,
                                  label,
                                }))}
                                onValueChange={field.onChange}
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
                  <CardContent className="space-y-6">
                    {/* Display auto-detected city */}
                    <FormField
                      control={form.control}
                      name="location.city"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="text-sm font-medium">
                            Detected City
                          </FormLabel>
                          <FormControl>
                            <Input
                              readOnly
                              className="bg-muted h-11"
                              placeholder="City will be detected from address..."
                              value={field.value || ""}
                            />
                          </FormControl>
                          <FormDescription className="text-muted-foreground text-xs">
                            City is automatically detected from the selected
                            address
                          </FormDescription>
                        </FormItem>
                      )}
                    />

                    {/* Google Places Search */}
                    <FormField
                      control={form.control}
                      name="location.city"
                      render={() => (
                        <FormItem className="space-y-3">
                          <FormControl>
                            <GooglePlacesAutocomplete
                              disabled={isLoading}
                              placeholder="Search for your station location..."
                              value=""
                              onChange={(_address: string, placeDetails) => {
                                // Set coordinates for map
                                form.setValue(
                                  "location.latitude",
                                  placeDetails.location.latitude,
                                  {
                                    shouldValidate: true,
                                  }
                                );
                                form.setValue(
                                  "location.longitude",
                                  placeDetails.location.longitude,
                                  {
                                    shouldValidate: true,
                                  }
                                );

                                // Use the detected city from the API response
                                const detectedCity =
                                  placeDetails.detectedCity ||
                                  placeDetails.city ||
                                  placeDetails.displayName ||
                                  "Unknown";
                                form.setValue("location.city", detectedCity, {
                                  shouldValidate: true,
                                });

                                // Trigger validation for location fields
                                form.trigger([
                                  "location.city",
                                  "location.latitude",
                                  "location.longitude",
                                ]);
                              }}
                            />
                          </FormControl>
                          <FormDescription className="text-muted-foreground text-xs">
                            Search for your station location using Google
                            Places. City is automatically detected from the
                            selected place.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location.latitude"
                      render={() => (
                        <FormItem className="space-y-3">
                          <FormLabel className="text-sm font-medium">
                            Map Location
                          </FormLabel>
                          <FormDescription className="text-muted-foreground text-xs">
                            Click on the map to fine-tune the exact location for
                            your charging station
                          </FormDescription>
                          <FormControl>
                            <div className="rounded-md border">
                              <DirectMapSelector
                                disabled={isLoading}
                                showCoordinateDisplay={true}
                                defaultCenter={{
                                  lat: watchedLatitude || 6.9271,
                                  lng: watchedLongitude || 79.8612,
                                }}
                                onSelect={(lat: number, lng: number) => {
                                  form.setValue("location.latitude", lat, {
                                    shouldValidate: true,
                                  });
                                  form.setValue("location.longitude", lng, {
                                    shouldValidate: true,
                                  });
                                  // Trigger validation for location fields
                                  form.trigger([
                                    "location.latitude",
                                    "location.longitude",
                                  ]);
                                }}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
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
                  <CardContent className="space-y-4">
                    <div className="space-y-4">
                      {form.watch("schedule")?.map((daySchedule, index) => (
                        <Card
                          className="border-muted-foreground/20 bg-muted/20 hover:border-muted-foreground/40 border-2 border-dashed transition-all"
                          key={daySchedule.dayOfWeek}
                        >
                          <CardContent className="p-4">
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <h4 className="text-sm leading-none font-semibold">
                                  {DAY_OF_WEEK_LABELS[daySchedule.dayOfWeek]}
                                </h4>
                                <div className="flex items-center gap-2">
                                  <span className="text-muted-foreground text-xs font-medium">
                                    {daySchedule.isOpen ? "Open" : "Closed"}
                                  </span>
                                  <Switch
                                    checked={daySchedule.isOpen}
                                    id={`switch-${daySchedule.dayOfWeek}`}
                                    onCheckedChange={checked => {
                                      const schedule =
                                        form.getValues("schedule");
                                      if (schedule) {
                                        schedule[index].isOpen = checked;
                                        form.setValue("schedule", [
                                          ...schedule,
                                        ]);
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                              {daySchedule.isOpen && daySchedule.timeSlots && (
                                <div className="space-y-2">
                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <label className="text-muted-foreground mb-1 block text-xs font-medium">
                                        Start Time
                                      </label>
                                      <TimePicker
                                        className="h-9 text-center font-mono text-sm"
                                        value={
                                          daySchedule.timeSlots[0]?.startTime ||
                                          "00:00"
                                        }
                                        onChange={value => {
                                          const schedule =
                                            form.getValues("schedule");
                                          if (
                                            schedule &&
                                            schedule[index].timeSlots
                                          ) {
                                            schedule[
                                              index
                                            ].timeSlots![0].startTime =
                                              value || "00:00";
                                            form.setValue("schedule", [
                                              ...schedule,
                                            ]);
                                          }
                                        }}
                                      />
                                    </div>
                                    <div>
                                      <label className="text-muted-foreground mb-1 block text-xs font-medium">
                                        End Time
                                      </label>
                                      <TimePicker
                                        className="h-9 text-center font-mono text-sm"
                                        value={
                                          daySchedule.timeSlots[0]?.endTime ||
                                          "23:59"
                                        }
                                        onChange={value => {
                                          const schedule =
                                            form.getValues("schedule");
                                          if (
                                            schedule &&
                                            schedule[index].timeSlots
                                          ) {
                                            schedule[
                                              index
                                            ].timeSlots![0].endTime =
                                              value || "23:59";
                                            form.setValue("schedule", [
                                              ...schedule,
                                            ]);
                                          }
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}
                              {!daySchedule.isOpen && (
                                <div className="py-4 text-center">
                                  <div className="text-muted-foreground text-xs">
                                    Station closed on this day
                                  </div>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
            <div className="mt-6 flex justify-between border-t pt-6">
              <div>
                {!isFirstStep && (
                  <Button
                    disabled={isLoading}
                    size="lg"
                    type="button"
                    variant="outline"
                    onClick={handlePrevious}
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                )}
              </div>
              <div className="flex gap-3">
                <Button
                  disabled={isLoading}
                  size="lg"
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                {!isLastStep ? (
                  <Button
                    className="min-w-[140px]"
                    disabled={isLoading}
                    size="lg"
                    type="button"
                    onClick={handleStepNext}
                  >
                    Next
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    className="min-w-[140px]"
                    disabled={isLoading}
                    size="lg"
                    type="submit"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Zap className="mr-2 h-4 w-4" />
                        {isEditing ? "Update Station" : "Create Station"}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
