import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import {
  transformStationResponse,
  type BackendStation,
  type BackendPaginatedResponse,
} from "@/lib/api/station-transformer";
import type { ChargingStation, PaginatedResponse } from "@/types";
import { CreateStationSchema } from "@/types/station";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const backendParams = new URLSearchParams();
    searchParams.forEach((value, key) => {
      backendParams.set(key, value);
    });

    const endpoint = `${API_ENDPOINTS.STATIONS.LIST}?${backendParams}`;
    const { data, error, status } =
      await backendApi.get<BackendPaginatedResponse>(endpoint);

    if (error || !data) {
      return createErrorResponse(error || "Failed to fetch stations", status);
    }

    // Transform backend response to frontend format
    const transformedData: PaginatedResponse<ChargingStation> = {
      data: data.data.map(transformStationResponse),
      pagination: {
        page: data.pagination.page,
        limit: data.pagination.pageSize,
        total: data.pagination.total,
        totalPages: data.pagination.totalPages,
      },
      success: true,
      message: "Stations retrieved successfully",
    };

    return createSuccessResponse(transformedData, status);
  } catch (error) {
    console.error("[API] Failed to fetch stations:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validationResult = CreateStationSchema.safeParse(body);
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map((issue: { message: string }) => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    // Add current user ID as CreatedBy for backend compatibility
    // In a real implementation, this would come from the JWT token
    const stationData = {
      ...validationResult.data,
      stationType: validationResult.data.type, // Map type to stationType for backend
      createdBy: "507f1f77bcf86cd799439011", // Temporary ObjectId - should come from auth
    };

    const { data, error, status } = await backendApi.post<BackendStation>(
      API_ENDPOINTS.STATIONS.CREATE,
      stationData
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to create station", status);
    }

    // Transform backend response to frontend format
    const transformedStation = transformStationResponse(data);

    return createSuccessResponse(transformedStation, status);
  } catch (error) {
    console.error("[API] Failed to create station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
