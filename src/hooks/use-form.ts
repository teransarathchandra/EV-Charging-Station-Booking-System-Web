import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  createEvOwnerSchema,
  updateEvOwnerSchema,
  createStationSchema,
  updateStationSchema,
  createBookingSchema,
  updateBookingSchema,
} from "@/lib/validations";
import { loginSchema } from "@/lib/validations/auth";
import { StationType } from "@/types/enums";
export function useCreateEvOwnerForm() {
  return useForm({
    resolver: zodResolver(createEvOwnerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
      nic: "",
    },
  });
}
export function useUpdateEvOwnerForm() {
  return useForm({
    resolver: zodResolver(updateEvOwnerSchema),
    defaultValues: {
      id: "",
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      nic: "",
      status: "ACTIVE" as const,
    },
  });
}
export function useCreateStationForm() {
  return useForm({
    resolver: zodResolver(createStationSchema),
    defaultValues: {
      name: "",
      location: {
        address: "",
        city: "",
        coordinates: { latitude: 0, longitude: 0 },
      },
      type: StationType.AC,
      totalSlots: 1,
      pricePerHour: 250,
      amenities: [],
    },
  });
}
export function useUpdateStationForm() {
  return useForm({
    resolver: zodResolver(updateStationSchema),
    defaultValues: {
      id: "",
      name: "",
      location: {
        address: "",
        city: "",
        coordinates: { latitude: 0, longitude: 0 },
      },
      type: StationType.AC,
      totalSlots: 1,
      pricePerHour: 0,
      amenities: [],
      status: "ACTIVE" as const,
    },
  });
}
export function useCreateBookingForm() {
  return useForm({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      evOwnerId: "",
      stationId: "",
      startDateTime: new Date(),
      endDateTime: new Date(),
      duration: 60,
    },
  });
}
export function useUpdateBookingForm() {
  return useForm({
    resolver: zodResolver(updateBookingSchema),
    defaultValues: {
      id: "",
      evOwnerId: "",
      stationId: "",
      startDateTime: new Date(),
      endDateTime: new Date(),
      duration: 60,
      status: "Pending" as const,
    },
  });
}
export function useLoginForm() {
  return useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
}
