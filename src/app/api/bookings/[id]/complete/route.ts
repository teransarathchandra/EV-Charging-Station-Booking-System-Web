import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.post(
      API_ENDPOINTS.BOOKINGS.COMPLETE(id),
      {}
    );

    if (error) {
      return createErrorResponse(error, status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to complete booking:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
