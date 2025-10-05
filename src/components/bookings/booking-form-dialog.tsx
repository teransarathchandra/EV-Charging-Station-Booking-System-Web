"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CalendarIcon,
  Clock,
  Loader2,
  Plus,
  Car,
  MapPin,
  Hash,
  Timer,
  FileText,
  Calendar,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { DatePicker, TimePicker } from "@/components/ui/date-time-picker";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateBooking,
  useEvOwners,
  useStations,
  bookingValidation,
} from "@/hooks";
import { useToast } from "@/hooks/use-toast";
import {
  createBookingFormSchema,
  type CreateBookingFormUIData,
  type EvOwner,
  type ChargingStation,
} from "@/types";

export function BookingFormDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const { data: evOwnersResponse } = useEvOwners({ limit: 100 });
  const { data: stationsResponse } = useStations({ limit: 100 });
  const evOwners = evOwnersResponse?.data || [];
  const stations = stationsResponse?.data || [];
  const createBooking = useCreateBooking();

  const form = useForm<CreateBookingFormUIData>({
    resolver: zodResolver(createBookingFormSchema),
    defaultValues: {
      evOwnerNIC: "",
      chargingStationId: "",
      slotNumber: 1,
      reservationDate: "",
      reservationTime: "",
      duration: 60,
      notes: "",
    },
  });

  const handleSubmit = async (data: CreateBookingFormUIData) => {
    if (!bookingValidation.isWithinSevenDays(data.reservationDate)) {
      form.setError("reservationDate", {
        message: "Booking must be within 7 days from today",
      });
      return;
    }

    if (
      !bookingValidation.isNotInPast(data.reservationDate, data.reservationTime)
    ) {
      form.setError("reservationTime", {
        message: "Reservation cannot be in the past",
      });
      return;
    }

    try {
      const reservationDateTime = new Date(
        `${data.reservationDate}T${data.reservationTime}`
      );

      const bookingData = {
        evOwnerNIC: data.evOwnerNIC,
        chargingStationId: data.chargingStationId,
        reservationDateTime: reservationDateTime.toISOString(),
      };

      await createBooking.mutateAsync(bookingData);
      toast({
        title: "Success",
        description: "Booking created successfully",
        variant: "success",
      });
      setIsOpen(false);
      form.reset();
    } catch (error) {
      console.error("Failed to create booking:", error);

      let errorMessage = "Failed to create booking";
      let errorTitle = "Error";

      if (error && typeof error === "object" && "message" in error) {
        const message = error.message as string;
        const errorStatus =
          "status" in error ? (error as { status?: number }).status : undefined;

        if (message.includes("Booking.ActiveBookingExists")) {
          errorTitle = "Active Booking Exists";
          errorMessage =
            "You already have an active booking. Please complete or cancel your existing booking before creating a new one.";
        } else if (message.includes("Booking.TooFarInAdvance")) {
          errorTitle = "Booking Too Far in Advance";
          errorMessage = "Bookings can only be made up to 7 days in advance.";
        } else if (message.includes("Booking.InThePast")) {
          errorTitle = "Invalid Booking Date";
          errorMessage = "Cannot create a booking for a past date and time.";
        } else if (message.includes("ChargingStation.NotFound")) {
          errorTitle = "Station Not Available";
          errorMessage = "The selected charging station is not available.";
        } else if (message.includes("EVOwner.NotFound")) {
          errorTitle = "EV Owner Not Found";
          errorMessage = "EV Owner not found. Please check the selected owner.";
        } else if (message.includes("TimeSlot.NotAvailable")) {
          errorTitle = "Time Slot Unavailable";
          errorMessage =
            "The selected time slot is no longer available. Please choose a different time.";
        } else if (message.includes("Station.Inactive")) {
          errorTitle = "Station Inactive";
          errorMessage =
            "The selected charging station is currently inactive. Please choose a different station.";
        } else if (errorStatus === 500) {
          errorTitle = "Server Error";
          errorMessage =
            "An internal server error occurred. Please try again later or contact support if the problem persists.";
        } else if (errorStatus === 400) {
          errorTitle = "Invalid Request";
          errorMessage =
            message || "Please check your booking details and try again.";
        } else {
          errorMessage =
            message ||
            "An unexpected error occurred while creating the booking.";
        }
      } else {
        errorMessage =
          "An unexpected error occurred while creating the booking. Please try again.";
      }

      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const selectedStation = stations.find(
    (s: ChargingStation) => s.id === form.watch("chargingStationId")
  );
  const maxSlots = selectedStation?.totalSlots || 1;
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Booking
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] w-[95vw] max-w-2xl overflow-y-auto">
        <DialogHeader className="space-y-3 border-b pb-6">
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
              <Calendar className="text-primary h-5 w-5" />
            </div>
            Create New Booking
          </DialogTitle>
          <DialogDescription className="text-base">
            Create a new charging station booking. Reservations must be made
            within 7 days and can be modified up to 12 hours before the
            scheduled time.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            className="space-y-6"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {}
              <FormField
                control={form.control}
                name="evOwnerNIC"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="flex items-center gap-2 text-sm font-medium">
                      <Car className="text-muted-foreground h-4 w-4" />
                      EV Owner
                    </FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Select EV Owner" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {evOwners.map((owner: EvOwner) => (
                          <SelectItem key={owner.nic} value={owner.nic}>
                            {owner.firstName} {owner.lastName} ({owner.nic})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {}
              <FormField
                control={form.control}
                name="chargingStationId"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="flex items-center gap-2 text-sm font-medium">
                      <MapPin className="text-muted-foreground h-4 w-4" />
                      Charging Station
                    </FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Select Station" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {stations.map((station: ChargingStation) => (
                          <SelectItem key={station.id} value={station.id!}>
                            {station.name} - {station.location.city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {}
              <FormField
                control={form.control}
                name="slotNumber"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="flex items-center gap-2 text-sm font-medium">
                      <Hash className="text-muted-foreground h-4 w-4" />
                      Slot Number
                    </FormLabel>
                    <Select
                      value={field.value.toString()}
                      onValueChange={value => field.onChange(parseInt(value))}
                    >
                      <FormControl>
                        <SelectTrigger className="h-11">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Array.from({ length: maxSlots }, (_, i) => i + 1).map(
                          slot => (
                            <SelectItem key={slot} value={slot.toString()}>
                              Slot {slot}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {}
              <FormField
                control={form.control}
                name="reservationDate"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="flex items-center gap-2 text-sm font-medium">
                      <CalendarIcon className="text-muted-foreground h-4 w-4" />
                      Reservation Date
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <DatePicker
                          className="z-50"
                          placeholder="Select date"
                          value={
                            field.value ? new Date(field.value) : undefined
                          }
                          onChange={date =>
                            field.onChange(date?.toISOString().split("T")[0])
                          }
                        />
                      </div>
                    </FormControl>
                    <FormDescription className="text-xs">
                      Must be within 7 days
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {}
              <FormField
                control={form.control}
                name="reservationTime"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="flex items-center gap-2 text-sm font-medium">
                      <Clock className="text-muted-foreground h-4 w-4" />
                      Time
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <TimePicker
                          className="z-50"
                          placeholder="Select time"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {}
            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="flex items-center gap-2 text-sm font-medium">
                    <Timer className="text-muted-foreground h-4 w-4" />
                    Duration (minutes)
                  </FormLabel>
                  <Select
                    value={field.value.toString()}
                    onValueChange={value => field.onChange(parseInt(value))}
                  >
                    <FormControl>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="90">1.5 hours</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                      <SelectItem value="180">3 hours</SelectItem>
                      <SelectItem value="240">4 hours</SelectItem>
                      <SelectItem value="360">6 hours</SelectItem>
                      <SelectItem value="480">8 hours</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription className="text-xs">
                    Maximum 8 hours per booking
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="flex items-center gap-2 text-sm font-medium">
                    <FileText className="text-muted-foreground h-4 w-4" />
                    Notes (Optional)
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      className="min-h-[80px]"
                      placeholder="Any special requirements or notes..."
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="mt-6 flex justify-end gap-3 border-t pt-6">
              <Button
                size="lg"
                type="button"
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  form.reset();
                }}
              >
                Cancel
              </Button>
              <Button
                className="min-w-[140px]"
                disabled={createBooking.isPending}
                size="lg"
                type="submit"
              >
                {createBooking.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Calendar className="mr-2 h-4 w-4" />
                    Create Booking
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
