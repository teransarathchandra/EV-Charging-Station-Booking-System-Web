export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
  status?: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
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

// Query key factories for consistent cache keys
export const queryKeys = {
  // EV Owners
  evOwners: {
    all: ["evOwners"] as const,
    lists: () => [...queryKeys.evOwners.all, "list"] as const,
    list: (params: PaginationParams) =>
      [...queryKeys.evOwners.lists(), params] as const,
    details: () => [...queryKeys.evOwners.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.evOwners.details(), id] as const,
  },

  // Charging Stations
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

  // Bookings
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

  // Users (for admin)
  users: {
    all: ["users"] as const,
    lists: () => [...queryKeys.users.all, "list"] as const,
    list: (params: PaginationParams) =>
      [...queryKeys.users.lists(), params] as const,
    details: () => [...queryKeys.users.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
  },

  // Dashboard stats
  dashboard: {
    all: ["dashboard"] as const,
    stats: () => [...queryKeys.dashboard.all, "stats"] as const,
    activity: () => [...queryKeys.dashboard.all, "activity"] as const,
  },
} as const;
