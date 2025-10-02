import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import { createUserSchema } from "@/lib/validations/user-schema";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validationResult = createUserSchema.safeParse(body);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map(issue => `${issue.path.join(".")}: ${issue.message}`)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    const userData = validationResult.data;

    const { data, error, status } = await backendApi.post(
      API_ENDPOINTS.USERS.REGISTER,
      userData
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to create user", status);
    }

    return createSuccessResponse(data);
  } catch (error) {
    console.error("Create user API error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}
