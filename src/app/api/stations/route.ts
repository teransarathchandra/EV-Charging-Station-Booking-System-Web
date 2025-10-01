import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { ChargingStation, PaginatedResponse } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Forward all query parameters to backend
    const backendParams = new URLSearchParams();
    searchParams.forEach((value, key) => {
      backendParams.set(key, value);
    });

    const endpoint = `${API_ENDPOINTS.STATIONS.LIST}?${backendParams}`;
    const { data, error, status } =
      await backendApi.get<PaginatedResponse<ChargingStation>>(endpoint);

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch stations", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to fetch stations:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { data, error, status } = await backendApi.post<ChargingStation>(
      API_ENDPOINTS.STATIONS.CREATE,
      body
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to create station", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to create station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
