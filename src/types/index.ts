import {
  UserRole,
  UserStatus,
  EvOwnerStatus,
  StationType,
  StationStatus,
  BookingStatus,
} from "./enums";

// Re-export all enums
export {
  UserRole,
  UserStatus,
  EvOwnerStatus,
  StationType,
  StationStatus,
  BookingStatus,
};

/**
 * Base user interface
 */
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * EV Owner interface
 */
export interface EvOwner {
  id: string;
  nic: string; // Primary key - National Identity Card
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: EvOwnerStatus;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Charging Station interface - moved to station.ts
 */

/**
 * Booking interface
 */
export interface Booking {
  id: string;
  evOwnerId: string;
  evOwnerName: string;
  evOwnerNic: string;
  stationId: string;
  stationName: string;
  stationLocation: string;
  slotNumber: number;
  reservationDate: string; // ISO date string
  reservationTime: string; // HH:mm format
  duration: number; // minutes
  status: BookingStatus;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  qrCode?: string; // For approved bookings
  notes?: string;
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  success: boolean;
  message?: string;
}

/**
 * API Error response
 */
export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

/**
 * Form state type
 */
export interface FormState<T> {
  data: T;
  errors: Partial<Record<keyof T, string>>;
  isSubmitting: boolean;
  isDirty: boolean;
}

/**
 * Filter and search parameters
 */
export interface FilterParams {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Re-export types from other files
export * from "./auth";
export * from "./ev-owner";
export * from "./station";
export * from "./booking";
export * from "./table";
