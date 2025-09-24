import { BookingStatus, StationStatus, StationType, UserRole } from "@/types";

/**
 * Application routes
 */
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  EV_OWNERS: "/owners",
  STATIONS: "/stations",
  BOOKINGS: "/bookings",
  SETTINGS: "/settings",
  PROFILE: "/profile",
} as const;

/**
 * User role display names
 */
export const USER_ROLE_LABELS = {
  [UserRole.BACKOFFICE]: "Backoffice Staff",
  [UserRole.STATION_OPERATOR]: "Station Operator",
} as const;

/**
 * Station type display names
 */
export const STATION_TYPE_LABELS = {
  [StationType.AC]: "AC Charging",
  [StationType.DC]: "DC Fast Charging",
} as const;

/**
 * Station status display names and colors
 */
export const STATION_STATUS_CONFIG = {
  [StationStatus.ACTIVE]: {
    label: "Active",
    color: "green",
    variant: "default" as const,
  },
  [StationStatus.INACTIVE]: {
    label: "Inactive",
    color: "gray",
    variant: "secondary" as const,
  },
  [StationStatus.MAINTENANCE]: {
    label: "Maintenance",
    color: "yellow",
    variant: "warning" as const,
  },
  [StationStatus.DEACTIVATED]: {
    label: "Deactivated",
    color: "red",
    variant: "destructive" as const,
  },
} as const;

/**
 * Booking status display names and colors
 */
export const BOOKING_STATUS_CONFIG = {
  [BookingStatus.PENDING]: {
    label: "Pending",
    color: "yellow",
    variant: "warning" as const,
  },
  [BookingStatus.CONFIRMED]: {
    label: "Confirmed",
    color: "blue",
    variant: "default" as const,
  },
  [BookingStatus.IN_PROGRESS]: {
    label: "In Progress",
    color: "orange",
    variant: "warning" as const,
  },
  [BookingStatus.COMPLETED]: {
    label: "Completed",
    color: "green",
    variant: "default" as const,
  },
  [BookingStatus.CANCELLED]: {
    label: "Cancelled",
    color: "red",
    variant: "destructive" as const,
  },
  [BookingStatus.NO_SHOW]: {
    label: "No Show",
    color: "gray",
    variant: "secondary" as const,
  },
} as const;

/**
 * Business rules constants
 */
export const BUSINESS_RULES = {
  BOOKING_ADVANCE_DAYS: 7, // Maximum days in advance to book
  BOOKING_MODIFICATION_HOURS: 12, // Minimum hours before booking to modify/cancel
  DEFAULT_BOOKING_DURATION: 2, // Default booking duration in hours
  MAX_BOOKING_DURATION: 8, // Maximum booking duration in hours
  PAGINATION_SIZE: 10, // Default pagination size
  MAX_PAGINATION_SIZE: 100, // Maximum allowed pagination size
} as const;

/**
 * Time constants
 */
export const TIME_FORMATS = {
  DATE: "yyyy-MM-dd",
  TIME: "HH:mm",
  DATETIME: "yyyy-MM-dd HH:mm",
  DISPLAY_DATE: "MMM dd, yyyy",
  DISPLAY_DATETIME: "MMM dd, yyyy HH:mm",
} as const;

/**
 * Days of the week for station schedules
 */
export const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday", short: "Sun" },
  { value: 1, label: "Monday", short: "Mon" },
  { value: 2, label: "Tuesday", short: "Tue" },
  { value: 3, label: "Wednesday", short: "Wed" },
  { value: 4, label: "Thursday", short: "Thu" },
  { value: 5, label: "Friday", short: "Fri" },
  { value: 6, label: "Saturday", short: "Sat" },
] as const;

/**
 * API endpoints (for mock API)
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },
  USERS: "/users",
  EV_OWNERS: "/ev-owners",
  STATIONS: "/stations",
  BOOKINGS: "/bookings",
  DASHBOARD: "/dashboard",
} as const;

/**
 * Local storage keys
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: "ev_auth_token",
  USER: "ev_user",
  THEME: "ev_theme",
} as const;
