"use client";

import { useCallback, useEffect, useState } from "react";

import { AdvancedMarker } from "@/components/maps/advanced-marker";
import { DirectMap } from "@/components/maps/direct-map";
import {
  formatCoordinates,
  getDefaultCenter,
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
  }, []);

  return (
    <div className="space-y-3">
      <DirectMap
        center={position ?? getDefaultCenter()}
        onMapClick={handleMapClick}
        onMapLoad={handleMapLoad}
      >
        {position && map && (
          <AdvancedMarker
            map={map}
            position={position}
            title={`Selected location: ${formatCoordinates(position.lat, position.lng)}`}
          />
        )}
      </DirectMap>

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
