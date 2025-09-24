export type UserRole = "Backoffice" | "StationOperator";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  assignedStations?: string[]; // For Station Operators
  permissions: string[];
  createdAt: string;
  lastLogin?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

// Mock users for authentication
export const MOCK_USERS: Record<string, { password: string; user: User }> = {
  "admin@evcharging.com": {
    password: "admin123",
    user: {
      id: "1",
      name: "Admin User",
      email: "admin@evcharging.com",
      role: "Backoffice",
      permissions: [
        "users:read",
        "users:write",
        "users:delete",
        "ev-owners:read",
        "ev-owners:write",
        "ev-owners:delete",
        "stations:read",
        "stations:write",
        "stations:delete",
        "bookings:read",
        "bookings:write",
        "bookings:delete",
        "reports:read",
      ],
      createdAt: "2024-01-01T00:00:00Z",
      lastLogin: new Date().toISOString(),
    },
  },
  "operator@evcharging.com": {
    password: "operator123",
    user: {
      id: "2",
      name: "Station Operator",
      email: "operator@evcharging.com",
      role: "StationOperator",
      assignedStations: ["1", "2"], // Downtown Station, Mall Parking Station
      permissions: [
        "stations:read",
        "stations:update-slots",
        "bookings:read",
        "bookings:scan-qr",
      ],
      createdAt: "2024-01-01T00:00:00Z",
      lastLogin: new Date().toISOString(),
    },
  },
  "manager@evcharging.com": {
    password: "manager123",
    user: {
      id: "3",
      name: "System Manager",
      email: "manager@evcharging.com",
      role: "Backoffice",
      permissions: [
        "users:read",
        "ev-owners:read",
        "ev-owners:write",
        "stations:read",
        "stations:write",
        "bookings:read",
        "bookings:write",
        "reports:read",
      ],
      createdAt: "2024-01-01T00:00:00Z",
      lastLogin: new Date().toISOString(),
    },
  },
};

// Permission checks
export const hasPermission = (
  user: User | null,
  permission: string
): boolean => {
  if (!user) return false;
  return user.permissions.includes(permission);
};

export const canAccessStation = (
  user: User | null,
  stationId: string
): boolean => {
  if (!user) return false;
  if (user.role === "Backoffice") return true;
  if (user.role === "StationOperator") {
    return user.assignedStations?.includes(stationId) ?? false;
  }
  return false;
};

// Role-based access checks
export const ROLE_PERMISSIONS = {
  Backoffice: [
    "users:read",
    "users:write",
    "users:delete",
    "ev-owners:read",
    "ev-owners:write",
    "ev-owners:delete",
    "stations:read",
    "stations:write",
    "stations:delete",
    "bookings:read",
    "bookings:write",
    "bookings:delete",
    "reports:read",
  ],
  StationOperator: [
    "stations:read",
    "stations:update-slots",
    "bookings:read",
    "bookings:scan-qr",
  ],
} as const;
