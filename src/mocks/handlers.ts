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
  // Note: Authentication endpoints are handled by actual API routes, not mocked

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
      data: result,
    } as ApiResponse<PaginatedResponse<EvOwner>>);
  }),

  http.post("/api/ev-owners", async ({ request }) => {
    const data = (await request.json()) as Partial<EvOwner>;

    // Check for NIC uniqueness
    if (data.nic && mockEvOwners.some(owner => owner.nic === data.nic)) {
      return HttpResponse.json(
        {
          success: false,
          message: "An EV Owner with this NIC already exists",
          error: "NIC_ALREADY_EXISTS",
        },
        { status: 409 }
      );
    }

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
      data: result,
    } as ApiResponse<PaginatedResponse<ChargingStation>>);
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
      data: result,
    } as ApiResponse<PaginatedResponse<Booking>>);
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
      data: result,
    } as ApiResponse<PaginatedResponse<User>>);
  }),

  // EV Owner status change endpoint
  http.patch("/api/ev-owners/:id/status", async ({ params, request }) => {
    const { id } = params;
    const { status, reason } = (await request.json()) as {
      status: EvOwnerStatus;
      reason?: string;
    };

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

    // Validate status transition
    const currentStatus = mockEvOwners[evOwnerIndex].status;
    const validTransitions = {
      [EvOwnerStatus.ACTIVE]: [
        EvOwnerStatus.INACTIVE,
        EvOwnerStatus.DEACTIVATED,
      ],
      [EvOwnerStatus.INACTIVE]: [
        EvOwnerStatus.ACTIVE,
        EvOwnerStatus.DEACTIVATED,
      ],
      [EvOwnerStatus.DEACTIVATED]: [EvOwnerStatus.REACTIVATED],
      [EvOwnerStatus.REACTIVATED]: [
        EvOwnerStatus.INACTIVE,
        EvOwnerStatus.DEACTIVATED,
      ],
    };

    if (!validTransitions[currentStatus]?.includes(status)) {
      return HttpResponse.json(
        {
          success: false,
          message: `Cannot change status from ${currentStatus} to ${status}`,
        },
        { status: 400 }
      );
    }

    mockEvOwners[evOwnerIndex] = {
      ...mockEvOwners[evOwnerIndex],
      status,
      updatedAt: new Date(),
    };

    return HttpResponse.json({
      success: true,
      data: mockEvOwners[evOwnerIndex],
      message: `EV Owner status changed to ${status}${reason ? ` (${reason})` : ""}`,
    } as ApiResponse<EvOwner>);
  }),

  // EV Owner delete endpoint
  http.delete("/api/ev-owners/:id", ({ params }) => {
    const { id } = params;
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

    // Check if owner has active bookings (simulate business rule)
    const hasActiveBookings = mockBookings.some(
      booking =>
        booking.evOwnerId === id &&
        [
          BookingStatus.PENDING,
          BookingStatus.CONFIRMED,
          BookingStatus.IN_PROGRESS,
        ].includes(booking.status)
    );

    if (hasActiveBookings) {
      return HttpResponse.json(
        {
          success: false,
          message: "Cannot delete EV Owner with active bookings",
        },
        { status: 400 }
      );
    }

    mockEvOwners.splice(evOwnerIndex, 1);

    return HttpResponse.json({
      success: true,
      message: "EV Owner deleted successfully",
    } as ApiResponse<null>);
  }),

  // Bulk operations for EV Owners
  http.patch("/api/ev-owners/bulk-status", async ({ request }) => {
    const {
      ids,
      status,
      reason: _reason,
    } = (await request.json()) as {
      ids: string[];
      status: EvOwnerStatus;
      reason?: string;
    };

    const updatedOwners: EvOwner[] = [];
    const errors: string[] = [];

    for (const id of ids) {
      const evOwnerIndex = mockEvOwners.findIndex(owner => owner.id === id);

      if (evOwnerIndex === -1) {
        errors.push(`EV Owner with ID ${id} not found`);
        continue;
      }

      const currentStatus = mockEvOwners[evOwnerIndex].status;
      const validTransitions = {
        [EvOwnerStatus.ACTIVE]: [
          EvOwnerStatus.INACTIVE,
          EvOwnerStatus.DEACTIVATED,
        ],
        [EvOwnerStatus.INACTIVE]: [
          EvOwnerStatus.ACTIVE,
          EvOwnerStatus.DEACTIVATED,
        ],
        [EvOwnerStatus.DEACTIVATED]: [EvOwnerStatus.REACTIVATED],
        [EvOwnerStatus.REACTIVATED]: [
          EvOwnerStatus.INACTIVE,
          EvOwnerStatus.DEACTIVATED,
        ],
      };

      if (!validTransitions[currentStatus]?.includes(status)) {
        errors.push(
          `Cannot change status from ${currentStatus} to ${status} for ${mockEvOwners[evOwnerIndex].firstName} ${mockEvOwners[evOwnerIndex].lastName}`
        );
        continue;
      }

      mockEvOwners[evOwnerIndex] = {
        ...mockEvOwners[evOwnerIndex],
        status,
        updatedAt: new Date(),
      };

      updatedOwners.push(mockEvOwners[evOwnerIndex]);
    }

    return HttpResponse.json({
      success: errors.length === 0,
      data: {
        updated: updatedOwners,
        errors,
      },
      message:
        errors.length === 0
          ? `Successfully updated ${updatedOwners.length} EV Owners`
          : `Updated ${updatedOwners.length} EV Owners with ${errors.length} errors`,
    } as ApiResponse<{ updated: EvOwner[]; errors: string[] }>);
  }),
];
