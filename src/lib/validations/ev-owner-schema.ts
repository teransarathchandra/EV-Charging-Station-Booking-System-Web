import { z } from "zod";

const nicRegex = /^(?:\d{9}[vVxX]|\d{12})$/;

export const evOwnerSchema = z.object({
  nic: z
    .string()
    .min(10, "NIC must be at least 10 characters")
    .max(20, "NIC must be at most 20 characters")
    .regex(
      nicRegex,
      "Invalid NIC format. Use format: 123456789V or 123456789012"
    )
    .transform(val => val.toUpperCase()),
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(100, "First name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s.'-]+$/,
      "First name can only contain letters, spaces, periods, hyphens, and apostrophes"
    ),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(100, "Last name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s.'-]+$/,
      "Last name can only contain letters, spaces, periods, hyphens, and apostrophes"
    ),
  email: z
    .string()
    .email("Invalid email format")
    .min(1, "Email is required")
    .max(255, "Email must be less than 255 characters"),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(20, "Phone number must be less than 20 digits")
    .regex(/^[+]?[\d\s\-\(\)]+$/, "Invalid phone number format"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be less than 128 characters"),
  status: z
    .enum(["ACTIVE", "INACTIVE", "DEACTIVATED"], {
      message: "Status must be ACTIVE, INACTIVE, or DEACTIVATED",
    })
    .default("ACTIVE"),
  id: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});
export const createEvOwnerSchema = evOwnerSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
});

export const updateEvOwnerSchema = evOwnerSchema
  .extend({
    id: z.string().min(1, "ID is required"),
    status: z.enum(["ACTIVE", "INACTIVE", "DEACTIVATED"]),
  })
  .omit({
    createdAt: true,
    updatedAt: true,
    password: true, // Password not needed for updates
  });

export const evOwnerStatusSchema = z.object({
  id: z.string().min(1, "ID is required"),
  status: z.enum(["ACTIVE", "INACTIVE", "DEACTIVATED"]),
  reason: z.string().optional(),
});

export type EvOwner = z.infer<typeof evOwnerSchema>;
export type CreateEvOwnerInput = z.infer<typeof createEvOwnerSchema>;
export type UpdateEvOwnerInput = z.infer<typeof updateEvOwnerSchema>;
export type EvOwnerStatusInput = z.infer<typeof evOwnerStatusSchema>;
