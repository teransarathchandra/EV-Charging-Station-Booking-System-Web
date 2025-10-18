"use client";
import {
  Plus,
  Edit,
  Eye,
  Settings,
  MapPin,
  Zap,
  Power,
  Plug,
} from "lucide-react";
import React, { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import {
  StationFormDialog,
  StationViewDialog,
  StationStatusToggleDialog,
} from "@/components/stations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { HighlightedText } from "@/components/ui/highlight";
import { HIGHLIGHT_TYPES, STATION_ACTION_LABELS } from "@/constants";
import { useTableColumns } from "@/hooks/use-data-table";
import {
  useStations,
  useDeactivateStation,
  useActivateStation,
} from "@/hooks/use-stations";
import { useTableState } from "@/hooks/use-table-state";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { StationStatus, StationType } from "@/types/enums";
import {
  STATION_STATUS_LABELS,
  STATION_TYPE_LABELS,
  type ChargingStation,
} from "@/types/station";
import type { TableColumn, TableFilter } from "@/types/table";

// Interface for station search parameters
interface StationSearchParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  type?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | boolean | undefined;
}

export default function StationsPage() {
  const { toast } = useToast();

  const {
    searchParams,
    memoizedSearchParams,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handlePageSizeChange,
  } = useTableState<StationSearchParams>({
    page: 1,
    pageSize: 10,
    sortBy: "createdDate",
    sortOrder: "desc",
  });

  const [editingStation, setEditingStation] = useState<
    ChargingStation | undefined
  >();
  const [viewingStation, setViewingStation] = useState<
    ChargingStation | undefined
  >();
  const [statusToggleStation, setStatusToggleStation] = useState<
    ChargingStation | undefined
  >();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const {
    data: stationsResponse,
    isLoading,
    error,
  } = useStations(memoizedSearchParams);
  const deactivateStationMutation = useDeactivateStation();
  const activateStationMutation = useActivateStation();
  const { createColumn, createStatusColumn } =
    useTableColumns<ChargingStation>();
  function StationStatusBadge({ status }: { status: StationStatus }) {
    const getVariant = (status: StationStatus) => {
      switch (status) {
        case StationStatus.ACTIVE:
          return "success";
        case StationStatus.INACTIVE:
          return "secondary";
        case StationStatus.MAINTENANCE:
          return "destructive";
        default:
          return "outline";
      }
    };
    return (
      <Badge variant={getVariant(status)}>
        {STATION_STATUS_LABELS[status]}
      </Badge>
    );
  }
  function StationTypeBadge({ type }: { type: StationType | string }) {
    const normalizedType =
      typeof type === "string" ? (type.toLowerCase() as StationType) : type;
    return (
      <Badge
        variant={normalizedType === StationType.DC ? "default" : "secondary"}
      >
        {STATION_TYPE_LABELS[normalizedType] || type}
      </Badge>
    );
  }
  const columns: TableColumn<ChargingStation>[] = [
    createColumn("name", "Station Name", {
      width: "200px",
      highlightable: true,
    }),
    createColumn("location", "Location", {
      width: "180px",
      highlightable: false,
      render: value => {
        const location = value as
          | ChargingStation["location"]
          | null
          | undefined;
        const searchTerm = searchParams.search || "";

        if (!location) {
          return <div className="text-muted-foreground">N/A</div>;
        }

        return (
          <div>
            <div className="font-medium">
              {searchTerm && location.city ? (
                <HighlightedText
                  options={{ type: HIGHLIGHT_TYPES.SECONDARY }}
                  searchTerm={searchTerm}
                  text={location.city || "Unknown"}
                />
              ) : (
                location.city || "Unknown"
              )}
            </div>
            <div className="text-muted-foreground text-sm">
              Lat: {location.latitude?.toFixed(4)}, Lng:{" "}
              {location.longitude?.toFixed(4)}
            </div>
          </div>
        );
      },
    }),
    createColumn("type", "Type", {
      width: "120px",
      render: value => <StationTypeBadge type={value as StationType} />,
    }),
    createColumn("totalSlots", "Slots", {
      width: "120px",
      render: (_, item) => {
        const available = item.availableSlots || 0;
        const total = item.totalSlots || 0;
        const utilization =
          total > 0 ? Math.round(((total - available) / total) * 100) : 0;

        return (
          <div className="text-sm">
            <div>
              {available}/{total} available
            </div>
            <div className="text-muted-foreground text-xs">
              {utilization}% utilized
            </div>
          </div>
        );
      },
    }),
    createColumn("pricePerHour", "Price", {
      width: "120px",
      render: value => {
        const price = value as number | null | undefined;
        return price != null ? `LKR ${price.toFixed(2)}/hr` : "N/A";
      },
    }),
    createStatusColumn("status", "Status", value => (
      <StationStatusBadge status={value as StationStatus} />
    )),
  ];
  const filters: TableFilter[] = [
    {
      key: "status",
      label: "Status",
      type: "select",
      options: Object.entries(STATION_STATUS_LABELS).map(([value, label]) => ({
        label,
        value,
      })),
    },
    {
      key: "type",
      label: "Type",
      type: "select",
      options: Object.entries(STATION_TYPE_LABELS).map(([value, label]) => ({
        label,
        value,
      })),
    },
  ];

  const handleStatusToggle = async () => {
    if (!statusToggleStation) return;

    try {
      const isCurrentlyActive =
        statusToggleStation.status === StationStatus.ACTIVE;

      if (isCurrentlyActive) {
        await deactivateStationMutation.mutateAsync(statusToggleStation.id!);
      } else {
        await activateStationMutation.mutateAsync(statusToggleStation.id!);
      }
      toast({
        title: isCurrentlyActive
          ? "Station deactivated successfully"
          : "Station activated successfully",
        variant: "success",
      });
      setStatusToggleStation(undefined);
    } catch (error) {
      toast({
        title: "Unable to update station status",
        description:
          error instanceof Error
            ? error.message
            : "Failed to update station status",
        variant: "destructive",
      });
    }
  };
  const actions = [
    {
      label: STATION_ACTION_LABELS.VIEW_DETAILS,
      icon: Eye,
      onClick: (item: ChargingStation) => setViewingStation(item),
    },
    {
      label: STATION_ACTION_LABELS.EDIT,
      icon: Edit,
      onClick: (item: ChargingStation) => setEditingStation(item),
    },
    {
      label: STATION_ACTION_LABELS.TOGGLE_STATUS,
      icon: Power,
      onClick: (item: ChargingStation) => setStatusToggleStation(item),
      variant: "destructive" as const,
    },
  ];
  if (error) {
    return (
      <div className="flex-1 space-y-8">
        <PageHeader
          description="Manage charging stations, schedules, and availability"
          title="Charging Stations"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Charging Stations" },
          ]}
        />
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <h3 className="text-destructive text-lg font-semibold">
              Error Loading Stations
            </h3>
            <p className="text-muted-foreground mt-2">
              Failed to load charging stations data
            </p>
          </div>
        </div>
      </div>
    );
  }
  const stations = stationsResponse?.data ?? [];
  const pagination = stationsResponse?.pagination;
  const totalStations = stations.length;

  const normalizeStatus = (status?: string) =>
    typeof status === "string" ? status.toLowerCase() : status;

  const normalizeType = (type?: string) =>
    typeof type === "string" ? type.toLowerCase() : type;

  const activeStations = stations.filter(
    (station: ChargingStation) =>
      normalizeStatus(station.status) === StationStatus.ACTIVE
  ).length;

  const acStations = stations.filter(
    (station: ChargingStation) => normalizeType(station.type) === StationType.AC
  ).length;

  const dcFastStations = stations.filter(
    (station: ChargingStation) => normalizeType(station.type) === StationType.DC
  ).length;

  const availableSlots = stations.reduce((sum: number, station) => {
    const slots = Number.isFinite(station.availableSlots)
      ? station.availableSlots
      : 0;
    return sum + slots;
  }, 0);
  const stationStats = [
    {
      title: "Total Stations",
      value: totalStations,
      icon: MapPin,
      accentClass: "bg-orange-500/90 dark:bg-orange-400/90",
      cardClass:
        "bg-gradient-to-br from-orange-400/15 via-white/80 to-white/55 shadow-[0_28px_48px_-30px_rgba(249,115,22,0.45)] dark:from-orange-500/20 dark:via-slate-950/65 dark:to-slate-900/45",
      iconClass:
        "bg-gradient-to-br from-orange-500/20 to-amber-400/25 text-orange-500 dark:text-orange-200",
    },
    {
      title: "Active Stations",
      value: activeStations,
      icon: Power,
      accentClass: "bg-emerald-500/90 dark:bg-emerald-400/90",
      cardClass:
        "bg-gradient-to-br from-emerald-400/15 via-white/80 to-white/55 shadow-[0_28px_48px_-30px_rgba(16,185,129,0.45)] dark:from-emerald-500/20 dark:via-slate-950/65 dark:to-slate-900/45",
      iconClass:
        "bg-gradient-to-br from-emerald-400/25 to-teal-300/20 text-emerald-500 dark:text-emerald-200",
    },
    {
      title: "AC Charging",
      value: acStations,
      icon: Plug,
      accentClass: "bg-blue-500/90 dark:bg-blue-400/90",
      cardClass:
        "bg-gradient-to-br from-blue-400/15 via-white/80 to-white/55 shadow-[0_28px_48px_-30px_rgba(59,130,246,0.45)] dark:from-blue-500/20 dark:via-slate-950/65 dark:to-slate-900/45",
      iconClass:
        "bg-gradient-to-br from-blue-400/25 to-cyan-300/25 text-blue-500 dark:text-blue-200",
    },
    {
      title: "DC Fast Charging",
      value: dcFastStations,
      icon: Zap,
      accentClass: "bg-sky-500/90 dark:bg-sky-400/90",
      cardClass:
        "bg-gradient-to-br from-sky-400/15 via-white/80 to-white/55 shadow-[0_28px_48px_-30px_rgba(14,165,233,0.45)] dark:from-sky-500/20 dark:via-slate-950/65 dark:to-slate-900/45",
      iconClass:
        "bg-gradient-to-br from-sky-400/25 to-indigo-400/20 text-sky-500 dark:text-sky-200",
    },
    {
      title: "Available Slots",
      value: availableSlots,
      icon: Settings,
      accentClass: "bg-fuchsia-500/90 dark:bg-fuchsia-400/90",
      cardClass:
        "bg-gradient-to-br from-fuchsia-400/15 via-white/80 to-white/55 shadow-[0_28px_48px_-30px_rgba(217,70,239,0.45)] dark:from-fuchsia-500/20 dark:via-slate-950/65 dark:to-slate-900/45",
      iconClass:
        "bg-gradient-to-br from-fuchsia-400/25 to-purple-400/25 text-fuchsia-500 dark:text-fuchsia-200",
    },
  ];
  return (
    <div className="flex-1 space-y-8">
      {}
      <PageHeader
        description="Manage charging stations, schedules, and availability"
        title="Charging Stations"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Charging Stations" },
        ]}
      >
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Station
        </Button>
      </PageHeader>
      {}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stationStats.map(stat => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              className={cn(
                "relative overflow-hidden border border-white/60 transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl dark:border-white/10",
                stat.cardClass
              )}
            >
              <span
                aria-hidden
                className={`pointer-events-none absolute top-0 bottom-0 left-0 w-1 rounded-tl-xl rounded-bl-xl dark:opacity-90 ${stat.accentClass}`}
              />
              <span className="pointer-events-none absolute top-0 -right-12 h-28 w-28 rounded-full bg-white/20 blur-3xl dark:bg-white/10" />
              <span className="pointer-events-none absolute -bottom-14 left-1/2 h-28 w-28 -translate-x-1/2 rounded-full bg-white/25 blur-3xl dark:bg-white/5" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div
                  className={cn(
                    "rounded-xl p-2.5 ring-1 ring-white/40 backdrop-blur-sm dark:ring-white/10",
                    stat.iconClass
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {}
      <Card>
        <CardHeader>
          <CardTitle>Station Management</CardTitle>
          <CardDescription>
            View and manage all charging stations in the system.
            {pagination && ` Total: ${pagination.total} stations`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            actions={actions}
            columns={columns}
            data={stations}
            emptyMessage="No charging stations found. Click 'Add Station' to create the first one."
            enableHighlighting={true}
            error={error ? String(error) : undefined}
            filters={filters}
            highlightOptions={{ type: HIGHLIGHT_TYPES.PRIMARY }}
            loading={isLoading}
            searchPlaceholder="Search by station name or location..."
            searchQuery={searchParams.search || ""}
            sorting={[]}
            filterValues={{
              status: searchParams.status,
              type: searchParams.type,
            }}
            pagination={{
              page: searchParams.page,
              limit: searchParams.pageSize,
              total: pagination?.total || 0,
              totalPages: pagination?.totalPages || 0,
            }}
            onFilterChange={handleFilterChange}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSearchChange={handleSearch}
            onSelectionChange={() => {}}
            onSortChange={() => {}}
          />
        </CardContent>
      </Card>
      {}
      <StationFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
      {}
      {editingStation && (
        <StationFormDialog
          open={!!editingStation}
          station={editingStation}
          onOpenChange={open => {
            if (!open) setEditingStation(undefined);
          }}
        />
      )}
      {/* View Station Details Dialog */}
      <StationViewDialog
        isOpen={!!viewingStation}
        station={viewingStation || null}
        onClose={() => setViewingStation(undefined)}
      />

      {/* Station Status Toggle Dialog */}
      <StationStatusToggleDialog
        isOpen={!!statusToggleStation}
        station={statusToggleStation || null}
        isPending={
          deactivateStationMutation.isPending ||
          activateStationMutation.isPending
        }
        onClose={() => setStatusToggleStation(undefined)}
        onConfirm={handleStatusToggle}
      />
    </div>
  );
}
