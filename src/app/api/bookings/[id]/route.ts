import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { Booking } from "@/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.get<Booking>(
      API_ENDPOINTS.BOOKINGS.DETAIL(id)
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch booking", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to fetch booking:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { data, error, status } = await backendApi.put<Booking>(
      API_ENDPOINTS.BOOKINGS.UPDATE(id),
      body
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to update booking", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to update booking:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { error, status } = await backendApi.delete(
      API_ENDPOINTS.BOOKINGS.DELETE(id)
    );

    if (error) {
      return createErrorResponse(error, status);
    }

    return createSuccessResponse({ success: true }, status);
  } catch (error) {
    console.error("[API] Failed to delete booking:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
