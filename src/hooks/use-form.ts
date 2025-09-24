import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";

import {
  createEvOwnerSchema,
  updateEvOwnerSchema,
  createStationSchema,
  updateStationSchema,
  createBookingSchema,
  updateBookingSchema,
  loginSchema,
} from "@/lib/validations";

// EV Owner form hooks
export function useCreateEvOwnerForm() {
  return useForm({
    resolver: zodResolver(createEvOwnerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      nic: "",
    },
  });
}

export function useUpdateEvOwnerForm() {
  return useForm({
    resolver: zodResolver(updateEvOwnerSchema),
    defaultValues: {
      id: "",
      name: "",
      email: "",
      phone: "",
      address: "",
      nic: "",
      status: "ACTIVE" as const,
    },
  });
}

// Station form hooks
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
      type: "AC" as const,
      totalSlots: 1,
      pricePerHour: 0,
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
      type: "AC" as const,
      totalSlots: 1,
      pricePerHour: 0,
      amenities: [],
      status: "ACTIVE" as const,
    },
  });
}

// Booking form hooks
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
      status: "PENDING" as const,
    },
  });
}

// Auth form hooks
export function useLoginForm() {
  return useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  });
}

// Hook for form state with loading and error handling
export function useFormState() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccess(null);
  }, []);

  const handleError = useCallback((errorMessage: string) => {
    setError(errorMessage);
    setSuccess(null);
    setIsLoading(false);
  }, []);

  const handleSuccess = useCallback((successMessage?: string) => {
    setSuccess(successMessage || "Operation completed successfully");
    setError(null);
    setIsLoading(false);
  }, []);

  const startLoading = useCallback(() => {
    setIsLoading(true);
    clearMessages();
  }, [clearMessages]);

  return {
    isLoading,
    error,
    success,
    setIsLoading,
    setError,
    setSuccess,
    clearMessages,
    handleError,
    handleSuccess,
    startLoading,
  };
}
