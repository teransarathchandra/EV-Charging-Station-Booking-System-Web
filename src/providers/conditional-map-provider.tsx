"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import React, { createContext, useContext, useEffect, useState } from "react";

import { PageLoading } from "@/components/layout/page-loading";

// Dynamically import MapProvider to avoid loading Google Maps on every page
const DynamicMapProvider = dynamic(
  () =>
    import("@/providers/map-provider").then(mod => ({
      default: mod.MapProvider,
    })),
  {
    loading: () => (
      <PageLoading
        description="Initializing Google Maps components for your experience..."
        label="Loading Map Services"
        variant="container"
      />
    ),
    ssr: false,
  }
);

interface MapContextType {
  isMapNeeded: boolean;
  enableMap: () => void;
  disableMap: () => void;
}

const MapContext = createContext<MapContextType | undefined>(undefined);

export function useMapContext() {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error(
      "useMapContext must be used within a ConditionalMapProvider"
    );
  }
  return context;
}

interface ConditionalMapProviderProps {
  children: ReactNode;
}

export function ConditionalMapProvider({
  children,
}: ConditionalMapProviderProps) {
  const [isMapNeeded, setIsMapNeeded] = useState(false);

  const enableMap = () => setIsMapNeeded(true);
  const disableMap = () => setIsMapNeeded(false);

  const contextValue: MapContextType = {
    isMapNeeded,
    enableMap,
    disableMap,
  };

  return (
    <MapContext.Provider value={contextValue}>
      {isMapNeeded ? (
        <DynamicMapProvider>{children}</DynamicMapProvider>
      ) : (
        children
      )}
    </MapContext.Provider>
  );
}

/**
 * Hook to enable maps when a component needs them
 * Call this in components that use MapSelector or other map components
 */
export function useRequireMap() {
  const { enableMap } = useMapContext();

  // Enable maps when this hook is called
  useEffect(() => {
    enableMap();
  }, [enableMap]);
}

// Re-export for convenience
export { MapProvider } from "@/providers/map-provider";
