import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";

export async function GET() {
  try {
    const { data, error, status } = await backendApi.get(
      API_ENDPOINTS.USERS.ROLES
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch user roles", status);
    }

    return createSuccessResponse(data);
  } catch (error) {
    console.error("Get user roles API error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}
