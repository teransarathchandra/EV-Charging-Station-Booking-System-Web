"use client";

import { useEffect, useRef } from "react";

interface AdvancedMarkerProps {
  position: { lat: number; lng: number };
  map: google.maps.Map | null;
  onClick?: () => void;
  title?: string;
}

export function AdvancedMarker({
  position,
  map,
  onClick,
  title,
}: AdvancedMarkerProps) {
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(
    null
  );

  useEffect(() => {
    if (!map || !position) return;

    // Check if AdvancedMarkerElement is available
    if (!google.maps.marker?.AdvancedMarkerElement) {
      console.warn(
        "AdvancedMarkerElement not available, falling back to regular Marker"
      );
      return;
    }

    // Create AdvancedMarkerElement
    const marker = new google.maps.marker.AdvancedMarkerElement({
      position,
      map,
      title: title ?? null,
    });

    markerRef.current = marker;

    // Add click listener if provided
    if (onClick) {
      marker.addListener("click", onClick);
    }

    // Cleanup function
    return () => {
      if (markerRef.current) {
        markerRef.current.map = null;
        markerRef.current = null;
      }
    };
  }, [map, position, onClick, title]);

  // Update position when it changes
  useEffect(() => {
    if (markerRef.current && position) {
      markerRef.current.position = position;
    }
  }, [position]);

  // This component doesn't render anything - the marker is managed imperatively
  return null;
}
