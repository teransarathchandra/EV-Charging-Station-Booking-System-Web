import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
  handleApiResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { ChargingStation } from "@/types";
import { UpdateStationSchema } from "@/types/station";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.get<ChargingStation>(
      API_ENDPOINTS.STATIONS.DETAIL(id)
    );

    if (error || !data) {
      return createErrorResponse(error || "Station not found", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to fetch station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    const validationResult = UpdateStationSchema.safeParse({ ...body, id });
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map((issue: { message: string }) => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    const { id: _, ...updateData } = validationResult.data;

    const { name, location, type, totalSlots } = updateData;

    if (
      !name ||
      !location ||
      typeof location.city !== "string" ||
      typeof location.latitude !== "number" ||
      typeof location.longitude !== "number" ||
      !type ||
      typeof totalSlots !== "number"
    ) {
      return createErrorResponse(
        "Missing required station details for update",
        400
      );
    }

    const backendPayload = {
      name,
      address: location.city,
      city: location.city,
      latitude: location.latitude,
      longitude: location.longitude,
      stationType: type.toString().toUpperCase(),
      totalSlots,
    };

    const { data, error, status } = await backendApi.put<ChargingStation>(
      API_ENDPOINTS.STATIONS.UPDATE(id),
      backendPayload
    );

    return handleApiResponse(data, error, status, "Failed to update station");
  } catch (error) {
    console.error("[API] Failed to update station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.delete<ChargingStation>(
      API_ENDPOINTS.STATIONS.DELETE(id)
    );

    if (error) {
      return createErrorResponse(error || "Failed to delete station", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to delete station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
