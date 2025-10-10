/**
 * Centralized parameter mapping utility for frontend-to-backend API calls
 * Maps frontend parameter names to backend expected parameter names
 */

export interface FrontendParams {
  page?: number | undefined;
  pageSize?: number | undefined; // Frontend now uses pageSize consistently
  search?: string | undefined;
  sortBy?: string | undefined;
  sortOrder?: "asc" | "desc" | undefined;
  [key: string]: string | number | boolean | undefined;
}

export interface BackendParamMapping {
  [frontendKey: string]: string; // Maps frontend param name to backend param name
}

/**
 * Default parameter mappings for different endpoints
 */
const DEFAULT_PARAM_MAPPINGS: BackendParamMapping = {
  // Most backends expect 'pageSize', EV owners expect 'limit'
  pageSize: "pageSize", // Default mapping
};

const EV_OWNERS_PARAM_MAPPINGS: BackendParamMapping = {
  pageSize: "limit", // EV owners backend expects 'limit'
};

/**
 * Maps frontend parameters to backend parameters based on endpoint-specific rules
 */
export function mapFrontendToBackendParams(
  frontendParams: FrontendParams,
  endpointType:
    | "stations"
    | "users"
    | "bookings"
    | "ev-owners"
    | "maps" = "stations"
): URLSearchParams {
  const backendParams = new URLSearchParams();

  // Select the appropriate mapping based on endpoint
  const paramMapping =
    endpointType === "ev-owners"
      ? EV_OWNERS_PARAM_MAPPINGS
      : DEFAULT_PARAM_MAPPINGS;

  Object.entries(frontendParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      // Map the parameter name if a mapping exists, otherwise use the original key
      const backendKey = paramMapping[key] || key;
      backendParams.set(backendKey, value.toString());
    }
  });

  return backendParams;
}

/**
 * Builds a complete API endpoint URL with properly mapped parameters
 */
export function buildApiEndpointWithParams(
  baseEndpoint: string,
  frontendParams: FrontendParams,
  endpointType:
    | "stations"
    | "users"
    | "bookings"
    | "ev-owners"
    | "maps" = "stations"
): string {
  const backendParams = mapFrontendToBackendParams(
    frontendParams,
    endpointType
  );
  return `${baseEndpoint}?${backendParams.toString()}`;
}

/**
 * Additional mappings for specific endpoints that need special handling
 */
export const ENDPOINT_SPECIFIC_MAPPINGS = {
  bookings: {
    dateFrom: "fromDate",
    dateTo: "toDate",
  },
} as const;

/**
 * Enhanced mapper that handles endpoint-specific parameter mappings
 */
export function mapFrontendToBackendParamsEnhanced(
  frontendParams: FrontendParams,
  endpointType: "stations" | "users" | "bookings" | "ev-owners" = "stations"
): URLSearchParams {
  const backendParams = new URLSearchParams();

  // Get base mapping
  const baseMapping =
    endpointType === "ev-owners"
      ? EV_OWNERS_PARAM_MAPPINGS
      : DEFAULT_PARAM_MAPPINGS;

  // Get endpoint-specific mappings
  const specificMappings =
    ENDPOINT_SPECIFIC_MAPPINGS[
      endpointType as keyof typeof ENDPOINT_SPECIFIC_MAPPINGS
    ] || {};

  // Combine mappings (specific mappings take precedence)
  const combinedMapping = { ...baseMapping, ...specificMappings };

  // Define parameters that should be converted to boolean
  const BOOLEAN_PARAMETERS = ["isActive", "isAvailable", "isCompleted"];

  Object.entries(frontendParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      // Map the parameter name if a mapping exists, otherwise use the original key
      const backendKey =
        combinedMapping[key as keyof typeof combinedMapping] || key;

      // Convert boolean parameters from string to boolean
      if (BOOLEAN_PARAMETERS.includes(key) && typeof value === "string") {
        const boolValue = value === "true";
        backendParams.set(backendKey, boolValue.toString());
      } else {
        backendParams.set(backendKey, value.toString());
      }
    }
  });

  return backendParams;
}
