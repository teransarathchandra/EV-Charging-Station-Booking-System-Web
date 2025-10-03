import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import { buildApiEndpointWithParams } from "@/lib/api/parameter-mapper";
import type { ChargingStation, PaginatedResponse } from "@/types";
import { CreateStationSchema } from "@/types/station";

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
      API_ENDPOINTS.STATIONS.LIST,
      frontendParams,
      "stations"
    );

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

    const validationResult = CreateStationSchema.safeParse(body);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map((issue: { message: string }) => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    const stationData = {
      ...validationResult.data,
      stationType: validationResult.data.type,
      createdBy: "507f1f77bcf86cd799439011",
    };

    const { data, error, status } = await backendApi.post<ChargingStation>(
      API_ENDPOINTS.STATIONS.CREATE,
      stationData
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
