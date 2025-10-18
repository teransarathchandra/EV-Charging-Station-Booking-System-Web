import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import {
  decodeJwtToken,
  jwtPayloadToUser,
  setAuthCookie,
} from "@/lib/auth-server";
import {
  googleSignInSchema,
  type BackendGoogleAuthResponse,
} from "@/lib/validations/auth";
import type { User } from "@/types/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = googleSignInSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage = validation.error.issues
        .map(issue => issue.message)
        .join(", ");

      return createErrorResponse(errorMessage, 400);
    }

    const { idToken } = validation.data;

    const { data, error, status } =
      await backendApi.post<BackendGoogleAuthResponse>(
        API_ENDPOINTS.AUTH.GOOGLE_SIGN_IN,
        {
          idToken,
        }
      );

    if (error || !data) {
      return createErrorResponse(error || "Google sign-in failed", status);
    }

    const { accessToken } = data;

    if (!accessToken) {
      return createErrorResponse(
        "Authentication token is missing in the response",
        500
      );
    }

    const payload = decodeJwtToken(accessToken);
    const userFromToken = payload ? jwtPayloadToUser(payload) : null;

    let user: User | null = userFromToken;

    if (!user && data.user) {
      user = {
        id: data.user.id,
        email: data.user.email,
        name:
          `${data.user.firstName ?? ""} ${data.user.lastName ?? ""}`.trim() ||
          data.user.email,
        role: data.user.role,
        permissions: [],
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      };
    }

    if (!user) {
      return createErrorResponse(
        "Failed to process user information from Google sign-in",
        500
      );
    }

    await setAuthCookie(accessToken);

    return createSuccessResponse({
      user,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Google sign-in error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}
