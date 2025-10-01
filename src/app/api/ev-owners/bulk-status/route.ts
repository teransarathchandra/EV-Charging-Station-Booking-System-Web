import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { EvOwner } from "@/types";

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body structure
    if (!body.ids || !Array.isArray(body.ids) || !body.status) {
      return createErrorResponse(
        "Invalid request body. Must include 'ids' array and 'status'",
        400
      );
    }

    const { data, error, status } = await backendApi.put<{
      updated: EvOwner[];
      errors: string[];
    }>(`${API_ENDPOINTS.EV_OWNERS.LIST}/bulk-status`, body);

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to update EV owner statuses",
        status
      );
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to update EV owner statuses:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
