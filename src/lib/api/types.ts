export interface ApiResponse<T = unknown> {
  data: T | null;
  error: string | null;
  status: number;
}
export interface BackendError {
  title?: string;
  message?: string;
  detail?: string;
  type?: string;
  status?: number;
}
export type SuccessResponse<T> = {
  data: T;
  error: null;
  status: number;
};
export type ErrorResponse = {
  data: null;
  error: string;
  status: number;
};
export interface RequestConfig {
  timeout?: number;
  retries?: number;
  headers?: Record<string, string>;
}
export interface PaginationParams {
  page?: number | undefined;
  pageSize?: number | undefined;
  search?: string | undefined;
  sort?: string | undefined;
  order?: "asc" | "desc" | undefined;
  [key: string]: string | number | boolean | undefined;
}
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
export interface ApiError {
  message: string;
  status: number;
  code?: string;
  details?: Record<string, unknown>;
}
export class ApiException extends Error {
  constructor(
    public status: number,
    public code?: string,
    message?: string,
    public details?: Record<string, unknown>
  ) {
    super(message || "API request failed");
    this.name = "ApiException";
  }
}
export const queryKeys = {
  evOwners: {
    all: ["evOwners"] as const,
    lists: () => [...queryKeys.evOwners.all, "list"] as const,
    list: (params: PaginationParams) =>
      [...queryKeys.evOwners.lists(), params] as const,
    details: () => [...queryKeys.evOwners.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.evOwners.details(), id] as const,
  },
  stations: {
    all: ["stations"] as const,
    lists: () => [...queryKeys.stations.all, "list"] as const,
    list: (params: PaginationParams) =>
      [...queryKeys.stations.lists(), params] as const,
    details: () => [...queryKeys.stations.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.stations.details(), id] as const,
    availability: (id: string) =>
      [...queryKeys.stations.detail(id), "availability"] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    lists: () => [...queryKeys.bookings.all, "list"] as const,
    list: (params: PaginationParams) =>
      [...queryKeys.bookings.lists(), params] as const,
    details: () => [...queryKeys.bookings.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.bookings.details(), id] as const,
    byStation: (stationId: string) =>
      [...queryKeys.bookings.all, "byStation", stationId] as const,
    byOwner: (ownerId: string) =>
      [...queryKeys.bookings.all, "byOwner", ownerId] as const,
  },
  users: {
    all: ["users"] as const,
    lists: () => [...queryKeys.users.all, "list"] as const,
    list: (params: PaginationParams) =>
      [...queryKeys.users.lists(), params] as const,
    details: () => [...queryKeys.users.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
  },
  userRoles: {
    all: () => ["userRoles"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    stats: () => [...queryKeys.dashboard.all, "stats"] as const,
    recent: (limit?: number) =>
      [...queryKeys.dashboard.all, "recent", limit] as const,
    topBusiest: (limit?: number) =>
      [...queryKeys.dashboard.all, "topBusiest", limit] as const,
    dailyTrend: (days?: number) =>
      [...queryKeys.dashboard.all, "dailyTrend", days] as const,
    acDcDistribution: (days?: number) =>
      [...queryKeys.dashboard.all, "acDcDistribution", days] as const,
    statusDistribution: () =>
      [...queryKeys.dashboard.all, "statusDistribution"] as const,
    cancellationReasons: (days?: number) =>
      [...queryKeys.dashboard.all, "cancellationReasons", days] as const,
  },
} as const;
