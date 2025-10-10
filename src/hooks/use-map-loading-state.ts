"use client";

import { useCallback, useEffect, useState } from "react";

export interface MapLoadingState {
  isLoading: boolean;
  isReady: boolean;
  error: string | null;
  isScriptLoaded: boolean;
  isMapReady: boolean;
}

export function useMapLoadingState() {
  const [state, setState] = useState<MapLoadingState>({
    isLoading: true,
    isReady: false,
    error: null,
    isScriptLoaded: false,
    isMapReady: false,
  });

  // Check if Google Maps script is loaded
  const checkScriptLoaded = useCallback(() => {
    return !!(window as unknown as { google?: { maps?: unknown } }).google
      ?.maps;
  }, []);

  // Update script loading state
  useEffect(() => {
    const checkInterval = setInterval(() => {
      if (checkScriptLoaded()) {
        setState(prev => ({
          ...prev,
          isScriptLoaded: true,
        }));
        clearInterval(checkInterval);
      }
    }, 100);

    // Cleanup after 10 seconds to prevent infinite checking
    const timeoutId = setTimeout(() => {
      clearInterval(checkInterval);
      if (!checkScriptLoaded()) {
        setState(prev => ({
          ...prev,
          error: "Google Maps script failed to load",
          isLoading: false,
        }));
      }
    }, 10000);

    return () => {
      clearInterval(checkInterval);
      clearTimeout(timeoutId);
    };
  }, [checkScriptLoaded]);

  // Handle map ready state
  const onMapLoad = useCallback((map: google.maps.Map) => {
    if (!map) return;

    // Wait for map to be fully ready
    const idleListener = map.addListener("idle", () => {
      setState(prev => ({
        ...prev,
        isMapReady: true,
        isReady: true,
        isLoading: false,
        error: null,
      }));

      // Remove listener after first idle event
      if (idleListener) {
        google.maps.event.removeListener(idleListener);
      }
    });

    // Fallback timeout in case 'idle' event doesn't fire
    const readyTimeout = setTimeout(() => {
      setState(prev => ({
        ...prev,
        isMapReady: true,
        isReady: true,
        isLoading: false,
      }));
    }, 3000);

    return () => {
      if (idleListener) {
        google.maps.event.removeListener(idleListener);
      }
      clearTimeout(readyTimeout);
    };
  }, []);

  // Handle loading errors
  const onMapError = useCallback((error: string) => {
    setState(prev => ({
      ...prev,
      error,
      isLoading: false,
      isReady: false,
    }));
  }, []);

  // Reset loading state
  const resetState = useCallback(() => {
    setState({
      isLoading: true,
      isReady: false,
      error: null,
      isScriptLoaded: false,
      isMapReady: false,
    });
  }, []);

  return {
    ...state,
    onMapLoad,
    onMapError,
    resetState,
  };
}
