import { apiConfig } from "@/lib/config";

export const API_CONFIG = {
  BACKEND_BASE_URL: apiConfig.backendUrl,
  API_VERSION: apiConfig.version,
  TIMEOUT: apiConfig.timeout,
  RETRY_ATTEMPTS: 3,
  DEFAULT_HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
} as const;

// Backend API endpoints (for Next.js API routes → backend communication)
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
  STATIONS: {
    LIST: buildApiEndpoint("/stations"),
    DETAIL: (id: string) => buildApiEndpoint(`/stations/${id}`),
    CREATE: buildApiEndpoint("/stations"),
    UPDATE: (id: string) => buildApiEndpoint(`/stations/${id}`),
    DELETE: (id: string) => buildApiEndpoint(`/stations/${id}`),
    SCHEDULE: (id: string) => buildApiEndpoint(`/stations/${id}/schedule`),
    SLOTS: (id: string) => buildApiEndpoint(`/stations/${id}/slots`),
  },
  EV_OWNERS: {
    LIST: buildApiEndpoint("/ev-owners"),
    DETAIL: (id: string) => buildApiEndpoint(`/ev-owners/${id}`),
    CREATE: buildApiEndpoint("/ev-owners"),
    UPDATE: (id: string) => buildApiEndpoint(`/ev-owners/${id}`),
    DELETE: (id: string) => buildApiEndpoint(`/ev-owners/${id}`),
  },
  BOOKINGS: {
    LIST: buildApiEndpoint("/bookings"),
    DETAIL: (id: string) => buildApiEndpoint(`/bookings/${id}`),
    CREATE: buildApiEndpoint("/bookings"),
    UPDATE: (id: string) => buildApiEndpoint(`/bookings/${id}`),
    DELETE: (id: string) => buildApiEndpoint(`/bookings/${id}`),
  },
  HEALTH: buildApiEndpoint("/health"),
} as const;

// Frontend API endpoints (for frontend → Next.js API routes communication)
export const FRONTEND_API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",
    LOGOUT: "/api/auth/logout",
    ME: "/api/auth/me",
    FORGOT_PASSWORD: "/api/auth/forgot-password",
  },
  STATIONS: {
    LIST: "/api/stations",
    DETAIL: (id: string) => `/api/stations/${id}`,
    CREATE: "/api/stations",
    UPDATE: (id: string) => `/api/stations/${id}`,
    DELETE: (id: string) => `/api/stations/${id}`,
    SCHEDULE: (id: string) => `/api/stations/${id}/schedule`,
    SLOTS: (id: string) => `/api/stations/${id}/slots`,
  },
  EV_OWNERS: {
    LIST: "/api/ev-owners",
    DETAIL: (id: string) => `/api/ev-owners/${id}`,
    CREATE: "/api/ev-owners",
    UPDATE: (id: string) => `/api/ev-owners/${id}`,
    DELETE: (id: string) => `/api/ev-owners/${id}`,
    ACTIVATE: (id: string) => `/api/ev-owners/${id}/activate`,
    DEACTIVATE: (id: string) => `/api/ev-owners/${id}/deactivate`,
  },
  BOOKINGS: {
    LIST: "/api/bookings",
    DETAIL: (id: string) => `/api/bookings/${id}`,
    CREATE: "/api/bookings",
    UPDATE: (id: string) => `/api/bookings/${id}`,
    DELETE: (id: string) => `/api/bookings/${id}`,
    APPROVE: (id: string) => `/api/bookings/${id}/approve`,
    REJECT: (id: string) => `/api/bookings/${id}/reject`,
  },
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
