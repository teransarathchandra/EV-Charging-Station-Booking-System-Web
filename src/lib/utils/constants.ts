/**
 * Shared constants for utility functions
 */

export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-()]+$/,
  NIC: /^(?:\d{9}[vVxX]|\d{12})$/, // Sri Lankan NIC format
} as const;

export const DATE_FORMATS = {
  SHORT: "MM/dd/yyyy",
  LONG: "MMMM dd, yyyy",
  ISO: "yyyy-MM-dd",
} as const;

export const TIMEOUTS = {
  SHORT: 3000,
  MEDIUM: 5000,
  LONG: 10000,
} as const;
