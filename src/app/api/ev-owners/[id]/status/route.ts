import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import { EvOwnerStatus } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
): Promise<Response> {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const nic = id;

    let endpoint: string;

    if (
      status === EvOwnerStatus.INACTIVE ||
      status === EvOwnerStatus.DEACTIVATED
    ) {
      endpoint = API_ENDPOINTS.EV_OWNERS.DEACTIVATE(nic);
    } else if (
      status === EvOwnerStatus.ACTIVE ||
      status === EvOwnerStatus.REACTIVATED
    ) {
      endpoint = API_ENDPOINTS.EV_OWNERS.REACTIVATE(nic);
    } else {
      return createErrorResponse("Invalid status transition", 400);
    }

    const { error, status: apiStatus } = await backendApi.post(endpoint, {});

    if (error) {
      return createErrorResponse(error, apiStatus);
    }

    // For now, return a success response without fetching updated data
    // In a real implementation, we would fetch the updated EV owner
    return createSuccessResponse({ success: true }, 200);
  } catch (error) {
    console.error("[API] Failed to change EV owner status:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
