/**
 * Authentication utility functions for enhanced UX
 * Feature-scoped utilities for auth improvements - does not modify global auth flow
 */

import type { User } from "@/types/auth";

/**
 * Maps backend authentication errors to user-friendly messages
 */
export function mapAuthError(error: string, status?: number): string {
  // Handle specific backend error patterns
  if (status === 401) {
    if (error.toLowerCase().includes("email")) {
      return "No account found with this email address. Please check your email or register for a new account.";
    }
    if (error.toLowerCase().includes("password")) {
      return "Incorrect password. Please check your password and try again.";
    }
    return "Invalid email or password. Please check your credentials and try again.";
  }

  if (status === 403) {
    return "Your account does not have permission to sign in. Please contact your administrator.";
  }

  if (status === 429) {
    return "Too many login attempts. Please wait a few minutes before trying again.";
  }

  if (status && status >= 500) {
    return "Our servers are currently experiencing issues. Please try again in a few moments.";
  }

  // Default fallback for unknown errors
  return (
    error || "An unexpected error occurred during sign in. Please try again."
  );
}

/**
 * Gets role-appropriate welcome message
 */
export function getRoleWelcomeMessage(user: User): string {
  switch (user.role) {
    case "Backoffice":
      return "Welcome back to the admin dashboard!";
    case "StationOperator":
      return "Welcome back! Ready to manage your charging stations?";
    default:
      return "Welcome back!";
  }
}

/**
 * Gets role-appropriate access denied message
 */
export function getRoleAccessMessage(
  userRole: string,
  requiredRole: string
): string {
  const roleDisplayNames: Record<string, string> = {
    Backoffice: "Administrator",
    StationOperator: "Station Operator",
  };

  const currentRoleDisplay = roleDisplayNames[userRole] || userRole;
  const requiredRoleDisplay = roleDisplayNames[requiredRole] || requiredRole;

  return `This feature requires ${requiredRoleDisplay} access. You are currently signed in as ${currentRoleDisplay}.`;
}

/**
 * Validates session expiry and provides user-friendly feedback
 */
export function getSessionExpiryMessage(expiresAt?: number): string | null {
  if (!expiresAt) return null;

  const now = Date.now() / 1000;
  const timeLeft = expiresAt - now;

  if (timeLeft <= 0) {
    return "Your session has expired. Please sign in again.";
  }

  if (timeLeft < 300) {
    // Less than 5 minutes
    const minutes = Math.ceil(timeLeft / 60);
    return `Your session will expire in ${minutes} minute${minutes !== 1 ? "s" : ""}. Please save your work.`;
  }

  return null;
}

/**
 * Feature-specific constants for auth enhancement
 */
export const AUTH_ENHANCEMENT_CONFIG = {
  // Login attempt tracking (feature-local, not global)
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes

  // Session warning thresholds
  SESSION_WARNING_THRESHOLD: 5 * 60, // 5 minutes before expiry
  SESSION_CRITICAL_THRESHOLD: 1 * 60, // 1 minute before expiry

  // Error display settings
  ERROR_DISPLAY_DURATION: 5000, // 5 seconds
  SUCCESS_DISPLAY_DURATION: 3000, // 3 seconds
} as const;
