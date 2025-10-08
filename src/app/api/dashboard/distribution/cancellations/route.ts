import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const days = searchParams.get("days") || "30";

    const { data, error, status } = await backendApi.get(
      `${API_ENDPOINTS.DASHBOARD.CANCELLATION_REASONS}?days=${days}`
    );

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to fetch cancellation reasons data",
        status
      );
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("Dashboard cancellation reasons error:", error);
    return createErrorResponse(
      "Failed to fetch cancellation reasons data",
      500
    );
  }
}
