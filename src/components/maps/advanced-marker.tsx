"use client";

import { useEffect, useRef, useState } from "react";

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
  const [isMarkerLibraryLoaded, setIsMarkerLibraryLoaded] = useState(false);

  // Check if marker library is loaded
  useEffect(() => {
    const checkMarkerLibrary = () => {
      if (google.maps.marker?.AdvancedMarkerElement) {
        setIsMarkerLibraryLoaded(true);
        return true;
      }
      return false;
    };

    if (checkMarkerLibrary()) return;

    // If not loaded immediately, check periodically
    const interval = setInterval(() => {
      if (checkMarkerLibrary()) {
        clearInterval(interval);
      }
    }, 100);

    // Cleanup after 5 seconds
    const timeout = setTimeout(() => {
      clearInterval(interval);
      console.warn("AdvancedMarkerElement not available after 5s");
      setIsMarkerLibraryLoaded(false);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (
      !map ||
      !position ||
      !isMarkerLibraryLoaded ||
      !google.maps.marker?.AdvancedMarkerElement
    ) {
      return;
    }

    // Create AdvancedMarkerElement
    const marker = new google.maps.marker.AdvancedMarkerElement({
      position,
      map,
      title: title || null,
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
  }, [map, position, onClick, title, isMarkerLibraryLoaded]);

  // Update position when it changes
  useEffect(() => {
    if (markerRef.current && position) {
      markerRef.current.position = position;
    }
  }, [position]);

  // This component doesn't render anything - the marker is managed imperatively
  return null;
}
