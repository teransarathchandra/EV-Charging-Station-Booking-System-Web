import { z } from "zod";
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .max(255, "Email must be less than 255 characters"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be less than 128 characters"),
});
export const registerSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .max(255, "Email must be less than 255 characters"),
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(100, "First name must be less than 100 characters")
    .regex(/^[a-zA-Z\s]+$/, "First name must contain only letters and spaces"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(100, "Last name must be less than 100 characters")
    .regex(/^[a-zA-Z\s]+$/, "Last name must contain only letters and spaces"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be less than 128 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  role: z.enum(["Backoffice", "StationOperator"], {
    message: "Role is required",
  }),
});

export const googleSignInSchema = z.object({
  idToken: z.string().min(1, "Google credential is required"),
});

export type LoginRequest = z.infer<typeof loginSchema>;
export type RegisterRequest = z.infer<typeof registerSchema>;
export type GoogleSignInRequest = z.infer<typeof googleSignInSchema>;
export interface BackendAuthResponse {
  token?: string;
  [key: string]: unknown;
}
export interface BackendGoogleAuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "Backoffice" | "StationOperator";
  pictureUrl?: string;
}
export interface BackendGoogleAuthResponse {
  accessToken: string;
  expiresInSeconds: number;
  tokenType: string;
  user: BackendGoogleAuthUser;
}
export interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    name: string;
    role: "Backoffice" | "StationOperator";
    permissions: string[];
    createdAt: string;
    lastLogin: string;
  };
  message: string;
}
export interface JwtPayload {
  sub?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  permissions?: string[];
  exp?: number;
  iat?: number;
  iss?: string;
  aud?: string;
  jti?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier"?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/emailaddress"?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/givenname"?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/surname"?: string;
  [key: string]: unknown;
}
