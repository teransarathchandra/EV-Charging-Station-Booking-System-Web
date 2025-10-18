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

const API_BASE_PATH = `/api/${API_CONFIG.API_VERSION}`;

export const buildApiEndpoint = (path: string): string => {
  const unversionedPaths = ["/health", "/ping"];
  if (unversionedPaths.some(unversioned => path.startsWith(unversioned))) {
    return path;
  }
  return `${API_BASE_PATH}${path}`;
};

export const API_ENDPOINTS = {
  AUTH: {
    GOOGLE_SIGN_IN: buildApiEndpoint("/auth/google/sign-in"),
  },
  USERS: {
    LOGIN: buildApiEndpoint("/users/login"),
    REGISTER: buildApiEndpoint("/users/register"),
    UPDATE: buildApiEndpoint("/users"),
    LIST: buildApiEndpoint("/users"),
    DETAIL: (id: string) => buildApiEndpoint(`/users/${id}`),
    PROFILE: buildApiEndpoint("/users/profile"),
    ACTIVATE: (id: string) => buildApiEndpoint(`/users/${id}/activate`),
    DEACTIVATE: (id: string) => buildApiEndpoint(`/users/${id}/deactivate`),
    ROLES: buildApiEndpoint("/user-roles"),
  },
  STATIONS: {
    LIST: buildApiEndpoint("/charging-stations"),
    DETAIL: (id: string) => buildApiEndpoint(`/charging-stations/${id}`),
    CREATE: buildApiEndpoint("/charging-stations"),
    UPDATE: (id: string) => buildApiEndpoint(`/charging-stations/${id}`),
    ACTIVATE: (id: string) =>
      buildApiEndpoint(`/charging-stations/${id}/activate`),
    DELETE: (id: string) => buildApiEndpoint(`/charging-stations/${id}`),
    SCHEDULE: (id: string) =>
      buildApiEndpoint(`/charging-stations/${id}/schedule`),
    SLOTS: (id: string) => buildApiEndpoint(`/charging-stations/${id}/slots`),
  },
  EV_OWNERS: {
    LIST: buildApiEndpoint("/evowners"),
    DETAIL: (nic: string) => buildApiEndpoint(`/evowners/${nic}`),
    CREATE: buildApiEndpoint("/evowners/register"),
    UPDATE: (nic: string) => buildApiEndpoint(`/evowners/${nic}`),
    DELETE: (nic: string) => buildApiEndpoint(`/evowners/${nic}`),
    DEACTIVATE: (nic: string) =>
      buildApiEndpoint(`/evowners/${nic}/deactivate`),
    REACTIVATE: (nic: string) =>
      buildApiEndpoint(`/evowners/${nic}/reactivate`),
  },
  BOOKINGS: {
    LIST: buildApiEndpoint("/bookings"),
    DETAIL: (id: string) => buildApiEndpoint(`/bookings/${id}`),
    CREATE: buildApiEndpoint("/bookings"),
    UPDATE: (id: string) => buildApiEndpoint(`/bookings/${id}`),
    DELETE: (id: string) => buildApiEndpoint(`/bookings/${id}`),
    APPROVE: (id: string) => buildApiEndpoint(`/bookings/${id}/approve`),
    CANCEL: (id: string) => buildApiEndpoint(`/bookings/${id}/cancel`),
    COMPLETE: (id: string) => buildApiEndpoint(`/bookings/${id}/complete`),
    ACTIVE_BY_EV_OWNER: (evOwnerNIC: string) =>
      buildApiEndpoint(`/bookings/evowner/${evOwnerNIC}/active`),
  },
  DASHBOARD: {
    ADMIN_STATS: buildApiEndpoint("/dashboard/admin/stats"),
    RECENT: buildApiEndpoint("/dashboard/recent"),
    TOP_BUSIEST_STATIONS: buildApiEndpoint("/dashboard/stations/top-busiest"),
    DAILY_TREND: buildApiEndpoint("/dashboard/trend/daily"),
    AC_DC_DISTRIBUTION: buildApiEndpoint("/dashboard/distribution/acdc"),
    STATUS_DISTRIBUTION: buildApiEndpoint("/dashboard/distribution/status"),
    CANCELLATION_REASONS: buildApiEndpoint(
      "/dashboard/distribution/cancellations"
    ),
  },
  MAPS: {
    PLACES: buildApiEndpoint("/maps/places"),
    PLACE_DETAILS: (placeId: string) =>
      buildApiEndpoint(`/maps/places/${placeId}`),
  },
  HEALTH: buildApiEndpoint("/health"),
} as const;

export const FRONTEND_API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    GOOGLE_SIGN_IN: "/auth/google",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    FORGOT_PASSWORD: "/auth/forgot-password",
  },
  USERS: {
    LIST: "/users",
    DETAIL: (id: string) => `/users/${id}`,
    CREATE: "/users",
    REGISTER: "/users/register",
    UPDATE: (id: string) => `/users/${id}`,
    DELETE: (id: string) => `/users/${id}`,
    ACTIVATE: (id: string) => `/users/${id}/activate`,
    DEACTIVATE: (id: string) => `/users/${id}/deactivate`,
    ROLES: "/users/roles",
  },
  STATIONS: {
    LIST: "/stations",
    DETAIL: (id: string) => `/stations/${id}`,
    CREATE: "/stations",
    UPDATE: (id: string) => `/stations/${id}`,
    ACTIVATE: (id: string) => `/stations/${id}/activate`,
    DELETE: (id: string) => `/stations/${id}`,
    SCHEDULE: (id: string) => `/stations/${id}/schedule`,
    SLOTS: (id: string) => `/stations/${id}/slots`,
  },
  EV_OWNERS: {
    LIST: "/ev-owners",
    DETAIL: (id: string) => `/ev-owners/${id}`,
    CREATE: "/ev-owners",
    UPDATE: (id: string) => `/ev-owners/${id}`,
    DELETE: (id: string) => `/ev-owners/${id}`,
    ACTIVATE: (id: string) => `/ev-owners/${id}/activate`,
    DEACTIVATE: (id: string) => `/ev-owners/${id}/deactivate`,
    STATUS: (id: string) => `/ev-owners/${id}/status`,
    BULK_STATUS: "/ev-owners/bulk-status",
  },
  BOOKINGS: {
    LIST: "/bookings",
    DETAIL: (id: string) => `/bookings/${id}`,
    CREATE: "/bookings",
    UPDATE: (id: string) => `/bookings/${id}`,
    DELETE: (id: string) => `/bookings/${id}`,
    APPROVE: (id: string) => `/bookings/${id}/approve`,
    CANCEL: (id: string) => `/bookings/${id}/cancel`,
    COMPLETE: (id: string) => `/bookings/${id}/complete`,
    ACTIVE_BY_EV_OWNER: (evOwnerNIC: string) =>
      `/bookings/evowner/${evOwnerNIC}/active`,
  },
  DASHBOARD: {
    ADMIN_STATS: "/dashboard/admin/stats",
    RECENT: "/dashboard/recent",
    TOP_BUSIEST_STATIONS: "/dashboard/stations/top-busiest",
    DAILY_TREND: "/dashboard/trend/daily",
    AC_DC_DISTRIBUTION: "/dashboard/distribution/acdc",
    STATUS_DISTRIBUTION: "/dashboard/distribution/status",
    CANCELLATION_REASONS: "/dashboard/distribution/cancellations",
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
