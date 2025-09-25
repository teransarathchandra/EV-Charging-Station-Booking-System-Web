"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, Clock, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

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
  Form,
  FormControl,
  FormDescription,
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
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateBooking,
  useEvOwners,
  useStations,
  bookingValidation,
} from "@/hooks";
import { createBookingSchema, type CreateBookingFormData } from "@/types";

export function BookingFormDialog() {
  const [isOpen, setIsOpen] = useState(false);

  // Get EV Owners and Stations for selection
  const { data: evOwnersResponse } = useEvOwners({ limit: 100 });
  const { data: stationsResponse } = useStations({ limit: 100 });

  const evOwners = evOwnersResponse?.data || [];
  const stations = stationsResponse?.data || [];

  const createBooking = useCreateBooking();

  const form = useForm<CreateBookingFormData>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      evOwnerId: "",
      stationId: "",
      slotNumber: 1,
      reservationDate: "",
      reservationTime: "",
      duration: 60, // Default 1 hour
      notes: "",
    },
  });

  const handleSubmit = async (data: CreateBookingFormData) => {
    // Validate business rules
    if (!bookingValidation.isWithinSevenDays(data.reservationDate)) {
      form.setError("reservationDate", {
        message: "Booking must be within 7 days from today",
      });
      return;
    }

    const reservationDateTime = new Date(
      `${data.reservationDate}T${data.reservationTime}`
    );
    const now = new Date();

    if (reservationDateTime <= now) {
      form.setError("reservationTime", {
        message: "Reservation cannot be in the past",
      });
      return;
    }

    try {
      await createBooking.mutateAsync(data);
      setIsOpen(false);
      form.reset();
    } catch (error) {
      console.error("Failed to create booking:", error);
    }
  };

  const selectedStation = stations.find(s => s.id === form.watch("stationId"));
  const maxSlots = selectedStation?.totalSlots || 1;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Booking
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New Booking</DialogTitle>
          <DialogDescription>
            Create a new charging station booking. Bookings must be within 7
            days.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-6"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <div className="grid grid-cols-2 gap-4">
              {/* EV Owner Selection */}
              <FormField
                control={form.control}
                name="evOwnerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>EV Owner</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select EV Owner" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {evOwners.map(owner => (
                          <SelectItem key={owner.id} value={owner.id}>
                            {owner.firstName} {owner.lastName} ({owner.nic})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Station Selection */}
              <FormField
                control={form.control}
                name="stationId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Charging Station</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Station" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {stations.map(station => (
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

            <div className="grid grid-cols-3 gap-4">
              {/* Slot Number */}
              <FormField
                control={form.control}
                name="slotNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slot Number</FormLabel>
                    <Select
                      value={field.value.toString()}
                      onValueChange={value => field.onChange(parseInt(value))}
                    >
                      <FormControl>
                        <SelectTrigger>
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

              {/* Reservation Date */}
              <FormField
                control={form.control}
                name="reservationDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reservation Date</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="date"
                          {...field}
                          min={new Date().toISOString().split("T")[0]}
                          max={
                            new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                              .toISOString()
                              .split("T")[0]
                          }
                        />
                        <CalendarIcon className="absolute top-3 right-3 h-4 w-4 opacity-50" />
                      </div>
                    </FormControl>
                    <FormDescription>Must be within 7 days</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reservation Time */}
              <FormField
                control={form.control}
                name="reservationTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input type="time" {...field} />
                        <Clock className="absolute top-3 right-3 h-4 w-4 opacity-50" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Duration */}
            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (minutes)</FormLabel>
                  <Select
                    value={field.value.toString()}
                    onValueChange={value => field.onChange(parseInt(value))}
                  >
                    <FormControl>
                      <SelectTrigger>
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
                  <FormDescription>Maximum 8 hours per booking</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any special requirements or notes..."
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  form.reset();
                }}
              >
                Cancel
              </Button>
              <Button disabled={createBooking.isPending} type="submit">
                {createBooking.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Create Booking"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
