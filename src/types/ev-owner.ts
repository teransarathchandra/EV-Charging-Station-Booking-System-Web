import { z } from "zod";

import { EvOwnerStatus } from "./enums";
const nicRegex = /^(?:\d{9}[VvXx]|\d{12})$/;
const phoneRegex = /^(?:\+94|0)[0-9]{9}$/;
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
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .regex(
      phoneRegex,
      "Invalid phone number format. Use +94XXXXXXXXX or 0XXXXXXXXX"
    ),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must not exceed 100 characters"),
});
export const updateEvOwnerSchemaNew = z.object({
  id: z.string().min(1, "ID is required"),
  nic: z
    .string()
    .min(1, "NIC is required")
    .regex(
      nicRegex,
      "Invalid NIC format. Must be 9 digits followed by V/X or 12 digits"
    )
    .transform(val => val.toUpperCase())
    .optional(),
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must not exceed 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "First name can only contain letters and spaces")
    .optional(),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must not exceed 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "Last name can only contain letters and spaces")
    .optional(),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address")
    .max(100, "Email must not exceed 100 characters")
    .optional(),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .regex(
      phoneRegex,
      "Invalid phone number format. Use +94XXXXXXXXX or 0XXXXXXXXX"
    )
    .optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must not exceed 100 characters")
    .optional(),
});

export const updateEvOwnerSchema = z.object({
  id: z.string().min(1, "ID is required"),
  nic: z
    .string()
    .min(1, "NIC is required")
    .regex(
      nicRegex,
      "Invalid NIC format. Must be 9 digits followed by V/X or 12 digits"
    )
    .transform(val => val.toUpperCase())
    .optional(),
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must not exceed 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "First name can only contain letters and spaces")
    .optional(),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must not exceed 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "Last name can only contain letters and spaces")
    .optional(),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address")
    .max(100, "Email must not exceed 100 characters")
    .optional(),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .regex(
      phoneRegex,
      "Invalid phone number format. Use +94XXXXXXXXX or 0XXXXXXXXX"
    )
    .optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must not exceed 100 characters")
    .optional(),
});
export const changeEvOwnerStatusSchema = z.object({
  id: z.string().min(1, "ID is required"),
  status: z.nativeEnum(EvOwnerStatus),
  reason: z.string().optional(),
});
export const evOwnerSearchSchema = z
  .object({
    search: z.string().optional(),
    status: z.nativeEnum(EvOwnerStatus).optional(),
    page: z.number().min(1).optional(),
    pageSize: z.number().min(1).max(100).optional(),
    sortBy: z
      .enum(["firstName", "lastName", "email", "nic", "createdAt", "updatedAt"])
      .optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
  })
  .and(
    z.record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean()]).optional()
    )
  );
export type CreateEvOwnerInput = z.infer<typeof createEvOwnerSchema>;
export type UpdateEvOwnerInput = z.infer<typeof updateEvOwnerSchemaNew>;
export type ChangeEvOwnerStatusInput = z.infer<
  typeof changeEvOwnerStatusSchema
>;
export type EvOwnerSearchParams = z.infer<typeof evOwnerSearchSchema>;
export function validateNIC(nic: string | null | undefined): boolean {
  if (!nic || typeof nic !== "string") {
    return false;
  }
  return nicRegex.test(nic.toUpperCase());
}
export function validatePhone(phone: string | null | undefined): boolean {
  if (!phone || typeof phone !== "string") {
    return false;
  }
  return phoneRegex.test(phone);
}
export function formatPhoneNumber(phone: string | null | undefined): string {
  if (!phone || typeof phone !== "string") {
    return "";
  }
  if (phone.startsWith("0")) {
    return `+94${phone.slice(1)}`;
  }
  return phone;
}
export function getEvOwnerStatusVariant(
  status: EvOwnerStatus
): "default" | "secondary" | "destructive" | "outline" | "success" {
  switch (status) {
    case EvOwnerStatus.ACTIVE:
    case EvOwnerStatus.REACTIVATED:
      return "success";
    case EvOwnerStatus.INACTIVE:
      return "secondary";
    case EvOwnerStatus.DEACTIVATED:
      return "destructive";
    default:
      return "outline";
  }
}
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
