"use client";

import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import { useCallback, useEffect, useState } from "react";

import { AdvancedMarker } from "@/components/maps/advanced-marker";
import { MapErrorFallback } from "@/components/maps/map-error-boundary";
import { MapSkeleton } from "@/components/maps/map-skeleton";
import {
  formatCoordinates,
  getDefaultCenter,
  getMapApiKey,
  GOOGLE_MAPS_LIBRARIES,
  MAP_CONFIG,
  validateSriLankaBounds,
} from "@/lib/map-config";

interface DirectMapSelectorProps {
  defaultCenter?: { lat: number; lng: number };
  onSelect: (lat: number, lng: number) => void;
  disabled?: boolean;
  showCoordinateDisplay?: boolean;
}

export function DirectMapSelector({
  defaultCenter,
  onSelect,
  disabled = false,
  showCoordinateDisplay = true,
}: DirectMapSelectorProps) {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    defaultCenter ?? null
  );
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  // Load Google Maps API
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: getMapApiKey(),
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  // Update position when defaultCenter changes
  useEffect(() => {
    if (defaultCenter) {
      setPosition(defaultCenter);
    }
  }, [defaultCenter]);

  const handleMapClick = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (disabled || !event.latLng) return;

      const lat = event.latLng.lat();
      const lng = event.latLng.lng();

      // Validate coordinates
      if (!isFinite(lat) || !isFinite(lng)) {
        console.warn("Invalid coordinates:", { lat, lng });
        return;
      }

      const newPosition = { lat, lng };
      setPosition(newPosition);
      onSelect(lat, lng);
    },
    [disabled, onSelect]
  );

  const handleMapLoad = useCallback((loadedMap: google.maps.Map) => {
    setMap(loadedMap);

    // Wait for map to be fully ready
    const idleListener = loadedMap.addListener("idle", () => {
      setIsMapReady(true);
      google.maps.event.removeListener(idleListener);
    });

    // Fallback timeout
    const timeout = setTimeout(() => {
      setIsMapReady(true);
    }, 2000);

    // Cleanup function (will be called when component unmounts)
    const cleanup = () => {
      if (idleListener) {
        google.maps.event.removeListener(idleListener);
      }
      clearTimeout(timeout);
    };

    // Store cleanup function for later use
    window.addEventListener("beforeunload", cleanup);
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

  if (loadError) {
    return <MapErrorFallback onRetry={handleRetry} />;
  }

  if (!isLoaded) {
    return <MapSkeleton height={MAP_CONFIG.containerStyle.height} />;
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
        onClick={handleMapClick}
        onLoad={handleMapLoad}
      >
        {position && map && isMapReady && (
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
