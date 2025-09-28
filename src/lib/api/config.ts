// Environment detection helper
const getEnvironment = (): "development" | "production" | "test" => {
  return (
    (process.env.NODE_ENV as "development" | "production" | "test") ||
    "development"
  );
};

// Backend URL configuration with environment-specific defaults
const getBackendUrl = (): string => {
  const env = getEnvironment();
  const envUrl = process.env.BACKEND_URL;

  if (envUrl) {
    return envUrl;
  }

  // Fallback URLs based on environment
  switch (env) {
    case "production":
      // In production, this should be set via environment variables
      console.warn("BACKEND_URL not set in production environment");
      return "https://ev.dulanga.com";
    case "development":
    default:
      return "http://localhost:5001";
  }
};

export const API_CONFIG = {
  BACKEND_BASE_URL: getBackendUrl(),
  API_VERSION: "v1",
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  DEFAULT_HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  ENVIRONMENT: getEnvironment(),
} as const;

// Log configuration in development
if (API_CONFIG.ENVIRONMENT === "development") {
  console.log("[API Config] Backend URL:", API_CONFIG.BACKEND_BASE_URL);
  console.log("[API Config] Environment:", API_CONFIG.ENVIRONMENT);
}
const API_BASE_PATH = `/api/${API_CONFIG.API_VERSION}`;
export const buildApiEndpoint = (path: string): string => {
  const unversionedPaths = ["/health", "/ping"];
  if (unversionedPaths.some(unversioned => path.startsWith(unversioned))) {
    return path;
  }
  return `${API_BASE_PATH}${path}`;
};
export const API_ENDPOINTS = {
  USERS: {
    LOGIN: buildApiEndpoint("/users/login"),
    REGISTER: buildApiEndpoint("/users/register"),
    PROFILE: buildApiEndpoint("/users/profile"),
  },
  HEALTH: buildApiEndpoint("/health"),
} as const;
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;
export const ERROR_MESSAGES = {
  NETWORK_ERROR: "Network error occurred. Please check your connection.",
  TIMEOUT_ERROR: "Request timeout. Please try again.",
  UNKNOWN_ERROR: "An unexpected error occurred. Please try again.",
  VALIDATION_ERROR: "Please check your input and try again.",
} as const;
