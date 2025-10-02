import type { ChargingStation } from "@/types";
import { StationType, StationStatus } from "@/types/enums";
import { DEFAULT_SCHEDULE } from "@/types/station";

// Backend API response structure (different from frontend types)
export interface BackendStation {
  id: string;
  name: string;
  location: {
    latitude: number;
    longitude: number;
  };
  address: string;
  stationType: number; // 0 = AC, 1 = DC
  totalSlots: number;
  availableSlots: number;
  isActive: boolean;
  createdDate: string;
  createdBy: string;
  activeBookingsCount: number;
}

export interface BackendPaginatedResponse {
  data: BackendStation[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Transform backend response to frontend format
export function transformStationResponse(
  backendStation: BackendStation
): ChargingStation {
  return {
    id: backendStation.id,
    name: backendStation.name,
    location: {
      address: backendStation.address,
      city: extractCityFromAddress(backendStation.address),
      latitude: backendStation.location.latitude,
      longitude: backendStation.location.longitude,
    },
    type: backendStation.stationType === 1 ? StationType.DC : StationType.AC,
    totalSlots: backendStation.totalSlots,
    availableSlots: backendStation.availableSlots,
    pricePerHour: 150, // Default price since backend doesn't provide this yet
    status: backendStation.isActive
      ? StationStatus.ACTIVE
      : StationStatus.INACTIVE,
    schedule: DEFAULT_SCHEDULE, // Default schedule since backend doesn't provide this yet
    operatorId: backendStation.createdBy,
    createdAt: new Date(backendStation.createdDate),
    updatedAt: new Date(backendStation.createdDate),
  };
}

// Extract city from address (simple logic - can be improved)
function extractCityFromAddress(address: string): string {
  const cityPatterns = [
    /Colombo \d+/i,
    /Colombo/i,
    /Kandy/i,
    /Galle/i,
    /Negombo/i,
    /Jaffna/i,
    /Anuradhapura/i,
    /Katunayake/i,
  ];

  for (const pattern of cityPatterns) {
    const match = address.match(pattern);
    if (match) {
      return match[0];
    }
  }

  // Fallback - take the last part after the last comma
  const parts = address.split(",");
  return parts[parts.length - 1].trim();
}
