/**
 * Google Maps configuration constants
 */

// Define libraries as a static constant to prevent LoadScript reloading
export const GOOGLE_MAPS_LIBRARIES: ("places" | "geometry" | "marker")[] = [
  "places",
  "geometry",
  "marker",
];

export const MAP_CONFIG = {
  // Default location (Colombo, Sri Lanka)
  defaultCenter: {
    lat: 6.9271,
    lng: 79.8612,
  },

  // Map display settings
  defaultZoom: 12,
  containerStyle: {
    width: "100%",
    height: "350px",
  },

  // Required Google Maps libraries (use static constant)
  libraries: GOOGLE_MAPS_LIBRARIES,

  // Sri Lanka bounds for validation
  bounds: {
    north: 9.8,
    south: 5.9,
    east: 81.9,
    west: 79.6,
  },

  // Map options
  options: {
    keyboardShortcuts: true,
    gestureHandling: "cooperative" as const,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: true,
    mapId: "DEMO_MAP_ID", // Required for Advanced Markers
  },
} as const;

/**
 * Validates if coordinates are within valid ranges
 */
export const validateCoordinates = (lat: number, lng: number): boolean => {
  return (
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !isNaN(lat) &&
    !isNaN(lng)
  );
};

/**
 * Validates if coordinates are within Sri Lanka bounds
 */
export const validateSriLankaBounds = (lat: number, lng: number): boolean => {
  return (
    lat >= MAP_CONFIG.bounds.south &&
    lat <= MAP_CONFIG.bounds.north &&
    lng >= MAP_CONFIG.bounds.west &&
    lng <= MAP_CONFIG.bounds.east
  );
};

/**
 * Formats coordinates for display
 */
export const formatCoordinates = (lat: number, lng: number): string => {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
};

/**
 * Environment-based configuration
 */
export const getMapApiKey = (): string => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Google Maps API key is not configured. Please set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY environment variable."
    );
  }
  return apiKey;
};

/**
 * Get default center from environment or use fallback
 */
export const getDefaultCenter = (): { lat: number; lng: number } => {
  const envLat = process.env.NEXT_PUBLIC_DEFAULT_LAT;
  const envLng = process.env.NEXT_PUBLIC_DEFAULT_LNG;

  if (envLat && envLng) {
    const lat = parseFloat(envLat);
    const lng = parseFloat(envLng);

    if (validateCoordinates(lat, lng)) {
      return { lat, lng };
    }
  }

  return MAP_CONFIG.defaultCenter;
};
