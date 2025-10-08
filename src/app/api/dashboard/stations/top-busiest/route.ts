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
    const limit = searchParams.get("limit") || "5";

    const { data, error, status } = await backendApi.get(
      `${API_ENDPOINTS.DASHBOARD.TOP_BUSIEST_STATIONS}?limit=${limit}`
    );

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to fetch busiest stations data",
        status
      );
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("Dashboard busiest stations error:", error);
    return createErrorResponse("Failed to fetch busiest stations data", 500);
  }
}
