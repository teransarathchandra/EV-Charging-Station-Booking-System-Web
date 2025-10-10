import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import { buildApiEndpointWithParams } from "@/lib/api/parameter-mapper";
import type { PlaceAutocompleteResponse } from "@/types/maps";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    if (!query) {
      return createErrorResponse("Query parameter is required", 400);
    }

    // Build endpoint with query parameter mapped to 'input' for backend
    const frontendParams = { input: query };
    const endpoint = buildApiEndpointWithParams(
      API_ENDPOINTS.MAPS.PLACES,
      frontendParams,
      "maps"
    );

    const { data, error, status } =
      await backendApi.get<PlaceAutocompleteResponse>(endpoint);

    if (error) {
      return createErrorResponse(error, status || 500);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("Error in maps/places API route:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
