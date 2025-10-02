import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!id) {
      return createErrorResponse("User ID is required", 400);
    }

    const { data, error, status } = await backendApi.post(
      API_ENDPOINTS.USERS.DEACTIVATE(id),
      {}
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to deactivate user", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to deactivate user:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
