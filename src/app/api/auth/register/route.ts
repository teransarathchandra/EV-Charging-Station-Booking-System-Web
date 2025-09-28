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
import {
  registerSchema,
  type BackendAuthResponse,
} from "@/lib/validations/auth";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map(issue => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }
    const { email, firstName, lastName, password } = validationResult.data;
    const { data, error, status } = await backendApi.post<BackendAuthResponse>(
      API_ENDPOINTS.USERS.REGISTER,
      {
        email,
        firstName,
        lastName,
        password,
      }
    );
    if (error || !data) {
      if (status === 403) {
        return createErrorResponse(
          "Registration requires administrator permissions",
          403
        );
      }
      return createErrorResponse(error || "Registration failed", status);
    }
    const autoLogin = process.env.AUTH_AUTO_LOGIN_ON_REGISTER === "true";
    if (autoLogin) {
      const loginResult = await backendApi.post<BackendAuthResponse>(
        API_ENDPOINTS.USERS.LOGIN,
        {
          email,
          password,
        }
      );
      if (loginResult.data && !loginResult.error) {
        const jwtToken =
          typeof loginResult.data === "string"
            ? loginResult.data
            : loginResult.data.token;
        if (jwtToken) {
          const payload = decodeJwtToken(jwtToken);
          if (payload) {
            const user = jwtPayloadToUser(payload);
            if (user) {
              await setAuthCookie(jwtToken);
              return createSuccessResponse({
                user,
                message: "Registration and login successful",
              });
            }
          }
        }
      }
    }
    return createSuccessResponse({
      message: "Registration successful. Please log in.",
      userId: data,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
}
