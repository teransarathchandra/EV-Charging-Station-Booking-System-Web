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
