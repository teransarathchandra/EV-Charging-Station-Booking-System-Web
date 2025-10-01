import { z } from "zod";

export const createUserSchema = z
  .object({
    email: z.string().email("Invalid email format").min(1, "Email is required"),
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(50, "First name must be less than 50 characters")
      .regex(
        /^[a-zA-Z\s.'-]+$/,
        "First name can only contain letters, spaces, periods, hyphens, and apostrophes"
      ),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .max(50, "Last name must be less than 50 characters")
      .regex(
        /^[a-zA-Z\s.'-]+$/,
        "Last name can only contain letters, spaces, periods, hyphens, and apostrophes"
      ),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(100, "Password must be less than 100 characters"),
    confirmPassword: z.string().min(1, "Confirm password is required"),
    roleId: z.string().min(1, "Role is required"),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const updateUserSchema = z
  .object({
    id: z.string().min(1, "User ID is required"),
    email: z.string().email("Invalid email format").min(1, "Email is required"),
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(50, "First name must be less than 50 characters")
      .regex(
        /^[a-zA-Z\s.'-]+$/,
        "First name can only contain letters, spaces, periods, hyphens, and apostrophes"
      ),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .max(50, "Last name must be less than 50 characters")
      .regex(
        /^[a-zA-Z\s.'-]+$/,
        "Last name can only contain letters, spaces, periods, hyphens, and apostrophes"
      ),
    roleId: z.string().min(1, "Role is required"),
    password: z
      .string()
      .optional()
      .refine(val => !val || val.length >= 6, {
        message: "Password must be at least 6 characters",
      }),
    confirmPassword: z.string().optional(),
  })
  .refine(
    data => {
      if (data.password || data.confirmPassword) {
        return data.password === data.confirmPassword;
      }
      return true;
    },
    {
      message: "Passwords don't match",
      path: ["confirmPassword"],
    }
  );

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
