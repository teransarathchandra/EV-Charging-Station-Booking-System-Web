"use client";

import { GoogleMap, Marker } from "@react-google-maps/api";
import { useCallback, useState } from "react";

interface MapSelectorProps {
  defaultCenter?: { lat: number; lng: number };
  onSelect: (lat: number, lng: number) => void;
}

export function MapSelector({ defaultCenter, onSelect }: MapSelectorProps) {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    defaultCenter ?? null
  );

  const handleClick = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        setPosition({ lat, lng });
        onSelect(lat, lng);
      }
    },
    [onSelect]
  );

  return (
    <GoogleMap
      center={position ?? { lat: 6.9271, lng: 79.8612 }}
      mapContainerStyle={{ width: "100%", height: "350px" }}
      zoom={12}
      onClick={handleClick}
    >
      {position && <Marker position={position} />}
    </GoogleMap>
  );
}
