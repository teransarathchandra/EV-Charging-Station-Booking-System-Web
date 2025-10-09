// Google Places API types matching backend DTOs

export interface PlacePrediction {
  placeId: string;
  text: string;
  mainText: string;
  secondaryText: string;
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
  displayName: string;
  formattedAddress: string;
  city: string;
  detectedCity: string;
  location: PlaceLocation;
  addressComponents: AddressComponent[];
}

export interface AddressComponent {
  longName: string;
  shortName: string;
  types: string[];
}

// Request/Query parameters
export interface PlacesSearchParams {
  query: string;
}

export interface PlaceDetailsParams {
  placeId: string;
}
