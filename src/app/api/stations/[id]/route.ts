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
} from "@/lib/api/station-transformer";
import { UpdateStationSchema } from "@/types/station";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.get<BackendStation>(
      API_ENDPOINTS.STATIONS.DETAIL(id)
    );

    if (error || !data) {
      return createErrorResponse(error || "Station not found", status);
    }

    // Transform backend response to frontend format
    const transformedStation = transformStationResponse(data);

    return createSuccessResponse(transformedStation, status);
  } catch (error) {
    console.error("[API] Failed to fetch station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Validate request body
    const validationResult = UpdateStationSchema.safeParse({ ...body, id });
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map((issue: { message: string }) => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    // Remove id from the update data
    const { id: _, ...updateData } = validationResult.data;

    const { data, error, status } = await backendApi.put<BackendStation>(
      API_ENDPOINTS.STATIONS.UPDATE(id),
      updateData
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to update station", status);
    }

    // Transform backend response to frontend format
    const transformedStation = transformStationResponse(data);

    return createSuccessResponse(transformedStation, status);
  } catch (error) {
    console.error("[API] Failed to update station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.delete<BackendStation>(
      API_ENDPOINTS.STATIONS.DELETE(id)
    );

    if (error) {
      return createErrorResponse(error || "Failed to delete station", status);
    }

    // Transform backend response to frontend format if data exists
    const transformedStation = data ? transformStationResponse(data) : null;

    return createSuccessResponse(transformedStation, status);
  } catch (error) {
    console.error("[API] Failed to delete station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
