import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
  handleApiResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { ChargingStation, UpdateStationInput } from "@/types";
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

    const parsed: UpdateStationInput =
      validationResult.data as UpdateStationInput;
    const {
      id: _,
      name,
      location,
      type,
      totalSlots,
      pricePerHour,
      status,
      schedule,
    } = parsed;

    if (
      !name ||
      !location ||
      typeof location.city !== "string" ||
      typeof location.latitude !== "number" ||
      typeof location.longitude !== "number" ||
      !type ||
      typeof totalSlots !== "number" ||
      typeof pricePerHour !== "number"
    ) {
      return createErrorResponse(
        "Missing required station details for update",
        400
      );
    }

    const isActive = (() => {
      const s = status?.toString?.().toUpperCase?.();
      if (!s) return true;
      return s === "ACTIVE";
    })();

    const backendPayload = {
      name,
      address: location.city,
      city: location.city,
      latitude: location.latitude,
      longitude: location.longitude,
      stationType: type.toString().toUpperCase(),
      totalSlots,
      pricePerHour,
      isActive,
    };

    const {
      data,
      error,
      status: updateStatus,
    } = await backendApi.put<ChargingStation>(
      API_ENDPOINTS.STATIONS.UPDATE(id),
      backendPayload
    );

    const basicUpdateResponse = handleApiResponse(
      data,
      error,
      updateStatus,
      "Failed to update station"
    );

    // If schedule is present, forward to schedule endpoint too
    if (
      updateStatus >= 200 &&
      updateStatus < 300 &&
      Array.isArray(schedule) &&
      schedule.length === 7
    ) {
      const {
        data: schedData,
        error: schedError,
        status: schedStatus,
      } = await backendApi.put<ChargingStation>(
        API_ENDPOINTS.STATIONS.SCHEDULE(id),
        { schedule }
      );

      return handleApiResponse(
        schedData,
        schedError,
        schedStatus,
        "Failed to update station schedule"
      );
    }

    return basicUpdateResponse;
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
