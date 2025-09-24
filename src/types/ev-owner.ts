import { z } from "zod";

import { EvOwnerStatus } from "./enums";

/**
 * Sri Lankan NIC validation
 * Supports both old format (9 digits + V/X) and new format (12 digits)
 */
const nicRegex = /^(?:\d{9}[VvXx]|\d{12})$/;

/**
 * Sri Lankan phone number validation (+94xxxxxxxxx or 0xxxxxxxxx)
 */
const phoneRegex = /^(?:\+94|0)[0-9]{9}$/;

/**
 * EV Owner creation schema
 */
export const createEvOwnerSchema = z.object({
  nic: z
    .string()
    .min(1, "NIC is required")
    .regex(
      nicRegex,
      "Invalid NIC format. Must be 9 digits followed by V/X or 12 digits"
    )
    .transform(val => val.toUpperCase()),
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must not exceed 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "First name can only contain letters and spaces"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must not exceed 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "Last name can only contain letters and spaces"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address")
    .max(100, "Email must not exceed 100 characters"),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(
      phoneRegex,
      "Invalid phone number format. Use +94XXXXXXXXX or 0XXXXXXXXX"
    ),
});

/**
 * EV Owner update schema (all fields optional except id)
 */
export const updateEvOwnerSchema = createEvOwnerSchema.partial().extend({
  id: z.string().min(1, "ID is required"),
});

/**
 * EV Owner status change schema
 */
export const changeEvOwnerStatusSchema = z.object({
  id: z.string().min(1, "ID is required"),
  status: z.nativeEnum(EvOwnerStatus),
  reason: z.string().optional(),
});

/**
 * EV Owner search/filter schema
 */
export const evOwnerSearchSchema = z.object({
  search: z.string().optional(),
  status: z.nativeEnum(EvOwnerStatus).optional(),
  page: z.number().min(1).optional(),
  limit: z.number().min(1).max(100).optional(),
  sortBy: z
    .enum(["firstName", "lastName", "email", "nic", "createdAt", "updatedAt"])
    .optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

/**
 * Type exports for use in components
 */
export type CreateEvOwnerInput = z.infer<typeof createEvOwnerSchema>;
export type UpdateEvOwnerInput = z.infer<typeof updateEvOwnerSchema>;
export type ChangeEvOwnerStatusInput = z.infer<
  typeof changeEvOwnerStatusSchema
>;
export type EvOwnerSearchParams = z.infer<typeof evOwnerSearchSchema>;

/**
 * Utility function to validate NIC
 */
export function validateNIC(nic: string): boolean {
  return nicRegex.test(nic.toUpperCase());
}

/**
 * Utility function to validate Sri Lankan phone number
 */
export function validatePhone(phone: string): boolean {
  return phoneRegex.test(phone);
}

/**
 * Utility function to format phone number for display
 */
export function formatPhoneNumber(phone: string): string {
  // Convert 0xxxxxxxxx to +94xxxxxxxxx format for display
  if (phone.startsWith("0")) {
    return `+94${phone.slice(1)}`;
  }
  return phone;
}

/**
 * Utility function to get status badge variant
 */
export function getEvOwnerStatusVariant(
  status: EvOwnerStatus
): "default" | "secondary" | "destructive" | "outline" | "success" {
  switch (status) {
    case EvOwnerStatus.ACTIVE:
    case EvOwnerStatus.REACTIVATED:
      return "success"; // Changed from "default" to "success" for green color
    case EvOwnerStatus.INACTIVE:
      return "secondary";
    case EvOwnerStatus.DEACTIVATED:
      return "destructive";
    default:
      return "outline";
  }
}

/**
 * Utility function to get status display text
 */
export function getEvOwnerStatusText(status: EvOwnerStatus): string {
  switch (status) {
    case EvOwnerStatus.ACTIVE:
      return "Active";
    case EvOwnerStatus.INACTIVE:
      return "Inactive";
    case EvOwnerStatus.DEACTIVATED:
      return "Deactivated";
    case EvOwnerStatus.REACTIVATED:
      return "Reactivated";
    default:
      return "Unknown";
  }
}
