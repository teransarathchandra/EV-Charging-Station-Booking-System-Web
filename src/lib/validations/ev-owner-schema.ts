import { z } from "zod";

// NIC validation regex for Sri Lankan NICs
const nicRegex = /^(?:\d{9}[vVxX]|\d{12})$/;

export const evOwnerSchema = z.object({
  nic: z
    .string()
    .min(10, "NIC must be at least 10 characters")
    .max(12, "NIC must be at most 12 characters")
    .regex(
      nicRegex,
      "Invalid NIC format. Use format: 123456789V or 123456789012"
    )
    .transform(val => val.toUpperCase()),

  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s.'-]+$/,
      "Name can only contain letters, spaces, periods, hyphens, and apostrophes"
    ),

  email: z.string().email("Invalid email format").min(1, "Email is required"),

  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be less than 15 digits")
    .regex(/^[+]?[\d\s\-\(\)]+$/, "Invalid phone number format"),

  address: z
    .string()
    .min(10, "Address must be at least 10 characters")
    .max(250, "Address must be less than 250 characters"),

  status: z
    .enum(["ACTIVE", "INACTIVE", "DEACTIVATED"], {
      message: "Status must be ACTIVE, INACTIVE, or DEACTIVATED",
    })
    .default("ACTIVE"),

  // Optional fields for updates
  id: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

// Create EV Owner form schema (without system fields)
export const createEvOwnerSchema = evOwnerSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
});

// Update EV Owner schema (makes NIC readonly, status required)
export const updateEvOwnerSchema = evOwnerSchema
  .extend({
    id: z.string().min(1, "ID is required"),
    status: z.enum(["ACTIVE", "INACTIVE", "DEACTIVATED"]),
  })
  .omit({
    createdAt: true,
    updatedAt: true,
  });

// Status update schema
export const evOwnerStatusSchema = z.object({
  id: z.string().min(1, "ID is required"),
  status: z.enum(["ACTIVE", "INACTIVE", "DEACTIVATED"]),
  reason: z.string().optional(),
});

// Type exports
export type EvOwner = z.infer<typeof evOwnerSchema>;
export type CreateEvOwner = z.infer<typeof createEvOwnerSchema>;
export type UpdateEvOwner = z.infer<typeof updateEvOwnerSchema>;
export type EvOwnerStatus = z.infer<typeof evOwnerStatusSchema>;
