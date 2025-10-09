import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";

export async function GET() {
  try {
    const { data, error, status } = await backendApi.get(
      API_ENDPOINTS.DASHBOARD.STATUS_DISTRIBUTION
    );

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to fetch booking status distribution data",
        status
      );
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("Dashboard status distribution error:", error);
    return createErrorResponse(
      "Failed to fetch booking status distribution data",
      500
    );
  }
}
