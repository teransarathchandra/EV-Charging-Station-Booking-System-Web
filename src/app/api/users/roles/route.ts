import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";

export async function GET() {
  try {
    const { data, error, status } = await backendApi.get("user-roles");

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch user roles", status);
    }

    return createSuccessResponse(data);
  } catch (error) {
    console.error("Get user roles API error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}
