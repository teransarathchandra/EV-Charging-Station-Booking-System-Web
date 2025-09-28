export const API_CONFIG = {
  BACKEND_BASE_URL: process.env.BACKEND_URL || "http://localhost:5001",
  API_VERSION: "v1",
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  DEFAULT_HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
} as const;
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
