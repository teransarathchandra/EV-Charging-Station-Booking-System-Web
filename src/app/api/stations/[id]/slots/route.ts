import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { ChargingStation } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { data, error, status } = await backendApi.put<ChargingStation>(
      API_ENDPOINTS.STATIONS.UPDATE(id), // Use UPDATE endpoint for slot availability updates
      body
    );

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to update slot availability",
        status
      );
    }

    // Backend now returns data in the format frontend expects
    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to update station slots:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
