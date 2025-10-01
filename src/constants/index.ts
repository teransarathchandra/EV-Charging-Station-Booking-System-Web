import {
  BookingStatus,
  EvOwnerStatus,
  StationStatus,
  StationType,
  UserRole,
} from "@/types";
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  USERS: "/users",
  EV_OWNERS: "/owners",
  STATIONS: "/stations",
  BOOKINGS: "/bookings",
  SETTINGS: "/settings",
  PROFILE: "/profile",
} as const;
export const USER_ROLE_LABELS = {
  [UserRole.BACKOFFICE]: "Backoffice Staff",
  [UserRole.STATION_OPERATOR]: "Station Operator",
} as const;

export const USER_STATUS_CONFIG = {
  ACTIVE: {
    label: "Active",
    color: "green",
    variant: "success" as const,
  },
  INACTIVE: {
    label: "Inactive",
    color: "gray",
    variant: "secondary" as const,
  },
} as const;

export const STATION_TYPE_LABELS = {
  [StationType.AC]: "AC Charging",
  [StationType.DC]: "DC Fast Charging",
} as const;

export const EV_OWNER_STATUS_CONFIG = {
  [EvOwnerStatus.ACTIVE]: {
    label: "Active",
    color: "green",
    variant: "default" as const,
  },
  [EvOwnerStatus.INACTIVE]: {
    label: "Inactive",
    color: "gray",
    variant: "secondary" as const,
  },
  [EvOwnerStatus.DEACTIVATED]: {
    label: "Deactivated",
    color: "red",
    variant: "destructive" as const,
  },
  [EvOwnerStatus.REACTIVATED]: {
    label: "Reactivated",
    color: "blue",
    variant: "default" as const,
  },
} as const;

export const EV_OWNER_STATUS_FILTERS = [
  { label: "Active", value: EvOwnerStatus.ACTIVE },
  { label: "Inactive", value: EvOwnerStatus.INACTIVE },
  { label: "Deactivated", value: EvOwnerStatus.DEACTIVATED },
  { label: "Reactivated", value: EvOwnerStatus.REACTIVATED },
] as const;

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
} as const;
export const BOOKING_STATUS_CONFIG = {
  [BookingStatus.PENDING]: {
    label: "Pending",
    color: "yellow",
    variant: "warning" as const,
  },
  [BookingStatus.APPROVED]: {
    label: "Approved",
    color: "blue",
    variant: "default" as const,
  },
  [BookingStatus.REJECTED]: {
    label: "Rejected",
    color: "red",
    variant: "destructive" as const,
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
export const BUSINESS_RULES = {
  BOOKING_ADVANCE_DAYS: 7,
  BOOKING_MODIFICATION_HOURS: 12,
  DEFAULT_BOOKING_DURATION: 2,
  MAX_BOOKING_DURATION: 8,
  PAGINATION_SIZE: 10,
  MAX_PAGINATION_SIZE: 100,
} as const;
export const TIME_FORMATS = {
  DATE: "yyyy-MM-dd",
  TIME: "HH:mm",
  DATETIME: "yyyy-MM-dd HH:mm",
  DISPLAY_DATE: "MMM dd, yyyy",
  DISPLAY_DATETIME: "MMM dd, yyyy HH:mm",
} as const;
export const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday", short: "Sun" },
  { value: 1, label: "Monday", short: "Mon" },
  { value: 2, label: "Tuesday", short: "Tue" },
  { value: 3, label: "Wednesday", short: "Wed" },
  { value: 4, label: "Thursday", short: "Thu" },
  { value: 5, label: "Friday", short: "Fri" },
  { value: 6, label: "Saturday", short: "Sat" },
] as const;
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
export const STORAGE_KEYS = {
  AUTH_TOKEN: "ev_auth_token",
  USER: "ev_user",
  THEME: "ev_theme",
} as const;

export const HTTP_METHODS = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  DELETE: "DELETE",
  PATCH: "PATCH",
} as const;

export const REQUEST_SOURCES = {
  FRONTEND_API: "frontend-api",
  BACKEND_API: "backend-api",
} as const;

export const HEADERS = {
  CONTENT_TYPE: "Content-Type",
  ACCEPT: "Accept",
  AUTHORIZATION: "Authorization",
  X_REQUEST_SOURCE: "X-Request-Source",
} as const;

export const NETWORK_CONFIG = {
  RETRY_ATTEMPTS: 3,
  DEFAULT_TIMEOUT: 5000,
  BASE64_PADDING_FACTOR: 4,
} as const;

export const LOG_LEVELS = {
  ERROR: "Error",
  WARN: "Warn",
  INFO: "Info",
  DEBUG: "Debug",
} as const;

export const TABLE_ALIGNMENT = {
  LEFT: "text-left",
  CENTER: "text-center",
  RIGHT: "text-right",
} as const;
