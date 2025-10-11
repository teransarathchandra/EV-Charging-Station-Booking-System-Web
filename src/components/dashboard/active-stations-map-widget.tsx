"use client";

import { GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";
import { MapPin, Zap, Clock, DollarSign } from "lucide-react";
import { useCallback, useState, useMemo, useEffect } from "react";

import { PageLoading } from "@/components/layout/page-loading";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Badge,
} from "@/components/ui";
import { MAPS_WIDGET_CONFIG, STATION_TYPE_LABELS } from "@/constants";
import { useActiveStationsMap } from "@/hooks/use-active-stations-map";
import { MAP_CONFIG } from "@/lib/map-config";
import { cn } from "@/lib/utils";
import { useRequireMap } from "@/providers/conditional-map-provider";
import { StationType } from "@/types";

/**
 * Props for individual station marker component
 */
interface StationMarkerProps {
  station: {
    id: string;
    name: string;
    type: string;
    location: {
      latitude: number;
      longitude: number;
      city: string;
    };
    availableSlots: number;
    totalSlots: number;
    pricePerHour: number;
  };
}

/**
 * Individual station marker component with clickable info window
 * Displays station details including utilization and pricing
 */
function StationMarker({ station }: StationMarkerProps) {
  const [showInfoWindow, setShowInfoWindow] = useState(false);

  const handleMarkerClick = useCallback(() => {
    setShowInfoWindow(prev => !prev);
  }, []);

  const handleInfoWindowClose = useCallback(() => {
    setShowInfoWindow(false);
  }, []);

  const getMarkerIcon = useCallback((type: string) => {
    const color =
      type === StationType.AC
        ? MAPS_WIDGET_CONFIG.MARKER_COLORS.AC
        : MAPS_WIDGET_CONFIG.MARKER_COLORS.DC;

    // Check if Google Maps is available and has the SymbolPath
    const googleMapsAvailable =
      typeof window !== "undefined" &&
      window.google?.maps?.SymbolPath?.CIRCLE !== undefined;

    return {
      path: googleMapsAvailable ? window.google.maps.SymbolPath.CIRCLE : 0,
      fillColor: color,
      fillOpacity: 1,
      strokeWeight: 2,
      strokeColor: "#ffffff",
      scale: 8,
    };
  }, []);

  const utilizationPercent = useMemo(
    () =>
      Math.round(
        ((station.totalSlots - station.availableSlots) / station.totalSlots) *
          100
      ),
    [station.totalSlots, station.availableSlots]
  );

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return "text-red-600";
    if (utilization >= 60) return "text-yellow-600";
    if (utilization >= 40) return "text-blue-600";
    return "text-green-600";
  };

  return (
    <>
      <Marker
        icon={getMarkerIcon(station.type)}
        title={station.name}
        position={{
          lat: station.location.latitude,
          lng: station.location.longitude,
        }}
        onClick={handleMarkerClick}
      />

      {showInfoWindow && (
        <InfoWindow
          position={{
            lat: station.location.latitude,
            lng: station.location.longitude,
          }}
          onCloseClick={handleInfoWindowClose}
        >
          <div className="max-w-xs p-2">
            <div className="mb-2 flex items-center gap-2">
              <Zap className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold">{station.name}</h3>
            </div>

            <div className="space-y-1 text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>{station.location.city}</span>
                <Badge className="ml-1" variant="outline">
                  {STATION_TYPE_LABELS[station.type as StationType]}
                </Badge>
              </div>

              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span className={getUtilizationColor(utilizationPercent)}>
                  {station.availableSlots}/{station.totalSlots} slots available
                </span>
                <span className="text-gray-400">
                  ({utilizationPercent}% used)
                </span>
              </div>

              <div className="flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                <span>LKR {station.pricePerHour}/hour</span>
              </div>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

/**
 * Error display component with retry functionality
 */
function ErrorDisplay({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="relative overflow-hidden border border-red-200/60 bg-gradient-to-br from-red-50/80 via-white/80 to-white/40">
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500/20 to-red-400/10">
            <MapPin className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <CardTitle className="text-lg">
              {MAPS_WIDGET_CONFIG.TITLE}
            </CardTitle>
            <CardDescription className="text-red-600">
              Failed to load station data
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <div
          className="flex items-center justify-center rounded-lg bg-gray-100"
          style={{ height: MAPS_WIDGET_CONFIG.HEIGHT }}
        >
          <div className="text-center">
            <p className="mb-2 text-gray-600">Unable to load map data</p>
            <button
              className="rounded-md bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
              onClick={onRetry}
            >
              Retry
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Main dashboard widget component displaying active charging stations on Google Maps
 * Features:
 * - Real-time station data with auto-refresh
 * - Interactive markers with detailed station information
 * - Color-coded markers for AC/DC station types
 * - Responsive design matching dashboard theme
 * - Performance optimized with memoization
 */
export function ActiveStationsMapWidget() {
  // Enable map loading when this component is used
  useRequireMap();

  const { stations, isLoading, error, refetch } = useActiveStationsMap();
  const [isGoogleMapsReady, setIsGoogleMapsReady] = useState(false);

  // Check if Google Maps is ready
  useEffect(() => {
    const checkGoogleMaps = () => {
      if (typeof window !== "undefined" && window.google?.maps) {
        setIsGoogleMapsReady(true);
        return true;
      }
      return false;
    };

    if (checkGoogleMaps()) return;

    // If not ready immediately, check periodically
    const interval = setInterval(() => {
      if (checkGoogleMaps()) {
        clearInterval(interval);
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const mapCenter = useMemo(() => {
    return stations.length > 0
      ? {
          lat: stations[0].location.latitude,
          lng: stations[0].location.longitude,
        }
      : MAP_CONFIG.defaultCenter;
  }, [stations]);

  const mapOptions = useMemo(
    () => ({
      ...MAP_CONFIG.options,
      fullscreenControl: MAP_CONFIG.options.fullscreenControl,
      gestureHandling: MAP_CONFIG.options.gestureHandling,
      keyboardShortcuts: MAP_CONFIG.options.keyboardShortcuts,
      mapTypeControl: MAP_CONFIG.options.mapTypeControl,
      streetViewControl: MAP_CONFIG.options.streetViewControl,
    }),
    []
  );

  if (isLoading || !isGoogleMapsReady) {
    return (
      <Card className="relative overflow-hidden border border-emerald-200/60 bg-gradient-to-br from-emerald-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(16,185,129,0.45)] dark:border-emerald-800/40 dark:from-emerald-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
        <CardHeader className="relative pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-400/10">
              <MapPin className="h-6 w-6 text-emerald-600 dark:text-emerald-300" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg">
                {MAPS_WIDGET_CONFIG.TITLE}
              </CardTitle>
              <CardDescription>
                {MAPS_WIDGET_CONFIG.DESCRIPTION}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative">
          <PageLoading
            description="Loading charging station data and map components..."
            height={MAPS_WIDGET_CONFIG.HEIGHT}
            label="Preparing your map..."
            variant="container"
          />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return <ErrorDisplay onRetry={refetch} />;
  }

  return (
    <Card className="relative overflow-hidden border border-emerald-200/60 bg-gradient-to-br from-emerald-50/80 via-white/80 to-white/40 shadow-[0_28px_48px_-30px_rgba(16,185,129,0.45)] dark:border-emerald-800/40 dark:from-emerald-950/25 dark:via-slate-950/60 dark:to-slate-900/40">
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-400/10">
            <MapPin className="h-6 w-6 text-emerald-600 dark:text-emerald-300" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">
              {MAPS_WIDGET_CONFIG.TITLE}
            </CardTitle>
            <CardDescription>{MAPS_WIDGET_CONFIG.DESCRIPTION}</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-emerald-600">
              {stations.length}
            </div>
            <div className="text-muted-foreground text-xs">Active Stations</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative">
        <div
          style={{ height: MAPS_WIDGET_CONFIG.HEIGHT }}
          className={cn(
            "overflow-hidden rounded-lg",
            MAPS_WIDGET_CONFIG.CONTAINER_CLASS
          )}
        >
          <GoogleMap
            center={mapCenter}
            mapContainerStyle={MAP_CONFIG.containerStyle}
            options={mapOptions}
            zoom={MAPS_WIDGET_CONFIG.ZOOM_LEVELS.DEFAULT}
          >
            {stations.map(station => (
              <StationMarker key={station.id} station={station} />
            ))}
          </GoogleMap>
        </div>

        <div className="text-muted-foreground mt-4 flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <div className="h-3 w-3 rounded-full bg-green-500"></div>
              <span>AC Charging</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="h-3 w-3 rounded-full bg-blue-500"></div>
              <span>DC Fast Charging</span>
            </div>
          </div>
          <div className="text-xs">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
