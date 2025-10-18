import type { NextRequest } from "next/server";

import {
  backendApi,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api/backend";
import { API_ENDPOINTS } from "@/lib/api/config";

// Helper to convert MongoDB ObjectId to string
const convertObjectIds = (obj: unknown): unknown => {
  if (obj === null || obj === undefined) return obj;

  if (Array.isArray(obj)) {
    return obj.map(convertObjectIds);
  }

  if (typeof obj === "object") {
    // Handle MongoDB ObjectId format
    if ("$oid" in obj) {
      return (obj as { $oid: string }).$oid;
    }

    // Recursively convert all properties
    const converted: Record<string, unknown> = {};
    for (const key in obj) {
      converted[key] = convertObjectIds((obj as Record<string, unknown>)[key]);
    }
    return converted;
  }

  return obj;
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ evOwnerNIC: string }> }
) {
  try {
    const { evOwnerNIC } = await params;

    const { data, error, status } = await backendApi.get(
      API_ENDPOINTS.BOOKINGS.ACTIVE_BY_EV_OWNER(evOwnerNIC)
    );

    if (error || !data) {
      return createErrorResponse(
        error || "Failed to fetch active bookings",
        status
      );
    }

    // Convert ObjectIds to strings recursively
    const transformedData = convertObjectIds(data);

    // Log to debug (remove in production)
    if (Array.isArray(transformedData) && transformedData.length > 0) {
      console.log(
        "First booking after conversion:",
        JSON.stringify(transformedData[0])
      );
    }

    return createSuccessResponse(transformedData, status);
  } catch (error) {
    console.error("Active bookings by EV owner error:", error);
    return createErrorResponse("Failed to fetch active bookings", 500);
  }
}
