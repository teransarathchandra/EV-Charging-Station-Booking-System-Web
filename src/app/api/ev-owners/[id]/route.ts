import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";
import type { EvOwner } from "@/types";
import { updateEvOwnerSchema } from "@/types/ev-owner";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: NextRequest,
  { params }: RouteParams
): Promise<Response> {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.get<EvOwner>(
      API_ENDPOINTS.EV_OWNERS.DETAIL(id)
    );

    if (error || !data) {
      return createErrorResponse(error || "EV owner not found", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to fetch EV owner:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
): Promise<Response> {
  try {
    const { id } = await params;
    const body = await request.json();

    // Validate request body
    const validationResult = updateEvOwnerSchema.safeParse({ ...body, id });
    if (!validationResult.success) {
      const errorMessage = validationResult.error.issues
        .map(issue => issue.message)
        .join(", ");
      return createErrorResponse(errorMessage, 400);
    }

    // Remove id from the update data
    const { id: _, ...updateData } = validationResult.data;

    const { data, error, status } = await backendApi.put<EvOwner>(
      API_ENDPOINTS.EV_OWNERS.UPDATE(id),
      updateData
    );

    if (error || !data) {
      return createErrorResponse(error || "Failed to update EV owner", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to update EV owner:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteParams
): Promise<Response> {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.delete(
      API_ENDPOINTS.EV_OWNERS.DELETE(id)
    );

    if (error) {
      return createErrorResponse(error || "Failed to delete EV owner", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to delete EV owner:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
