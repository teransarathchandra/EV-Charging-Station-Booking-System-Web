"use client";

import { LoadScript } from "@react-google-maps/api";
import type { ReactNode } from "react";
import React, { useState } from "react";

import {
  MapErrorBoundary,
  MapLoadingSkeleton,
} from "@/components/maps/map-error-boundary";
import { getMapApiKey, GOOGLE_MAPS_LIBRARIES } from "@/lib/map-config";

interface MapProviderProps {
  children: ReactNode;
}

export function MapProvider({ children }: MapProviderProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Validate API key before rendering
  let apiKey: string;
  try {
    apiKey = getMapApiKey();
  } catch (err) {
    console.error("Map Provider Error:", err);
    return (
      <MapErrorBoundary>
        <div className="flex h-[350px] w-full items-center justify-center">
          <div className="text-center">
            <p className="text-destructive text-sm">
              Google Maps API key is not configured
            </p>
            <p className="text-muted-foreground text-xs">
              Please contact your administrator
            </p>
          </div>
        </div>
      </MapErrorBoundary>
    );
  }

  const handleLoad = () => {
    setIsLoaded(true);
    setError(null);
  };

  const handleError = (error: Error) => {
    console.error("Google Maps loading error:", error);
    setError(error.message);
    setIsLoaded(false);
  };

  if (error) {
    return (
      <MapErrorBoundary>
        <div>{children}</div>
      </MapErrorBoundary>
    );
  }

  return (
    <MapErrorBoundary>
      <LoadScript
        googleMapsApiKey={apiKey}
        libraries={GOOGLE_MAPS_LIBRARIES}
        loadingElement={<MapLoadingSkeleton />}
        onError={handleError}
        onLoad={handleLoad}
      >
        {isLoaded ? children : <MapLoadingSkeleton />}
      </LoadScript>
    </MapErrorBoundary>
  );
}
