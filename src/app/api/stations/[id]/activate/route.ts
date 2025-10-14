"use server";

import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const { data, error, status } = await backendApi.post<unknown>(
      API_ENDPOINTS.STATIONS.ACTIVATE(id),
      {}
    );

    if (error) {
      return createErrorResponse(error || "Failed to activate station", status);
    }

    return createSuccessResponse(data, status);
  } catch (error) {
    console.error("[API] Failed to activate station:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
