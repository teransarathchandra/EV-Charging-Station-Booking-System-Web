import { http, HttpResponse } from "msw";

import type { ApiResponse, PaginatedResponse } from "@/lib/api/types";
import type { EvOwner, ChargingStation, Booking, User } from "@/types";
import {
  EvOwnerStatus,
  StationType,
  BookingStatus,
  StationStatus,
  UserRole,
  UserStatus,
} from "@/types";

// Mock data with proper enum usage
const mockEvOwners: EvOwner[] = [
  {
    id: "1",
    nic: "123456789V",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@email.com",
    phone: "+94771234567",
    status: EvOwnerStatus.ACTIVE,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "2",
    nic: "987654321V",
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.j@email.com",
    phone: "+94779876543",
    status: EvOwnerStatus.ACTIVE,
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-19"),
  },
  {
    id: "3",
    nic: "456789123V",
    firstName: "Mike",
    lastName: "Wilson",
    email: "mike.w@email.com",
    phone: "+94771111222",
    status: EvOwnerStatus.INACTIVE,
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-08"),
  },
];

const mockStations: ChargingStation[] = [
  {
    id: "1",
    name: "Colombo City Station",
    location: {
      address: "123 Main Street, Colombo 01",
      latitude: 6.9271,
      longitude: 79.8612,
    },
    type: StationType.DC,
    totalSlots: 6,
    availableSlots: 3,
    status: StationStatus.ACTIVE,
    operatorId: "op1",
    schedule: {
      openTime: "06:00",
      closeTime: "22:00",
      operatingDays: [1, 2, 3, 4, 5, 6, 7],
    },
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    name: "Kandy Mall Station",
    location: {
      address: "456 Hill Street, Kandy",
      latitude: 7.2906,
      longitude: 80.6337,
    },
    type: StationType.AC,
    totalSlots: 4,
    availableSlots: 2,
    status: StationStatus.ACTIVE,
    operatorId: "op2",
    schedule: {
      openTime: "08:00",
      closeTime: "20:00",
      operatingDays: [1, 2, 3, 4, 5, 6],
    },
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-12"),
  },
];

const mockBookings: Booking[] = [
  {
    id: "1",
    evOwnerId: "1",
    stationId: "1",
    startTime: new Date("2024-02-15T10:00:00Z"),
    endTime: new Date("2024-02-15T12:00:00Z"),
    qrCode: "QR-000001",
    status: BookingStatus.COMPLETED,
    createdAt: new Date("2024-02-10"),
    updatedAt: new Date("2024-02-15"),
  },
  {
    id: "2",
    evOwnerId: "2",
    stationId: "1",
    startTime: new Date("2024-02-20T14:00:00Z"),
    endTime: new Date("2024-02-20T16:00:00Z"),
    qrCode: "QR-000002",
    status: BookingStatus.CONFIRMED,
    createdAt: new Date("2024-02-18"),
    updatedAt: new Date("2024-02-18"),
  },
];

const mockUsers: User[] = [
  {
    id: "admin1",
    firstName: "Admin",
    lastName: "User",
    email: "admin@evstation.com",
    role: UserRole.BACKOFFICE,
    status: UserStatus.ACTIVE,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "op1",
    firstName: "Station",
    lastName: "Operator",
    email: "operator@evstation.com",
    role: UserRole.STATION_OPERATOR,
    status: UserStatus.ACTIVE,
    createdAt: new Date("2024-01-02"),
    updatedAt: new Date("2024-01-02"),
  },
];

// Helper functions
function paginate<T>(items: T[], page: number, limit: number) {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  return {
    data: items.slice(startIndex, endIndex),
    pagination: {
      page,
      limit,
      total: items.length,
      totalPages: Math.ceil(items.length / limit),
      hasNext: endIndex < items.length,
      hasPrev: page > 1,
    },
  };
}

function searchItems<T>(items: T[], query: string, fields: (keyof T)[]): T[] {
  if (!query) return items;

  return items.filter(item =>
    fields.some(field =>
      String(item[field]).toLowerCase().includes(query.toLowerCase())
    )
  );
}

// API handlers
export const handlers = [
  // Authentication endpoints
  http.post("/api/auth/login", async ({ request }) => {
    const { email } = (await request.json()) as {
      email: string;
      password: string;
    };
    const user = mockUsers.find(u => u.email === email);

    if (!user) {
      return HttpResponse.json(
        {
          success: false,
          message: "Invalid credentials",
        },
        { status: 401 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: { user, token: "mock-jwt-token" },
      message: "Login successful",
    });
  }),

  // EV Owners endpoints
  http.get("/api/ev-owners", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status") || "";

    let filteredOwners = [...mockEvOwners];

    // Apply search filter
    if (search) {
      filteredOwners = searchItems(filteredOwners, search, [
        "firstName",
        "lastName",
        "email",
        "nic",
      ]);
    }

    // Apply status filter
    if (status) {
      filteredOwners = filteredOwners.filter(owner => owner.status === status);
    }

    const result = paginate(filteredOwners, page, limit);

    return HttpResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    } as PaginatedResponse<EvOwner>);
  }),

  http.post("/api/ev-owners", async ({ request }) => {
    const data = (await request.json()) as Partial<EvOwner>;

    const newEvOwner: EvOwner = {
      id: (mockEvOwners.length + 1).toString(),
      nic: data.nic || "",
      firstName: data.firstName || "",
      lastName: data.lastName || "",
      email: data.email || "",
      phone: data.phone || "",
      status: EvOwnerStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockEvOwners.push(newEvOwner);

    return HttpResponse.json({
      success: true,
      data: newEvOwner,
      message: "EV Owner created successfully",
    } as ApiResponse<EvOwner>);
  }),

  http.get("/api/ev-owners/:id", ({ params }) => {
    const { id } = params;
    const evOwner = mockEvOwners.find(owner => owner.id === id);

    if (!evOwner) {
      return HttpResponse.json(
        {
          success: false,
          message: "EV Owner not found",
        },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: evOwner,
    } as ApiResponse<EvOwner>);
  }),

  http.put("/api/ev-owners/:id", async ({ params, request }) => {
    const { id } = params;
    const data = (await request.json()) as Partial<EvOwner>;

    const evOwnerIndex = mockEvOwners.findIndex(owner => owner.id === id);

    if (evOwnerIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "EV Owner not found",
        },
        { status: 404 }
      );
    }

    mockEvOwners[evOwnerIndex] = {
      ...mockEvOwners[evOwnerIndex],
      ...data,
      id: id as string,
      updatedAt: new Date(),
    };

    return HttpResponse.json({
      success: true,
      data: mockEvOwners[evOwnerIndex],
      message: "EV Owner updated successfully",
    } as ApiResponse<EvOwner>);
  }),

  // Charging Stations endpoints
  http.get("/api/stations", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";
    const type = url.searchParams.get("type") || "";

    let filteredStations = [...mockStations];

    // Apply search filter
    if (search) {
      filteredStations = searchItems(filteredStations, search, ["name"]);
    }

    // Apply type filter
    if (type) {
      filteredStations = filteredStations.filter(
        station => station.type === type
      );
    }

    const result = paginate(filteredStations, page, limit);

    return HttpResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    } as PaginatedResponse<ChargingStation>);
  }),

  // Bookings endpoints
  http.get("/api/bookings", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status") || "";
    const stationId = url.searchParams.get("stationId") || "";

    let filteredBookings = [...mockBookings];

    // Apply search filter
    if (search) {
      filteredBookings = searchItems(filteredBookings, search, [
        "id",
        "qrCode",
      ]);
    }

    // Apply status filter
    if (status) {
      filteredBookings = filteredBookings.filter(
        booking => booking.status === status
      );
    }

    // Apply station filter
    if (stationId) {
      filteredBookings = filteredBookings.filter(
        booking => booking.stationId === stationId
      );
    }

    const result = paginate(filteredBookings, page, limit);

    return HttpResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    } as PaginatedResponse<Booking>);
  }),

  // Users endpoints
  http.get("/api/users", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";

    let filteredUsers = [...mockUsers];

    // Apply search filter
    if (search) {
      filteredUsers = searchItems(filteredUsers, search, [
        "firstName",
        "lastName",
        "email",
      ]);
    }

    const result = paginate(filteredUsers, page, limit);

    return HttpResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    } as PaginatedResponse<User>);
  }),
];
