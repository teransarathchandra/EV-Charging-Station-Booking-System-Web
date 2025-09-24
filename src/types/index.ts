/**
 * User roles in the EV Charging Station system
 */
export enum UserRole {
  BACKOFFICE = "backoffice",
  STATION_OPERATOR = "station_operator",
}

/**
 * User account status
 */
export enum UserStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
}

/**
 * EV Owner account status
 */
export enum EvOwnerStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  DEACTIVATED = "deactivated",
  REACTIVATED = "reactivated",
}

/**
 * Charging station types
 */
export enum StationType {
  AC = "ac",
  DC = "dc",
}

/**
 * Charging station status
 */
export enum StationStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  MAINTENANCE = "maintenance",
  DEACTIVATED = "deactivated",
}

/**
 * Booking status enum
 */
export enum BookingStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  NO_SHOW = "no_show",
}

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
 * Charging Station interface
 */
export interface ChargingStation {
  id: string;
  name: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  type: StationType;
  totalSlots: number;
  availableSlots: number;
  status: StationStatus;
  operatorId?: string; // Station Operator assigned to this station
  schedule: {
    openTime: string; // HH:mm format
    closeTime: string; // HH:mm format
    operatingDays: number[]; // 0-6 (Sunday-Saturday)
  };
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Booking interface
 */
export interface Booking {
  id: string;
  evOwnerId: string;
  stationId: string;
  startTime: Date;
  endTime: Date;
  status: BookingStatus;
  qrCode?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  // Populated fields for display
  evOwner?: EvOwner;
  station?: ChargingStation;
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
