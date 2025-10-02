import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Extract cancelledBy from request body for the backend
    const cancelledBy = body.cancelledBy || body.userId;

    // Call backend cancel endpoint
    const endpoint = `bookings/${id}/cancel`;

    const { data, error, status } = await backendApi.post(endpoint, {
      cancelledBy,
    });

    if (error) {
      return createErrorResponse(error, status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to cancel booking:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
