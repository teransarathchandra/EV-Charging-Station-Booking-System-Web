import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { PlaceDetailsResponse } from "@/types/maps";

interface RouteParams {
  params: Promise<{
    placeId: string;
  }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { placeId } = await params;

    if (!placeId) {
      return createErrorResponse("Place ID is required", 400);
    }

    // Call backend API using API_ENDPOINTS
    const endpoint = API_ENDPOINTS.MAPS.PLACE_DETAILS(placeId);
    const { data, error, status } =
      await backendApi.get<PlaceDetailsResponse>(endpoint);

    if (error) {
      return createErrorResponse(error, status || 500);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("Error in maps/places/[placeId] API route:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
