import { MapPin, Search, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
      } else {
        setDebouncedQuery("");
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

  const handleSelectPlace = (place: PlacePrediction) => {
    setSelectedPlace(place);
    setSearchQuery(place.description);
  };

  const handleInputChange = (newValue: string) => {
    setSearchQuery(newValue);
    if (newValue !== value) {
      setIsOpen(true);
    }
  };

  const isLoading = isSearching || isLoadingDetails;
  const hasError = searchError || detailsError;
  const predictions = placesData?.predictions || [];

  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="flex items-center gap-2 text-sm font-medium">
        <Search className="text-muted-foreground h-4 w-4" />
        Location
      </Label>

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Input
              className="h-11 pr-8"
              disabled={disabled}
              placeholder={placeholder}
              value={searchQuery}
              onChange={e => handleInputChange(e.target.value)}
              onFocus={() => {
                if (searchQuery.length > 2) {
                  setIsOpen(true);
                }
              }}
            />
            {isLoading && (
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
              </div>
            )}
          </div>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-[400px] p-0">
          <Command shouldFilter={false}>
            <CommandList>
              {isSearching && (
                <CommandEmpty>
                  <div className="flex items-center gap-2 py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Searching for places...
                  </div>
                </CommandEmpty>
              )}

              {!isSearching &&
                predictions.length === 0 &&
                searchQuery.length > 2 && (
                  <CommandEmpty>
                    No places found for &quot;{searchQuery}&quot;
                  </CommandEmpty>
                )}

              {hasError && (
                <CommandEmpty>
                  <div className="text-destructive py-4">
                    Failed to search places. Please try again.
                  </div>
                </CommandEmpty>
              )}

              {predictions.length > 0 && (
                <CommandGroup heading="Places">
                  {predictions.map(place => (
                    <CommandItem
                      className="flex items-start gap-3 p-3"
                      key={place.placeId}
                      value={place.description}
                      onSelect={() => handleSelectPlace(place)}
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
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {searchQuery && searchQuery.length <= 2 && (
        <p className="text-muted-foreground text-xs">
          Type at least 3 characters to search for places
        </p>
      )}
    </div>
  );
}
