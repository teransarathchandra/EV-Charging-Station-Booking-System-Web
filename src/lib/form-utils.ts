import { type ZodError, type ZodIssue } from "zod";

/**
 * Format Zod validation errors into user-friendly messages
 */
export function formatZodError(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  error.issues.forEach((issue: ZodIssue) => {
    const path = issue.path.join(".");
    if (path) {
      fieldErrors[path] = issue.message;
    }
  });

  return fieldErrors;
}

/**
 * Extract first error message from Zod error
 */
export function getFirstZodErrorMessage(error: ZodError): string {
  return error.issues[0]?.message || "Validation failed";
}

/**
 * Check if a date is within the booking window (7 days from now)
 */
export function isWithinBookingWindow(date: Date): boolean {
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  return date > now && date <= sevenDaysFromNow;
}

/**
 * Check if a booking can be modified (≥12 hours before start time)
 */
export function canModifyBooking(startDateTime: Date): boolean {
  const now = new Date();
  const twelveHoursFromNow = new Date(now.getTime() + 12 * 60 * 60 * 1000);
  return startDateTime >= twelveHoursFromNow;
}

/**
 * Calculate duration in minutes between two dates
 */
export function calculateDurationMinutes(
  startDate: Date,
  endDate: Date
): number {
  return Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60));
}

/**
 * Format duration in minutes to human-readable format
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} minutes`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hour${hours > 1 ? "s" : ""}`;
  }

  return `${hours} hour${hours > 1 ? "s" : ""} and ${remainingMinutes} minutes`;
}

/**
 * Validate Sri Lankan NIC number
 */
export function isValidNIC(nic: string): boolean {
  const nicRegex = /^(?:\d{9}[vVxX]|\d{12})$/;
  return nicRegex.test(nic.trim());
}

/**
 * Format NIC to uppercase
 */
export function formatNIC(nic: string): string {
  return nic.trim().toUpperCase();
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validate phone number format
 */
export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^[+]?[\d\s\-\(\)]+$/;
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, "");
  return (
    phoneRegex.test(phone) && cleanPhone.length >= 10 && cleanPhone.length <= 15
  );
}

/**
 * Check if coordinates are valid (latitude, longitude)
 */
export function isValidCoordinates(
  latitude: number,
  longitude: number
): boolean {
  return (
    latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180
  );
}

/**
 * Check if time string is in valid HH:MM format
 */
export function isValidTimeFormat(time: string): boolean {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
}

/**
 * Check if end time is after start time
 */
export function isEndTimeAfterStartTime(
  startTime: string,
  endTime: string
): boolean {
  if (!isValidTimeFormat(startTime) || !isValidTimeFormat(endTime)) {
    return false;
  }

  const start = new Date(`1970-01-01T${startTime}:00`);
  const end = new Date(`1970-01-01T${endTime}:00`);

  return end > start;
}

/**
 * Format API error messages for display
 */
export function formatApiError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  // Handle API error responses
  if (error && typeof error === "object" && "message" in error) {
    return (error as { message: string }).message;
  }

  return "An unexpected error occurred";
}

/**
 * Debounce function for search inputs
 */
export function debounce<T extends (...args: Parameters<T>) => void>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}
