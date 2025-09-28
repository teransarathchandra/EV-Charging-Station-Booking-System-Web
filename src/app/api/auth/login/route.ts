import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import {
  setAuthCookie,
  jwtPayloadToUser,
  decodeJwtToken,
} from "@/lib/auth-server";
import { loginSchema, type BackendAuthResponse } from "@/lib/validations/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validationResult = loginSchema.safeParse(body);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map(issue => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    const { email, password } = validationResult.data;

    const { data, error, status } = await backendApi.post<BackendAuthResponse>(
      API_ENDPOINTS.USERS.LOGIN,
      {
        email,
        password,
      }
    );

    if (error || !data) {
      return createErrorResponse(error || "Login failed", status);
    }

    const jwtToken = typeof data === "string" ? data : data.token;

    if (!jwtToken) {
      return createErrorResponse(
        "Invalid response from authentication service",
        500
      );
    }

    const payload = decodeJwtToken(jwtToken);

    if (!payload) {
      return createErrorResponse("Invalid authentication token", 500);
    }

    const user = jwtPayloadToUser(payload);

    if (!user) {
      return createErrorResponse("Failed to process user information", 500);
    }

    await setAuthCookie(jwtToken);
    return createSuccessResponse({
      user,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Login error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}
