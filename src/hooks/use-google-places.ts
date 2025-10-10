import { useQuery } from "@tanstack/react-query";

import { frontendApi } from "@/lib/api/frontend";
import type {
  PlaceAutocompleteResponse,
  PlaceDetailsResponse,
  PlacesSearchParams,
  PlaceDetailsParams,
} from "@/types/maps";

// Query keys for Google Places API
export const googlePlacesKeys = {
  all: ["google-places"] as const,
  places: (params: PlacesSearchParams) =>
    [...googlePlacesKeys.all, "places", params] as const,
  placeDetails: (params: PlaceDetailsParams) =>
    [...googlePlacesKeys.all, "place-details", params] as const,
};

/**
 * Hook to search for places using Google Places Autocomplete API
 */
export function useGooglePlaces(params: PlacesSearchParams) {
  return useQuery({
    queryKey: googlePlacesKeys.places(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams({ query: params.query });
      const endpoint = `/maps/places?${searchParams.toString()}`;
      const response =
        await frontendApi.get<PlaceAutocompleteResponse>(endpoint);

      if (response.error || !response.data) {
        throw new Error(response.error || "Failed to fetch places");
      }

      return response.data;
    },
    enabled: !!params.query && params.query.length > 2, // Only search if query has at least 3 characters
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });
}

/**
 * Hook to get detailed information about a specific place
 */
export function useGooglePlaceDetails(params: PlaceDetailsParams) {
  return useQuery({
    queryKey: googlePlacesKeys.placeDetails(params),
    queryFn: async () => {
      const response = await frontendApi.get<PlaceDetailsResponse>(
        `/maps/places/${params.placeId}`
      );

      if (response.error || !response.data) {
        throw new Error(response.error || "Failed to fetch place details");
      }

      return response.data;
    },
    enabled: !!params.placeId,
    staleTime: 60 * 60 * 1000, // 1 hour (place details change rarely)
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
  });
}

/**
 * Hook to get place details with manual trigger (for on-demand fetching)
 */
export function useGooglePlaceDetailsLazy() {
  return useQuery({
    queryKey: ["google-places-lazy"],
    queryFn: async ({ queryKey }) => {
      const [, placeId] = queryKey as [string, string];
      const response = await frontendApi.get<PlaceDetailsResponse>(
        `/maps/places/${placeId}`
      );

      if (response.error || !response.data) {
        throw new Error(response.error || "Failed to fetch place details");
      }

      return response.data;
    },
    enabled: false, // Disabled by default, enable manually
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
  });
}
