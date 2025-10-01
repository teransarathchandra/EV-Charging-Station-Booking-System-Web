import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import { updateUserSchema } from "@/lib/validations/user-schema";

interface RouteContext {
  params: {
    id: string;
  };
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = context.params;
    const body = await request.json();

    // Add the ID to the body for validation
    const dataWithId = { ...body, id };

    // Validate request body
    const validationResult = updateUserSchema.safeParse(dataWithId);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map(issue => `${issue.path.join(".")}: ${issue.message}`)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    const userData = validationResult.data;

    const { data, error, status } = await backendApi.put(
      `${API_ENDPOINTS.USERS.UPDATE}/${id}`,
      userData
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to update user", status);
    }

    return createSuccessResponse(data);
  } catch (error) {
    console.error("Update user API error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}
