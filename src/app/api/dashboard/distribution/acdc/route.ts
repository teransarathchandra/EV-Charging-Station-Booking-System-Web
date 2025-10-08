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
      `${API_ENDPOINTS.DASHBOARD.AC_DC_DISTRIBUTION}?days=${days}`
    );

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to fetch AC/DC distribution data",
        status
      );
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("Dashboard AC/DC distribution error:", error);
    return createErrorResponse("Failed to fetch AC/DC distribution data", 500);
  }
}
