"use client";

import { LoadScript } from "@react-google-maps/api";
import type { ReactNode } from "react";
import React from "react";

export function MapProvider({ children }: { children: ReactNode }) {
  return (
    <LoadScript
      googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}
      libraries={["places"]}
    >
      {children}
    </LoadScript>
  );
}
