import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { EvOwner, PaginatedResponse } from "@/types";
import { createEvOwnerSchema } from "@/types/ev-owner";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const backendParams = new URLSearchParams();
    searchParams.forEach((value, key) => {
      backendParams.set(key, value);
    });

    const endpoint = `${API_ENDPOINTS.EV_OWNERS.LIST}?${backendParams}`;
    const { data, error, status } =
      await backendApi.get<PaginatedResponse<EvOwner>>(endpoint);

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch EV owners", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to fetch EV owners:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validationResult = createEvOwnerSchema.safeParse(body);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map(issue => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    const { data, error, status } = await backendApi.post<EvOwner>(
      API_ENDPOINTS.EV_OWNERS.CREATE,
      validationResult.data
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to create EV owner", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to create EV owner:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
