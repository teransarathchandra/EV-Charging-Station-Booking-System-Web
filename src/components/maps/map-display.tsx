"use client";

import { GoogleMap } from "@react-google-maps/api";
import { useCallback, useState } from "react";

import { PageLoading } from "@/components/layout/page-loading";
import { AdvancedMarker } from "@/components/maps/advanced-marker";
import { formatCoordinates, MAP_CONFIG } from "@/lib/map-config";
import { useRequireMap } from "@/providers/conditional-map-provider";

interface MapDisplayProps {
  center: { lat: number; lng: number };
  title?: string;
  height?: string | number;
  zoom?: number;
}

export function MapDisplay({
  center,
  title,
  height = MAP_CONFIG.containerStyle.height,
  zoom = MAP_CONFIG.defaultZoom + 2, // Slightly zoomed in for location view
}: MapDisplayProps) {
  // Enable map loading when this component is used
  useRequireMap();

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  const handleMapLoad = useCallback((loadedMap: google.maps.Map) => {
    setMap(loadedMap);

    // Wait for map to be fully ready
    const idleListener = loadedMap.addListener("idle", () => {
      setIsMapReady(true);
      google.maps.event.removeListener(idleListener);
    });

    // Fallback timeout
    setTimeout(() => {
      setIsMapReady(true);
    }, 2000);
  }, []);

  // Check if Google Maps is available
  const isGoogleMapsLoaded = !!(
    window as unknown as { google?: { maps?: unknown } }
  ).google?.maps;

  if (!isGoogleMapsLoaded) {
    return (
      <PageLoading
        description="Loading map display for location visualization..."
        height={typeof height === "string" ? height : `${height}px`}
        label="Loading Location Display"
        variant="container"
      />
    );
  }

  const mapContainerStyle = {
    width: "100%",
    height: typeof height === "string" ? height : `${height}px`,
  };

  return (
    <div className="space-y-2">
      <GoogleMap
        center={center}
        mapContainerStyle={mapContainerStyle}
        zoom={zoom}
        options={{
          ...MAP_CONFIG.options,
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          scaleControl: true,
          streetViewControl: false,
          rotateControl: false,
          fullscreenControl: true,
        }}
        onLoad={handleMapLoad}
      >
        {map && isMapReady && (
          <AdvancedMarker
            map={map}
            position={center}
            title={
              title || `Location: ${formatCoordinates(center.lat, center.lng)}`
            }
          />
        )}
      </GoogleMap>

      <div className="bg-muted rounded-md p-2">
        <p className="text-muted-foreground text-xs">
          Coordinates: {formatCoordinates(center.lat, center.lng)}
        </p>
      </div>
    </div>
  );
}
