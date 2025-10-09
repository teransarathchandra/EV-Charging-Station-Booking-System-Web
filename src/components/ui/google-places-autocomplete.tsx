import { MapPin, Search, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useGooglePlaces,
  useGooglePlaceDetails,
} from "@/hooks/use-google-places";
import type { PlacePrediction, PlaceDetailsResponse } from "@/types/maps";

interface GooglePlacesAutocompleteProps {
  value?: string;
  onChange?: (address: string, placeDetails: PlaceDetailsResponse) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function GooglePlacesAutocomplete({
  value = "",
  onChange,
  placeholder = "Search for a location...",
  className = "",
  disabled = false,
}: GooglePlacesAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(value);
  const [selectedPlace, setSelectedPlace] = useState<PlacePrediction | null>(
    null
  );

  // Debounced search query
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // React Query hooks
  const {
    data: placesData,
    isLoading: isSearching,
    error: searchError,
  } = useGooglePlaces({ query: debouncedQuery });

  const {
    data: placeDetails,
    isLoading: isLoadingDetails,
    error: detailsError,
  } = useGooglePlaceDetails({
    placeId: selectedPlace?.placeId || "",
  });

  // Debounce search input
  useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      if (searchQuery.length > 2) {
        setDebouncedQuery(searchQuery);
        setIsOpen(true);
      } else {
        setDebouncedQuery("");
        setIsOpen(false);
      }
    }, 300);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  // Handle place details response
  useEffect(() => {
    if (placeDetails && selectedPlace && onChange) {
      onChange(placeDetails.formattedAddress, placeDetails);
      setSearchQuery(placeDetails.formattedAddress);
      setIsOpen(false);
      setSelectedPlace(null);
    }
  }, [placeDetails, selectedPlace, onChange]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelectPlace = (place: PlacePrediction) => {
    setSelectedPlace(place);
    setSearchQuery(place.description);
    setIsOpen(false);
  };

  const handleInputChange = (newValue: string) => {
    setSearchQuery(newValue);
  };

  const handleInputFocus = () => {
    if (searchQuery.length > 2) {
      setIsOpen(true);
    }
  };

  const isLoading = isSearching || isLoadingDetails;
  const hasError = searchError || detailsError;
  const predictions = placesData?.predictions || [];
  const showDropdown =
    isOpen && (predictions.length > 0 || isSearching || hasError);

  return (
    <div className={`space-y-2 ${className}`} ref={containerRef}>
      <Label className="flex items-center gap-2 text-sm font-medium">
        <Search className="text-muted-foreground h-4 w-4" />
        Location
      </Label>

      <div className="relative">
        <Input
          className="h-11 pr-8"
          disabled={disabled}
          placeholder={placeholder}
          value={searchQuery}
          onChange={e => handleInputChange(e.target.value)}
          onFocus={handleInputFocus}
        />
        {isLoading && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
          </div>
        )}

        {/* Custom dropdown */}
        {showDropdown && (
          <div className="bg-popover absolute top-full right-0 left-0 z-50 mt-1 max-h-64 overflow-auto rounded-md border shadow-md">
            {isSearching && (
              <div className="flex items-center gap-2 p-4 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching for places...
              </div>
            )}

            {!isSearching &&
              predictions.length === 0 &&
              searchQuery.length > 2 && (
                <div className="text-muted-foreground p-4 text-sm">
                  No places found for &quot;{searchQuery}&quot;
                </div>
              )}

            {hasError && (
              <div className="text-destructive p-4 text-sm">
                Failed to search places. Please try again.
              </div>
            )}

            {predictions.length > 0 && !isSearching && (
              <>
                <div className="text-muted-foreground border-b px-3 py-2 text-xs font-medium">
                  Places
                </div>
                {predictions.map(place => (
                  <button
                    className="hover:bg-accent focus:bg-accent flex w-full items-start gap-3 p-3 text-left focus:outline-none"
                    key={place.placeId}
                    type="button"
                    onClick={() => handleSelectPlace(place)}
                  >
                    <MapPin className="text-muted-foreground mt-0.5 h-4 w-4 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {place.structuredFormatting.mainText}
                      </div>
                      <div className="text-muted-foreground truncate text-xs">
                        {place.structuredFormatting.secondaryText}
                      </div>
                    </div>
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {searchQuery && searchQuery.length <= 2 && !isOpen && (
        <p className="text-muted-foreground text-xs">
          Type at least 3 characters to search for places
        </p>
      )}
    </div>
  );
}
