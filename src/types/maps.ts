// Google Places API types matching backend DTOs

export interface PlacePrediction {
  placeId: string;
  description: string;
  structuredFormatting: {
    mainText: string;
    secondaryText: string;
  };
}

export interface PlaceAutocompleteResponse {
  predictions: PlacePrediction[];
}

export interface PlaceLocation {
  latitude: number;
  longitude: number;
}

export interface PlaceDetailsResponse {
  placeId: string;
  name: string;
  formattedAddress: string;
  location: PlaceLocation;
}

// Request/Query parameters
export interface PlacesSearchParams {
  query: string;
}

export interface PlaceDetailsParams {
  placeId: string;
}
