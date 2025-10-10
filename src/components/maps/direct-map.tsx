"use client";

import { Loader } from "@googlemaps/js-api-loader";
import { useCallback, useEffect, useState, useRef } from "react";

import { PageLoading } from "@/components/layout/page-loading";
import {
  getMapApiKey,
  GOOGLE_MAPS_LIBRARIES,
  MAP_CONFIG,
} from "@/lib/map-config";

interface DirectMapProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  onMapLoad?: (map: google.maps.Map) => void;
  onMapClick?: (event: google.maps.MapMouseEvent) => void;
  children?: React.ReactNode;
  className?: string;
}

export function DirectMap({
  center = MAP_CONFIG.defaultCenter,
  zoom = MAP_CONFIG.defaultZoom,
  onMapLoad,
  onMapClick,
  children,
  className = "",
}: DirectMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loaderRef = useRef<Loader | null>(null);

  const initializeMap = useCallback(async () => {
    if (!mapRef.current) return;

    try {
      setIsLoading(true);
      setError(null);

      const apiKey = getMapApiKey();

      // Create loader if it doesn't exist
      if (!loaderRef.current) {
        loaderRef.current = new Loader({
          apiKey,
          version: "weekly",
          libraries: GOOGLE_MAPS_LIBRARIES,
        });
      }

      // Load the Maps API
      await loaderRef.current.load();

      // Create the map
      const map = new google.maps.Map(mapRef.current, {
        center,
        zoom,
        ...MAP_CONFIG.options,
        restriction: {
          latLngBounds: MAP_CONFIG.bounds,
          strictBounds: false,
        },
      });

      // Add click listener if provided
      if (onMapClick) {
        map.addListener("click", onMapClick);
      }

      // Wait for map to be idle (fully loaded)
      const idleListener = map.addListener("idle", () => {
        setIsLoading(false);
        onMapLoad?.(map);
        google.maps.event.removeListener(idleListener);
      });

      mapInstanceRef.current = map;

      // Fallback timeout in case idle event doesn't fire
      setTimeout(() => {
        if (isLoading) {
          setIsLoading(false);
          onMapLoad?.(map);
        }
      }, 3000);
    } catch (err) {
      console.error("Failed to load Google Maps:", err);
      setError(err instanceof Error ? err.message : "Failed to load map");
      setIsLoading(false);
    }
  }, [center, zoom, onMapLoad, onMapClick, isLoading]);

  // Initialize map on mount
  useEffect(() => {
    initializeMap();
  }, [initializeMap]);

  // Update map center and zoom when props change
  useEffect(() => {
    if (mapInstanceRef.current && !isLoading) {
      mapInstanceRef.current.setCenter(center);
      mapInstanceRef.current.setZoom(zoom);
    }
  }, [center, zoom, isLoading]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        google.maps.event.clearInstanceListeners(mapInstanceRef.current);
      }
    };
  }, []);

  const handleRetry = () => {
    initializeMap();
  };

  if (error) {
    return (
      <div
        className={`bg-muted flex items-center justify-center rounded-lg ${className}`}
        style={{ height: MAP_CONFIG.containerStyle.height }}
      >
        <div className="space-y-2 text-center">
          <p className="text-destructive text-sm">Failed to load map</p>
          <p className="text-muted-foreground text-xs">{error}</p>
          <button
            className="text-primary text-xs hover:underline"
            onClick={handleRetry}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <PageLoading
        description="Loading interactive map with location markers..."
        height={MAP_CONFIG.containerStyle.height}
        label="Loading Map View"
        variant="container"
      />
    );
  }

  return (
    <div className="relative">
      <div
        className={`w-full rounded-lg ${className}`}
        ref={mapRef}
        style={{ height: MAP_CONFIG.containerStyle.height }}
      />
      {children}
    </div>
  );
}
