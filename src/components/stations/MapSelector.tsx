"use client";

import { GoogleMap } from "@react-google-maps/api";
import { useCallback, useEffect, useState } from "react";

import { PageLoading } from "@/components/layout/page-loading";
import { AdvancedMarker } from "@/components/maps/advanced-marker";
import { MapErrorFallback } from "@/components/maps/map-error-boundary";
import { useMapLoadingState } from "@/hooks/use-map-loading-state";
import {
  formatCoordinates,
  getDefaultCenter,
  MAP_CONFIG,
  validateCoordinates,
  validateSriLankaBounds,
} from "@/lib/map-config";
import { useRequireMap } from "@/providers/conditional-map-provider";

interface MapSelectorProps {
  defaultCenter?: { lat: number; lng: number };
  onSelect: (lat: number, lng: number) => void;
  disabled?: boolean;
  showCoordinateDisplay?: boolean;
}

export function MapSelector({
  defaultCenter,
  onSelect,
  disabled = false,
  showCoordinateDisplay = true,
}: MapSelectorProps) {
  // Enable map loading when this component is used
  useRequireMap();

  // Use improved loading state management
  const mapLoadingState = useMapLoadingState();

  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    defaultCenter ?? null
  );
  const [map, setMap] = useState<google.maps.Map | null>(null);

  // Update position when defaultCenter changes
  useEffect(() => {
    if (defaultCenter) {
      setPosition(defaultCenter);
    }
  }, [defaultCenter]);

  const handleClick = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (disabled || !event.latLng) return;

      const lat = event.latLng.lat();
      const lng = event.latLng.lng();

      // Validate coordinates
      if (!validateCoordinates(lat, lng)) {
        console.warn("Invalid coordinates selected:", { lat, lng });
        return;
      }

      // Warn if outside Sri Lanka bounds but still allow selection
      if (!validateSriLankaBounds(lat, lng)) {
        console.warn("Coordinates outside Sri Lanka bounds:", { lat, lng });
      }

      setPosition({ lat, lng });
      onSelect(lat, lng);
    },
    [disabled, onSelect]
  );

  const handleMapLoad = useCallback(
    (loadedMap: google.maps.Map) => {
      setMap(loadedMap);
      mapLoadingState.onMapLoad(loadedMap);
    },
    [mapLoadingState]
  );

  const handleRetry = () => {
    mapLoadingState.resetState();
  };

  // Show loading spinner while loading
  if (mapLoadingState.isLoading || !mapLoadingState.isReady) {
    return (
      <PageLoading
        description="Preparing map selector for station location..."
        height={MAP_CONFIG.containerStyle.height}
        label="Loading Map Selector"
        variant="container"
      />
    );
  }

  // Show error state
  if (mapLoadingState.error) {
    return <MapErrorFallback onRetry={handleRetry} />;
  }

  return (
    <div className="space-y-3">
      <GoogleMap
        center={position ?? getDefaultCenter()}
        mapContainerStyle={MAP_CONFIG.containerStyle}
        zoom={MAP_CONFIG.defaultZoom}
        options={{
          ...MAP_CONFIG.options,
          restriction: {
            latLngBounds: MAP_CONFIG.bounds,
            strictBounds: false,
          },
        }}
        onClick={handleClick}
        onLoad={handleMapLoad}
      >
        {position && map && mapLoadingState.isMapReady && (
          <AdvancedMarker
            map={map}
            position={position}
            title={`Selected location: ${formatCoordinates(position.lat, position.lng)}`}
          />
        )}
      </GoogleMap>

      {showCoordinateDisplay && position && (
        <div className="bg-muted rounded-md p-2">
          <p className="text-muted-foreground text-xs">
            Selected coordinates:{" "}
            {formatCoordinates(position.lat, position.lng)}
          </p>
          {!validateSriLankaBounds(position.lat, position.lng) && (
            <p className="text-xs text-amber-600">
              ⚠️ Selected location is outside Sri Lanka
            </p>
          )}
        </div>
      )}

      {disabled && (
        <div className="text-center">
          <p className="text-muted-foreground text-xs">
            Map selection is disabled in view mode
          </p>
        </div>
      )}
    </div>
  );
}
