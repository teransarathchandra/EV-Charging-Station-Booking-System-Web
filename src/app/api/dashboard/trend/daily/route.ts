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
    const days = searchParams.get("days") || "7";

    const { data, error, status } = await backendApi.get(
      `${API_ENDPOINTS.DASHBOARD.DAILY_TREND}?days=${days}`
    );

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to fetch daily trend data",
        status
      );
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("Dashboard daily trend error:", error);
    return createErrorResponse("Failed to fetch daily trend data", 500);
  }
}
