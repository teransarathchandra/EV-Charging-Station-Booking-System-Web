import { http, HttpResponse } from "msw";

import type { ApiResponse, PaginatedResponse } from "@/lib/api/types";
import type {
  EvOwner,
  ChargingStation,
  Booking,
  User,
  DailySchedule,
} from "@/types";
import {
  EvOwnerStatus,
  StationType,
  BookingStatus,
  StationStatus,
  UserRole,
  UserStatus,
  DayOfWeek,
  DEFAULT_SCHEDULE,
} from "@/types";
function mockResponse<T>(data: T, status: number = 200): ApiResponse<T> {
  return {
    data,
    error: null,
    status,
  };
}
const mockEvOwners: EvOwner[] = [
  {
    id: "1",
    nic: "123456789V",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@email.com",
    phone: "+94771234567",
    phoneNumber: "+94771234567",
    PhoneNumber: "+94771234567",
    status: EvOwnerStatus.ACTIVE,
    isActive: true,
    IsActive: true,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "2",
    nic: "987654321V",
    firstName: "Sarah",
    lastName: "Wilson",
    email: "sarah.wilson@email.com",
    phone: "+94772345678",
    phoneNumber: "+94772345678",
    PhoneNumber: "+94772345678",
    status: EvOwnerStatus.INACTIVE,
    isActive: false,
    IsActive: false,
    createdAt: new Date("2024-01-18"),
    updatedAt: new Date("2024-01-19"),
  },
];

const mockStations: ChargingStation[] = [
  {
    id: "1",
    name: "Colombo City Station",
    location: {
      address: "123 Main Street, Colombo 01",
      city: "Colombo",
      latitude: 6.9271,
      longitude: 79.8612,
    },
    type: StationType.DC,
    totalSlots: 6,
    availableSlots: 3,
    pricePerHour: 150.0,
    status: StationStatus.ACTIVE,
    operatorId: "op1",
    schedule: [
      {
        dayOfWeek: DayOfWeek.MONDAY,
        isOpen: true,
        timeSlots: [{ startTime: "06:00", endTime: "22:00" }],
      },
      {
        dayOfWeek: DayOfWeek.TUESDAY,
        isOpen: true,
        timeSlots: [{ startTime: "06:00", endTime: "22:00" }],
      },
      {
        dayOfWeek: DayOfWeek.WEDNESDAY,
        isOpen: true,
        timeSlots: [{ startTime: "06:00", endTime: "22:00" }],
      },
      {
        dayOfWeek: DayOfWeek.THURSDAY,
        isOpen: true,
        timeSlots: [{ startTime: "06:00", endTime: "22:00" }],
      },
      {
        dayOfWeek: DayOfWeek.FRIDAY,
        isOpen: true,
        timeSlots: [{ startTime: "06:00", endTime: "22:00" }],
      },
      {
        dayOfWeek: DayOfWeek.SATURDAY,
        isOpen: true,
        timeSlots: [{ startTime: "06:00", endTime: "22:00" }],
      },
      {
        dayOfWeek: DayOfWeek.SUNDAY,
        isOpen: false,
        timeSlots: [],
      },
    ],
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    name: "Kandy Mall Station",
    location: {
      address: "456 Hill Street, Kandy",
      city: "Kandy",
      latitude: 7.2906,
      longitude: 80.6337,
    },
    type: StationType.AC,
    totalSlots: 4,
    availableSlots: 2,
    pricePerHour: 100.0,
    status: StationStatus.ACTIVE,
    operatorId: "op2",
    schedule: DEFAULT_SCHEDULE,
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-12"),
  },
  {
    id: "3",
    name: "Galle Harbor Station",
    location: {
      address: "789 Harbor Road, Galle",
      city: "Galle",
      latitude: 6.0535,
      longitude: 80.221,
    },
    type: StationType.DC,
    totalSlots: 8,
    availableSlots: 5,
    pricePerHour: 175.0,
    status: StationStatus.MAINTENANCE,
    operatorId: "op1",
    schedule: DEFAULT_SCHEDULE,
    createdAt: new Date("2024-01-08"),
    updatedAt: new Date("2024-01-16"),
  },
];
const mockBookings: Booking[] = [
  {
    id: "1",
    evOwnerId: "1",
    evOwnerName: "John Doe",
    evOwnerNic: "123456789V",
    stationId: "1",
    stationName: "Central Mall Station",
    stationLocation: "Colombo 07",
    slotNumber: 1,
    reservationDate: "2024-12-28",
    reservationTime: "10:00",
    duration: 120,
    status: BookingStatus.APPROVED,
    createdAt: "2024-12-24T08:00:00Z",
    updatedAt: "2024-12-24T08:30:00Z",
    qrCode: "QR-000001",
    notes: "Need fast charging",
  },
  {
    id: "2",
    evOwnerId: "2",
    evOwnerName: "Sarah Johnson",
    evOwnerNic: "987654321V",
    stationId: "2",
    stationName: "Airport Express Station",
    stationLocation: "Colombo 01",
    slotNumber: 2,
    reservationDate: "2024-12-30",
    reservationTime: "14:00",
    duration: 180,
    status: BookingStatus.PENDING,
    createdAt: "2024-12-24T09:00:00Z",
    updatedAt: "2024-12-24T09:00:00Z",
    notes: "Regular charging session",
  },
  {
    id: "3",
    evOwnerId: "1",
    evOwnerName: "John Doe",
    evOwnerNic: "123456789V",
    stationId: "1",
    stationName: "Central Mall Station",
    stationLocation: "Colombo 07",
    slotNumber: 3,
    reservationDate: "2024-12-26",
    reservationTime: "16:30",
    duration: 90,
    status: BookingStatus.COMPLETED,
    createdAt: "2024-12-22T12:00:00Z",
    updatedAt: "2024-12-26T17:00:00Z",
    qrCode: "QR-000003",
  },
  {
    id: "4",
    evOwnerId: "3",
    evOwnerName: "Mike Wilson",
    evOwnerNic: "456789123V",
    stationId: "3",
    stationName: "Highway Rest Stop",
    stationLocation: "Gampaha",
    slotNumber: 1,
    reservationDate: "2024-12-29",
    reservationTime: "08:00",
    duration: 60,
    status: BookingStatus.CANCELLED,
    createdAt: "2024-12-23T15:00:00Z",
    updatedAt: "2024-12-24T10:00:00Z",
    notes: "Cancelled due to travel change",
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
export const handlers = [
  http.post("/api/auth/login", async ({ request }) => {
    try {
      const body = (await request.json()) as {
        email: string;
        password: string;
      };
      const { email, password } = body;

      if (
        (email === "teran8777@gmail.com" && password === "password") ||
        (email === "master@dulanga.com" && password === "password")
      ) {
        const user = {
          id: "admin1",
          name: "Teran Sarathchandra",
          email: email,
          role:
            email === "teran8777@gmail.com" ? "Backoffice" : "StationOperator",
          permissions: ["users:read", "users:write"],
          createdAt: "2024-01-01T00:00:00Z",
          lastLogin: new Date().toISOString(),
        };

        return new Response(
          JSON.stringify({
            user,
            message: "Login successful",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      return new Response(
        JSON.stringify({
          error: "Invalid email or password",
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    } catch {
      return new Response(
        JSON.stringify({
          error: "Invalid request format",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  }),

  http.post("/api/auth/logout", async () => {
    return new Response(
      JSON.stringify({
        data: { message: "Logout successful" },
        success: true,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  }),

  http.get("/api/auth/me", async () => {
    const user = {
      id: "admin1",
      name: "Teran Sarathchandra",
      email: "teran8777@gmail.com",
      role: "Backoffice",
      permissions: ["users:read", "users:write"],
      createdAt: "2024-01-01T00:00:00Z",
      lastLogin: new Date().toISOString(),
    };

    return new Response(
      JSON.stringify({
        data: user,
        success: true,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  }),

  http.post("*/users/login", async ({ request }) => {
    try {
      const body = (await request.json()) as {
        email: string;
        password: string;
      };
      const { email, password } = body;
      const mockJwtToken =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2NzZkN2Y1OTEwNTQ4ZTc5ZDYwZWQyZTMiLCJlbWFpbCI6InRlcmFuODc3N0BnbWFpbC5jb20iLCJmaXJzdE5hbWUiOiJUZXJhbiIsImxhc3ROYW1lIjoiU2FyYXRoY2hhbmRyYSIsInJvbGUiOiJCYWNrb2ZmaWNlIiwicGVybWlzc2lvbnMiOlsidXNlcnM6cmVhZCIsInVzZXJzOndyaXRlIiwiZXYtb3duZXJzOnJlYWQiLCJldi1vd25lcnM6d3JpdGUiXSwiaWF0IjoxNzM1MzEzMDAwLCJleHAiOjk5OTk5OTk5OTksImlzcyI6ImV2LWNoYXJnaW5nLWFwaSIsImF1ZCI6ImV2LWNoYXJnaW5nLWNsaWVudCJ9.mockSignature";
      if (
        (email === "teran8777@gmail.com" && password === "password") ||
        (email === "master@dulanga.com" && password === "password")
      ) {
        return new Response(JSON.stringify(mockJwtToken), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({ title: "Invalid email or password" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    } catch {
      return new Response(JSON.stringify({ title: "Invalid request format" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
  }),
  http.post("*/users/register", async ({ request }) => {
    try {
      (await request.json()) as {
        email: string;
        firstName: string;
        lastName: string;
        password: string;
      };
      return new Response(JSON.stringify("676d7f591054e8e79d60ed2e3"), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch {
      return new Response(JSON.stringify({ title: "Invalid request format" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
  }),
  http.get("/api/ev-owners", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status") || "";
    let filteredOwners = [...mockEvOwners];
    if (search) {
      filteredOwners = searchItems(filteredOwners, search, [
        "firstName",
        "lastName",
        "email",
        "nic",
      ]);
    }
    if (status) {
      if (status === "active") {
        filteredOwners = filteredOwners.filter(
          owner => owner.IsActive === true
        );
      } else if (status === "inactive") {
        filteredOwners = filteredOwners.filter(
          owner => owner.IsActive === false
        );
      } else {
        filteredOwners = filteredOwners.filter(
          owner => owner.status === status
        );
      }
    }
    const result = paginate(filteredOwners, page, limit);
    return HttpResponse.json({
      data: result,
    } as ApiResponse<PaginatedResponse<EvOwner>>);
  }),
  http.post("/api/ev-owners", async ({ request }) => {
    const data = (await request.json()) as Partial<EvOwner>;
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
      phoneNumber: data.phone || "",
      PhoneNumber: data.phone || "",
      status: EvOwnerStatus.ACTIVE,
      isActive: true,
      IsActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockEvOwners.push(newEvOwner);
    return HttpResponse.json(
      mockResponse(newEvOwner, 201) as ApiResponse<EvOwner>
    );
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
    return HttpResponse.json(mockResponse(evOwner) as ApiResponse<EvOwner>);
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
    return HttpResponse.json(
      mockResponse(mockEvOwners[evOwnerIndex]) as ApiResponse<EvOwner>
    );
  }),
  http.get("/api/stations", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";
    const type = url.searchParams.get("type") || "";
    let filteredStations = [...mockStations];
    if (search) {
      filteredStations = searchItems(filteredStations, search, ["name"]);
    }
    if (type) {
      filteredStations = filteredStations.filter(
        station => station.type === type
      );
    }
    const result = paginate(filteredStations, page, limit);
    return HttpResponse.json(
      mockResponse(result) as ApiResponse<PaginatedResponse<ChargingStation>>
    );
  }),
  http.get("/api/bookings", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status") || "";
    const stationId = url.searchParams.get("stationId") || "";
    let filteredBookings = [...mockBookings];
    if (search) {
      filteredBookings = searchItems(filteredBookings, search, [
        "id",
        "qrCode",
      ]);
    }
    if (status) {
      filteredBookings = filteredBookings.filter(
        booking => booking.status === status
      );
    }
    if (stationId) {
      filteredBookings = filteredBookings.filter(
        booking => booking.stationId === stationId
      );
    }
    const result = paginate(filteredBookings, page, limit);
    return HttpResponse.json(mockResponse(result));
  }),
  http.post("/api/bookings", async ({ request }) => {
    const body = (await request.json()) as {
      evOwnerId: string;
      stationId: string;
      slotNumber: number;
      reservationDate: string;
      reservationTime: string;
      duration: number;
      notes?: string;
    };
    const reservationDateTime = new Date(
      `${body.reservationDate}T${body.reservationTime}`
    );
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    if (reservationDateTime > sevenDaysFromNow) {
      return HttpResponse.json(
        {
          success: false,
          message: "Booking must be within 7 days from today",
          data: null,
        },
        { status: 400 }
      );
    }
    if (reservationDateTime <= now) {
      return HttpResponse.json(
        {
          success: false,
          message: "Booking cannot be in the past",
          data: null,
        },
        { status: 400 }
      );
    }
    const evOwner = mockEvOwners.find(owner => owner.id === body.evOwnerId);
    const station = mockStations.find(s => s.id === body.stationId);
    if (!evOwner || !station) {
      return HttpResponse.json(
        {
          success: false,
          message: "Invalid EV Owner or Station",
          data: null,
        },
        { status: 400 }
      );
    }
    const newBooking: Booking = {
      id: (mockBookings.length + 1).toString(),
      evOwnerId: body.evOwnerId,
      evOwnerName: `${evOwner.firstName} ${evOwner.lastName}`,
      evOwnerNic: evOwner.nic,
      stationId: body.stationId,
      stationName: station.name,
      stationLocation: `${station.location.address}, ${station.location.city}`,
      slotNumber: body.slotNumber,
      reservationDate: body.reservationDate,
      reservationTime: body.reservationTime,
      duration: body.duration,
      status: BookingStatus.PENDING,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(body.notes && { notes: body.notes }),
    };
    mockBookings.push(newBooking);
    return HttpResponse.json(mockResponse(newBooking, 201));
  }),
  http.put("/api/bookings/:id", async ({ params, request }) => {
    const bookingId = params.id as string;
    const body = (await request.json()) as {
      reservationDate?: string;
      reservationTime?: string;
      duration?: number;
      notes?: string;
    };
    const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "Booking not found",
          data: null,
        },
        { status: 404 }
      );
    }
    const booking = mockBookings[bookingIndex];
    const originalDateTime = new Date(
      `${booking.reservationDate}T${booking.reservationTime}`
    );
    const now = new Date();
    const twelveHoursFromNow = new Date(now.getTime() + 12 * 60 * 60 * 1000);
    if (originalDateTime <= twelveHoursFromNow) {
      return HttpResponse.json(
        {
          success: false,
          message:
            "Booking cannot be modified within 12 hours of reservation time",
          data: null,
        },
        { status: 400 }
      );
    }
    if (body.reservationDate || body.reservationTime) {
      const newDate = body.reservationDate || booking.reservationDate;
      const newTime = body.reservationTime || booking.reservationTime;
      const newDateTime = new Date(`${newDate}T${newTime}`);
      const sevenDaysFromNow = new Date(
        now.getTime() + 7 * 24 * 60 * 60 * 1000
      );
      if (newDateTime > sevenDaysFromNow) {
        return HttpResponse.json(
          {
            success: false,
            message: "Booking must be within 7 days from today",
            data: null,
          },
          { status: 400 }
        );
      }
    }
    const updatedBooking = {
      ...booking,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    mockBookings[bookingIndex] = updatedBooking;
    return HttpResponse.json(mockResponse(updatedBooking));
  }),
  http.delete("/api/bookings/:id", ({ params }) => {
    const bookingId = params.id as string;
    const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "Booking not found",
          data: null,
        },
        { status: 404 }
      );
    }
    const booking = mockBookings[bookingIndex];
    const reservationDateTime = new Date(
      `${booking.reservationDate}T${booking.reservationTime}`
    );
    const now = new Date();
    const twelveHoursFromNow = new Date(now.getTime() + 12 * 60 * 60 * 1000);
    if (reservationDateTime <= twelveHoursFromNow) {
      return HttpResponse.json(
        {
          success: false,
          message:
            "Booking cannot be cancelled within 12 hours of reservation time",
          data: null,
        },
        { status: 400 }
      );
    }
    const cancelledBooking = {
      ...booking,
      status: BookingStatus.CANCELLED,
      updatedAt: new Date().toISOString(),
    };
    mockBookings[bookingIndex] = cancelledBooking;
    return HttpResponse.json(mockResponse(cancelledBooking));
  }),
  http.post("/api/bookings/:id/approve", ({ params }) => {
    const bookingId = params.id as string;
    const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "Booking not found",
          data: null,
        },
        { status: 404 }
      );
    }
    const booking = mockBookings[bookingIndex];
    if (booking.status !== BookingStatus.PENDING) {
      return HttpResponse.json(
        {
          success: false,
          message: "Only pending bookings can be approved",
          data: null,
        },
        { status: 400 }
      );
    }
    const approvedBooking = {
      ...booking,
      status: BookingStatus.APPROVED,
      qrCode: `QR-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    mockBookings[bookingIndex] = approvedBooking;
    return HttpResponse.json(mockResponse(approvedBooking));
  }),
  http.post("/api/bookings/:id/reject", ({ params }) => {
    const bookingId = params.id as string;
    const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "Booking not found",
          data: null,
        },
        { status: 404 }
      );
    }
    const booking = mockBookings[bookingIndex];
    if (booking.status !== BookingStatus.PENDING) {
      return HttpResponse.json(
        {
          success: false,
          message: "Only pending bookings can be rejected",
          data: null,
        },
        { status: 400 }
      );
    }
    const rejectedBooking = {
      ...booking,
      status: BookingStatus.REJECTED,
      updatedAt: new Date().toISOString(),
    };
    mockBookings[bookingIndex] = rejectedBooking;
    return HttpResponse.json(mockResponse(rejectedBooking));
  }),
  http.get("/api/users", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";
    let filteredUsers = [...mockUsers];
    if (search) {
      filteredUsers = searchItems(filteredUsers, search, [
        "firstName",
        "lastName",
        "email",
      ]);
    }
    const result = paginate(filteredUsers, page, limit);
    return HttpResponse.json(mockResponse(result));
  }),
  http.patch("/api/ev-owners/:id/status", async ({ params, request }) => {
    const { id } = params;
    const { status, reason: _reason } = (await request.json()) as {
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
    return HttpResponse.json(mockResponse(mockEvOwners[evOwnerIndex]));
  }),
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
    const hasActiveBookings = mockBookings.some(
      booking =>
        booking.evOwnerId === id &&
        [
          BookingStatus.PENDING,
          booking.status === BookingStatus.APPROVED || BookingStatus.PENDING,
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
    return HttpResponse.json(mockResponse(null));
  }),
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
    return HttpResponse.json(mockResponse({ updated: updatedOwners, errors }));
  }),
  http.get("/api/stations", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status");
    const type = url.searchParams.get("type");
    let filteredStations = [...mockStations];
    if (search) {
      const searchLower = search.toLowerCase();
      filteredStations = filteredStations.filter(
        station =>
          station.name.toLowerCase().includes(searchLower) ||
          station.location.address.toLowerCase().includes(searchLower) ||
          station.location.city.toLowerCase().includes(searchLower)
      );
    }
    if (status) {
      filteredStations = filteredStations.filter(
        station => station.status === status
      );
    }
    if (type) {
      filteredStations = filteredStations.filter(
        station => station.type === type
      );
    }
    const result = paginate(filteredStations, page, limit);
    return HttpResponse.json({
      data: result,
    } as ApiResponse<PaginatedResponse<ChargingStation>>);
  }),
  http.post("/api/stations", async ({ request }) => {
    const data = (await request.json()) as Partial<ChargingStation>;
    if (data.name && mockStations.some(station => station.name === data.name)) {
      return HttpResponse.json(
        {
          success: false,
          message: "A station with this name already exists",
          error: "NAME_ALREADY_EXISTS",
        },
        { status: 409 }
      );
    }
    const newStation: ChargingStation = {
      id: (mockStations.length + 1).toString(),
      name: data.name || "",
      location: data.location || {
        address: "",
        city: "",
        latitude: 0,
        longitude: 0,
      },
      type: data.type || StationType.AC,
      totalSlots: data.totalSlots || 4,
      availableSlots: data.totalSlots || 4,
      pricePerHour: data.pricePerHour || 100,
      status: StationStatus.ACTIVE,
      schedule: data.schedule || DEFAULT_SCHEDULE,
      operatorId: data.operatorId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockStations.push(newStation);
    return HttpResponse.json(mockResponse(newStation));
  }),
  http.get("/api/stations/:id", ({ params }) => {
    const { id } = params;
    const station = mockStations.find(s => s.id === id);
    if (!station) {
      return HttpResponse.json(
        {
          success: false,
          message: "Station not found",
          error: "STATION_NOT_FOUND",
        },
        { status: 404 }
      );
    }
    return HttpResponse.json(mockResponse(station));
  }),
  http.put("/api/stations/:id", async ({ params, request }) => {
    const { id } = params;
    const data = (await request.json()) as Partial<ChargingStation>;
    const stationIndex = mockStations.findIndex(s => s.id === id);
    if (stationIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "Station not found",
          error: "STATION_NOT_FOUND",
        },
        { status: 404 }
      );
    }
    if (
      data.name &&
      mockStations.some(s => s.name === data.name && s.id !== id)
    ) {
      return HttpResponse.json(
        {
          success: false,
          message: "A station with this name already exists",
          error: "NAME_ALREADY_EXISTS",
        },
        { status: 409 }
      );
    }
    const currentStation = mockStations[stationIndex];
    const updatedStation: ChargingStation = {
      ...currentStation,
      ...data,
      id: currentStation.id,
      updatedAt: new Date(),
    };
    if (updatedStation.availableSlots > updatedStation.totalSlots) {
      updatedStation.availableSlots = updatedStation.totalSlots;
    }
    mockStations[stationIndex] = updatedStation;
    return HttpResponse.json(mockResponse(updatedStation));
  }),
  http.delete("/api/stations/:id", ({ params }) => {
    const { id } = params;
    const stationIndex = mockStations.findIndex(s => s.id === id);
    if (stationIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "Station not found",
          error: "STATION_NOT_FOUND",
        },
        { status: 404 }
      );
    }
    const hasActiveBookings = mockBookings.some(
      booking =>
        booking.stationId === id &&
        (booking.status === BookingStatus.APPROVED ||
          booking.status === BookingStatus.PENDING)
    );
    if (hasActiveBookings) {
      return HttpResponse.json(
        {
          success: false,
          message: "Cannot deactivate station with active bookings",
          error: "HAS_ACTIVE_BOOKINGS",
        },
        { status: 400 }
      );
    }
    const station = mockStations[stationIndex];
    mockStations[stationIndex] = {
      ...station,
      status: StationStatus.INACTIVE,
      updatedAt: new Date(),
    };
    return HttpResponse.json(mockResponse(mockStations[stationIndex]));
  }),
  http.patch("/api/stations/:id/schedule", async ({ params, request }) => {
    const { id } = params;
    const { schedule } = (await request.json()) as {
      schedule: DailySchedule[];
    };
    const stationIndex = mockStations.findIndex(s => s.id === id);
    if (stationIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "Station not found",
          error: "STATION_NOT_FOUND",
        },
        { status: 404 }
      );
    }
    mockStations[stationIndex] = {
      ...mockStations[stationIndex],
      schedule,
      updatedAt: new Date(),
    };
    return HttpResponse.json(mockResponse(mockStations[stationIndex]));
  }),
  http.patch("/api/stations/:id/slots", async ({ params, request }) => {
    const { id } = params;
    const { availableSlots } = (await request.json()) as {
      availableSlots: number;
    };
    const stationIndex = mockStations.findIndex(s => s.id === id);
    if (stationIndex === -1) {
      return HttpResponse.json(
        {
          success: false,
          message: "Station not found",
          error: "STATION_NOT_FOUND",
        },
        { status: 404 }
      );
    }
    const station = mockStations[stationIndex];
    if (availableSlots < 0 || availableSlots > station.totalSlots) {
      return HttpResponse.json(
        {
          success: false,
          message: `Available slots must be between 0 and ${station.totalSlots}`,
          error: "INVALID_SLOT_COUNT",
        },
        { status: 400 }
      );
    }
    mockStations[stationIndex] = {
      ...station,
      availableSlots,
      updatedAt: new Date(),
    };
    return HttpResponse.json(mockResponse(mockStations[stationIndex]));
  }),
];
