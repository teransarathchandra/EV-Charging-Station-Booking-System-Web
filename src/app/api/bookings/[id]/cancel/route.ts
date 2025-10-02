import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Extract cancelledBy from request body for the backend
    const cancelledBy = body.cancelledBy || body.userId;

    const { data, error, status } = await backendApi.post(
      API_ENDPOINTS.BOOKINGS.CANCEL(id),
      {
        cancelledBy,
      }
    );

    if (error) {
      return createErrorResponse(error, status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to cancel booking:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
