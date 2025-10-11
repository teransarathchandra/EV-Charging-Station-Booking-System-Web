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
    color: "green",
    variant: "success" as const,
  },
  [BookingStatus.CANCELLED]: {
    label: "Cancelled",
    color: "red",
    variant: "destructive" as const,
  },
  [BookingStatus.COMPLETED]: {
    label: "Completed",
    color: "blue",
    variant: "default" as const,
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

export const SCHEDULE_CONFIG = {
  DISPLAY: {
    MAX_SLOTS_PREVIEW: 3,
    SHOW_DURATION: true,
    MERGE_CONSECUTIVE: true,
    FULL_DAY_LABELS: ["24/7", "All Day"],
  },
  TIME_FORMAT: {
    HOUR_12: false,
    SHOW_SECONDS: false,
    SEPARATOR: " - ",
  },
  SLOT_GROUPING: {
    MERGE_TOLERANCE_MINUTES: 0,
    MIN_DISPLAY_DURATION_MINUTES: 30,
  },
} as const;

export const DAY_NAME_MAPPING = {
  Sunday: "SUNDAY",
  Monday: "MONDAY",
  Tuesday: "TUESDAY",
  Wednesday: "WEDNESDAY",
  Thursday: "THURSDAY",
  Friday: "FRIDAY",
  Saturday: "SATURDAY",
} as const;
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

export const HIGHLIGHT_CONFIG = {
  COLORS: {
    PRIMARY: {
      bg: "bg-warning-200/90",
      text: "text-warning-900",
      border: "border-warning-300",
      dark: {
        bg: "dark:bg-warning-300/20",
        text: "dark:text-warning-100",
        border: "dark:border-warning-400/30",
      },
    },
    SECONDARY: {
      bg: "bg-brand-100/60",
      text: "text-brand-800",
      border: "border-brand-200",
      dark: {
        bg: "dark:bg-brand-400/10",
        text: "dark:text-brand-200",
        border: "dark:border-brand-500/20",
      },
    },
    ACCENT: {
      bg: "bg-emerald-100/70",
      text: "text-emerald-800",
      border: "border-emerald-200",
      dark: {
        bg: "dark:bg-emerald-400/15",
        text: "dark:text-emerald-200",
        border: "dark:border-emerald-500/25",
      },
    },
  },
  ANIMATIONS: {
    FADE_IN: "animate-in fade-in duration-300",
    SLIDE_IN: "animate-in slide-in-from-bottom-1 duration-200",
    GLOW: "animate-pulse duration-1000",
    NONE: "",
  },
  STYLES: {
    BASE: "inline-block rounded-sm px-0.5 transition-all duration-200 ease-in-out",
    WITH_BORDER: "border",
    HIGHLIGHTED: "font-medium",
    HOVER: "hover:scale-105 hover:shadow-sm cursor-default",
  },
  SETTINGS: {
    MAX_HIGHLIGHTS_PER_TEXT: 100,
    MIN_SEARCH_LENGTH: 1,
    CASE_SENSITIVE: false,
    WORD_BOUNDARIES: false,
    ANIMATION_DELAY_MS: 50,
    DEBOUNCE_MS: 150,
  },
} as const;

export const HIGHLIGHT_TYPES = {
  PRIMARY: "primary",
  SECONDARY: "secondary",
  ACCENT: "accent",
} as const;

export type HighlightType =
  (typeof HIGHLIGHT_TYPES)[keyof typeof HIGHLIGHT_TYPES];

// Station Action Labels
export const STATION_ACTION_LABELS = {
  VIEW_DETAILS: "View Details",
  EDIT: "Edit",
  MANAGE_SCHEDULE: "Manage Schedule",
  TOGGLE_STATUS: "Toggle Status",
  ACTIVATE: "Activate",
  DEACTIVATE: "Deactivate",
} as const;

// Dialog Messages
export const STATION_DIALOG_MESSAGES = {
  VIEW_DETAILS_DESCRIPTION:
    "View comprehensive information about this charging station including location, schedule, and operational details.",
  STATUS_TOGGLE_WARNING:
    "This action will prevent new bookings. Ensure there are no active charging sessions before proceeding.",
  ACTIVATE_DESCRIPTION:
    "This will mark the station as active and allow new bookings to be made.",
  DEACTIVATE_DESCRIPTION:
    "This will mark the station as inactive and prevent new bookings. Existing bookings will remain unchanged.",
  MAINTENANCE_ACTIVATE_DESCRIPTION:
    "This will mark the station as active and allow new bookings to be made after maintenance completion.",
} as const;

// Maps Widget Configuration
export const MAPS_WIDGET_CONFIG = {
  TITLE: "Active Stations Map",
  DESCRIPTION: "Real-time locations of all active charging stations",
  HEIGHT: "400px",
  MIN_HEIGHT: "350px",
  CONTAINER_CLASS: "maps-widget-container",
  MARKER_COLORS: {
    AC: "#10b981", // green for AC stations
    DC: "#3b82f6", // blue for DC stations
  },
  MARKER_ICONS: {
    AC: "⚡",
    DC: "🔋",
  },
  REFRESH_INTERVAL: 300000, // 5 minutes in milliseconds
  MAX_STATIONS_DISPLAY: 100,
  ZOOM_LEVELS: {
    DEFAULT: 12,
    FOCUSED: 15,
    OVERVIEW: 10,
  },
} as const;
