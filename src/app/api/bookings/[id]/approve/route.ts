import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Call backend approve endpoint - use bookings/{id}/approve directly
    const endpoint = `bookings/${id}/approve`;

    const { data, error, status } = await backendApi.post(endpoint, {});

    if (error) {
      return createErrorResponse(error, status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to approve booking:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
