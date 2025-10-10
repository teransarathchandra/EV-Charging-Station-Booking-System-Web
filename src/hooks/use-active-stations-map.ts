import { useQuery } from "@tanstack/react-query";

import { MAPS_WIDGET_CONFIG } from "@/constants";
import { useStations } from "@/hooks/use-stations";
import { StationStatus } from "@/types";

interface MapStation {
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
}

export function useActiveStationsMap() {
  const {
    data: stationsData,
    isLoading,
    error,
    refetch,
  } = useStations({
    status: StationStatus.ACTIVE,
    pageSize: MAPS_WIDGET_CONFIG.MAX_STATIONS_DISPLAY,
    page: 1,
  });

  const processedData = useQuery({
    queryKey: ["active-stations-map", stationsData?.data?.length],
    queryFn: () => {
      if (!stationsData?.data) return [];

      return stationsData.data
        .filter(station => {
          return (
            station.location?.latitude &&
            station.location?.longitude &&
            !isNaN(station.location.latitude) &&
            !isNaN(station.location.longitude)
          );
        })
        .map(
          (station): MapStation => ({
            id: station.id || "",
            name: station.name || "",
            type: station.type || "",
            location: {
              latitude: station.location?.latitude || 0,
              longitude: station.location?.longitude || 0,
              city: station.location?.city || "",
            },
            availableSlots: station.availableSlots || 0,
            totalSlots: station.totalSlots || 0,
            pricePerHour: station.pricePerHour || 0,
          })
        );
    },
    enabled: !!stationsData?.data,
    staleTime: MAPS_WIDGET_CONFIG.REFRESH_INTERVAL,
  });

  return {
    stations: processedData.data || [],
    isLoading: isLoading || processedData.isLoading,
    error: error || processedData.error,
    refetch,
    totalStations: stationsData?.pagination?.total || 0,
  };
}
