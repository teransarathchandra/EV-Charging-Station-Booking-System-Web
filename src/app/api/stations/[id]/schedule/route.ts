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

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { data, error, status } = await backendApi.put<BackendStation>(
      API_ENDPOINTS.STATIONS.SCHEDULE(id),
      body
    );

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to update station schedule",
        status
      );
    }

    // Transform backend response to frontend format
    const transformedStation = transformStationResponse(data);

    return createSuccessResponse(transformedStation, status);
  } catch (error) {
    console.error("[API] Failed to update station schedule:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
