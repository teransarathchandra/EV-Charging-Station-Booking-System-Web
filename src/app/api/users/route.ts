import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import { buildApiEndpointWithParams } from "@/lib/api/parameter-mapper";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const frontendParams: Record<string, string | number> = {};
    searchParams.forEach((value, key) => {
      if (key === "page" || key === "pageSize") {
        frontendParams[key] = parseInt(value, 10);
      } else {
        frontendParams[key] = value;
      }
    });

    const endpoint = buildApiEndpointWithParams(
      API_ENDPOINTS.USERS.LIST,
      frontendParams,
      "users"
    );

    const { data, error, status } = await backendApi.get(endpoint);

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch users", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to fetch users:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
