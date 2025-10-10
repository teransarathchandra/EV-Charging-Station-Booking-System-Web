/**
 * Error message mapping utility
 * Converts backend error codes to user-friendly messages
 */

export interface ErrorInfo {
  title: string;
  message: string;
  action?: string;
}

export const ERROR_MAP: Record<string, ErrorInfo> = {
  // User Authentication Errors
  "Users.NotFoundByEmail": {
    title: "Login Failed",
    message:
      "No account found with this email address. Please check your email or contact support.",
    action: "Check your email address or create a new account",
  },
  "Users.InvalidCredentials": {
    title: "Login Failed",
    message: "Incorrect email or password. Please try again.",
    action: "Double-check your email and password",
  },
  "Users.AccountLocked": {
    title: "Account Locked",
    message:
      "Your account has been temporarily locked. Please contact support.",
    action: "Contact support to unlock your account",
  },
  "Users.AccountDeactivated": {
    title: "Account Inactive",
    message:
      "Your account has been deactivated. Please contact support to reactivate.",
    action: "Contact support to reactivate your account",
  },

  // EVOwner Authentication Errors
  "EVOwners.NotFoundByEmail": {
    title: "Login Failed",
    message: "No customer account found with this email address.",
    action: "Check your email or register a new account",
  },
  "EVOwners.NotFoundByNIC": {
    title: "Account Not Found",
    message: "No account found with this NIC number.",
    action: "Check your NIC or register a new account",
  },
  "EVOwners.InvalidCredentials": {
    title: "Login Failed",
    message: "Incorrect email/NIC or password. Please try again.",
    action: "Double-check your credentials",
  },
  "EVOwners.AccountInactive": {
    title: "Account Inactive",
    message: "Your account is currently inactive. Please contact support.",
    action: "Contact support to activate your account",
  },

  // Registration Errors
  "Users.EmailNotUnique": {
    title: "Registration Failed",
    message: "An account with this email already exists.",
    action: "Try logging in or use a different email",
  },
  "EVOwners.NICNotUnique": {
    title: "Registration Failed",
    message: "An account with this NIC already exists.",
    action: "Try logging in or contact support",
  },
  "EVOwners.EmailNotUnique": {
    title: "Registration Failed",
    message: "An account with this email already exists.",
    action: "Try logging in or use a different email",
  },

  // Booking Errors
  "Bookings.NotFound": {
    title: "Booking Not Found",
    message: "The requested booking could not be found.",
    action: "Check the booking details or refresh the page",
  },
  "Bookings.TooFarInAdvance": {
    title: "Booking Not Allowed",
    message: "Bookings cannot be made more than 7 days in advance.",
    action: "Please select a date within the next 7 days",
  },
  "Bookings.CancellationTooLate": {
    title: "Cancellation Not Allowed",
    message:
      "Bookings cannot be cancelled within 12 hours of the reservation time.",
    action: "Contact support for assistance",
  },
  "Bookings.SlotNotAvailable": {
    title: "Slot Unavailable",
    message: "The selected time slot is no longer available.",
    action: "Please select a different time slot",
  },

  // Station Errors
  "ChargingStations.NotFound": {
    title: "Station Not Found",
    message: "The requested charging station could not be found.",
    action: "Check the station details or refresh the page",
  },
  "ChargingStations.Inactive": {
    title: "Station Unavailable",
    message: "This charging station is currently inactive.",
    action: "Please select a different station",
  },

  // Permission Errors
  "Authorization.Forbidden": {
    title: "Access Denied",
    message: "You don't have permission to perform this action.",
    action: "Contact your administrator for access",
  },
  "Authorization.Unauthorized": {
    title: "Authentication Required",
    message: "Please log in to continue.",
    action: "Log in to your account",
  },

  // Validation Errors
  "Validation.Failed": {
    title: "Invalid Input",
    message: "Please check your input and try again.",
    action: "Correct the highlighted errors",
  },

  // Network/Server Errors
  "Server.InternalError": {
    title: "Server Error",
    message: "Something went wrong on our end. Please try again.",
    action: "Try again in a few moments",
  },
  "Network.ConnectionError": {
    title: "Connection Error",
    message:
      "Unable to connect to the server. Please check your internet connection.",
    action: "Check your connection and try again",
  },
};

/**
 * Maps backend error codes to user-friendly messages
 * @param errorCode - The error code from the backend (e.g., "Users.NotFoundByEmail")
 * @param statusCode - HTTP status code for fallback messages
 * @returns ErrorInfo object with user-friendly title and message
 */
export function mapErrorToUserMessage(
  errorCode?: string,
  statusCode?: number
): ErrorInfo {
  // If we have a specific error code mapping, use it
  if (errorCode && ERROR_MAP[errorCode]) {
    return ERROR_MAP[errorCode];
  }

  // Fallback based on HTTP status codes
  switch (statusCode) {
    case 400:
      return {
        title: "Invalid Request",
        message: "Please check your input and try again.",
        action: "Verify your information is correct",
      };
    case 401:
      return {
        title: "Authentication Required",
        message: "Please log in to continue.",
        action: "Log in to your account",
      };
    case 403:
      return {
        title: "Access Denied",
        message: "You don't have permission to perform this action.",
        action: "Contact support if you believe this is an error",
      };
    case 404:
      return {
        title: "Not Found",
        message: "The requested resource could not be found.",
        action: "Check the details and try again",
      };
    case 422:
      return {
        title: "Validation Error",
        message: "Please check your input and try again.",
        action: "Correct any validation errors shown",
      };
    case 500:
      return {
        title: "Server Error",
        message: "Something went wrong on our end. Please try again.",
        action: "Try again in a few moments",
      };
    default:
      return {
        title: "Unexpected Error",
        message: "Something unexpected happened. Please try again.",
        action: "Try again or contact support if the problem persists",
      };
  }
}

/**
 * Extracts error information from various error formats
 * @param error - Error object from API or exceptions
 * @returns Parsed error information
 */
export function parseApiError(error: unknown): {
  code?: string;
  status?: number;
  originalMessage?: string;
} {
  // Handle Error objects with message first (most common case)
  if (error instanceof Error) {
    // Try to extract error code from message (e.g., "Users.NotFoundByEmail")
    const errorMessage = error.message;
    const codeMatch = errorMessage.match(/^([A-Za-z]+\.[A-Za-z]+)/);

    const result: { code?: string; status?: number; originalMessage?: string } =
      {
        originalMessage: errorMessage,
      };

    if (codeMatch?.[1]) {
      result.code = codeMatch[1];
    }

    // Check if error object has status property (from our use-auth.ts fix)
    if ("status" in error && typeof error.status === "number") {
      result.status = error.status;
    }

    return result;
  }

  // Handle objects with error properties (ApiException, etc.)
  if (error && typeof error === "object") {
    const errorObj = error as Record<string, unknown>;
    const result: { code?: string; status?: number; originalMessage?: string } =
      {};

    if (typeof errorObj.code === "string") {
      result.code = errorObj.code;
    }
    if (typeof errorObj.status === "number") {
      result.status = errorObj.status;
    }
    if (typeof errorObj.message === "string") {
      result.originalMessage = errorObj.message;
    }

    return result;
  }

  // Handle string errors
  if (typeof error === "string") {
    const codeMatch = error.match(/^([A-Za-z]+\.[A-Za-z]+)/);
    const result: { code?: string; status?: number; originalMessage?: string } =
      {
        originalMessage: error,
      };

    if (codeMatch?.[1]) {
      result.code = codeMatch[1];
    }

    return result;
  }

  return {
    originalMessage: "Unknown error occurred",
  };
}

/**
 * Main function to get user-friendly error message from any error
 * @param error - Error from API call or exception
 * @returns ErrorInfo with user-friendly messages
 */
export function getUserFriendlyError(error: unknown): ErrorInfo {
  const { code, status } = parseApiError(error);

  // Get mapped message
  const errorInfo = mapErrorToUserMessage(code, status);

  return errorInfo;
}

/**
 * Utility for showing user-friendly toast messages
 * @param error - Error from API call
 * @param toast - Toast function from useToast hook
 * @param defaultTitle - Optional default title if no mapping found
 */
export function showErrorToast(
  error: unknown,
  toast: (options: {
    title?: string;
    description?: string;
    variant?: "default" | "destructive" | "success" | "info" | "warning";
  }) => void,
  defaultTitle = "Error"
) {
  const errorInfo = getUserFriendlyError(error);

  toast({
    title: errorInfo.title || defaultTitle,
    description: errorInfo.message,
    variant: "destructive",
  });
}
