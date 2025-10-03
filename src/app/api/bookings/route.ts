import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import { buildApiEndpointWithParams } from "@/lib/api/parameter-mapper";
import type { Booking, PaginatedResponse } from "@/types";
import { createBookingSchema } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const frontendParams: Record<string, string | number> = {};
    searchParams.forEach((value, key) => {
      if (key === "page" || key === "pageSize") {
        frontendParams[key] = parseInt(value, 10);
      } else {
        frontendParams[key] = value;
      }
    });

    const endpoint = buildApiEndpointWithParams(
      API_ENDPOINTS.BOOKINGS.LIST,
      frontendParams,
      "bookings"
    );
    const { data, error, status } =
      await backendApi.get<PaginatedResponse<Booking>>(endpoint);

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch bookings", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to fetch bookings:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validationResult = createBookingSchema.safeParse(body);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map(issue => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    const { data, error, status } = await backendApi.post<Booking>(
      API_ENDPOINTS.BOOKINGS.CREATE,
      validationResult.data
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to create booking", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to create booking:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
