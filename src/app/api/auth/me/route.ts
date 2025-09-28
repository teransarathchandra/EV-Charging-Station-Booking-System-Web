import { createErrorResponse, createSuccessResponse } from "@/lib/api/backend";
import { getCurrentUser } from "@/lib/auth-server";
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return createErrorResponse("Not authenticated", 401);
    }
    return createSuccessResponse(user);
  } catch (error) {
    console.error("Auth check error:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
