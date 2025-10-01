import {
  UserRole,
  UserStatus,
  EvOwnerStatus,
  StationType,
  StationStatus,
  BookingStatus,
} from "./enums";
export {
  UserRole,
  UserStatus,
  EvOwnerStatus,
  StationType,
  StationStatus,
  BookingStatus,
};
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
export interface EvOwnerApiResponse {
  NIC: string;
  FirstName: string;
  LastName: string;
  Email: string;
  PhoneNumber: string;
  IsActive: boolean;
  CreatedDate: string;
  DeactivatedDate?: string;
  DeactivatedBy?: string;
  FullName: string;
  IsProfileComplete: boolean;
}

// Frontend-expected structure (for compatibility)
export interface EvOwner {
  id: string;
  nic: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string; // Frontend expects this
  PhoneNumber: string;
  status: EvOwnerStatus;
  IsActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export interface Booking {
  id: string;
  evOwnerId: string;
  evOwnerName: string;
  evOwnerNic: string;
  stationId: string;
  stationName: string;
  stationLocation: string;
  slotNumber: number;
  reservationDate: string;
  reservationTime: string;
  duration: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  qrCode?: string;
  notes?: string;
}
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}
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
export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}
export interface FormState<T> {
  data: T;
  errors: Partial<Record<keyof T, string>>;
  isSubmitting: boolean;
  isDirty: boolean;
}
export interface FilterParams {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
export * from "./auth";
export * from "./booking";
export * from "./ev-owner";
export * from "./network-monitoring";
export * from "./station";
export * from "./table";
