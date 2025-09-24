"use client";

import {
  Plus,
  Edit,
  Eye,
  MoreHorizontal,
  Settings,
  MapPin,
  Zap,
  Power,
} from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import {
  StationFormDialog,
  StationScheduleDialog,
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
import { useTableColumns } from "@/hooks/use-data-table";
import { useStations, useDeactivateStation } from "@/hooks/use-stations";
import { StationStatus, StationType } from "@/types/enums";
import {
  STATION_STATUS_LABELS,
  STATION_TYPE_LABELS,
  type ChargingStation,
} from "@/types/station";
import type { TableColumn, TableFilter } from "@/types/table";

export default function StationsPage() {
  const [searchParams, setSearchParams] = useState({
    page: 1,
    limit: 10,
    search: "",
    status: undefined as string | undefined,
    type: undefined as string | undefined,
    sortBy: "name" as const,
    sortOrder: "asc" as const,
  });

  const [editingStation, setEditingStation] = useState<
    ChargingStation | undefined
  >();
  const [scheduleStation, setScheduleStation] = useState<
    ChargingStation | undefined
  >();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const queryParams = React.useMemo(() => {
    const params: Record<string, unknown> = {
      page: searchParams.page,
      limit: searchParams.limit,
    };
    if (searchParams.search) params.search = searchParams.search;
    if (searchParams.status) params.status = searchParams.status;
    if (searchParams.type) params.type = searchParams.type;
    return params;
  }, [searchParams]);

  const { data: stationsResponse, isLoading, error } = useStations(queryParams);
  const deactivateStationMutation = useDeactivateStation();

  // Table setup
  const { createColumn, createStatusColumn } =
    useTableColumns<ChargingStation>();

  // Status badge component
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

  // Type badge component
  function StationTypeBadge({ type }: { type: StationType }) {
    return (
      <Badge variant={type === StationType.DC ? "default" : "secondary"}>
        {STATION_TYPE_LABELS[type]}
      </Badge>
    );
  }

  // Column definitions
  const columns: TableColumn<ChargingStation>[] = [
    createColumn("name", "Station Name", { width: "200px" }),
    createColumn("location", "Location", {
      width: "180px",
      render: value => {
        const location = value as ChargingStation["location"];
        return (
          <div>
            <div className="font-medium">{location.city}</div>
            <div className="text-muted-foreground text-sm">
              {location.address}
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
      render: (_, item) => (
        <div className="text-sm">
          <div>
            {item.availableSlots}/{item.totalSlots} available
          </div>
          <div className="text-muted-foreground text-xs">
            {Math.round((item.availableSlots / item.totalSlots) * 100)}%
            utilization
          </div>
        </div>
      ),
    }),
    createColumn("pricePerHour", "Price", {
      width: "120px",
      render: value => `LKR ${(value as number).toFixed(2)}/hr`,
    }),
    createStatusColumn("status", "Status", value => (
      <StationStatusBadge status={value as StationStatus} />
    )),
  ];

  // Table filters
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

  // Action handlers
  const handleSearch = (value: string) => {
    setSearchParams(prev => ({ ...prev, search: value, page: 1 }));
  };

  const handleFilterChange = (
    key: string,
    value: string | number | boolean | undefined
  ) => {
    setSearchParams(prev => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  const handlePageChange = (page: number) => {
    setSearchParams(prev => ({ ...prev, page }));
  };

  const handlePageSizeChange = (pageSize: number) => {
    setSearchParams(prev => ({ ...prev, limit: pageSize, page: 1 }));
  };

  const handleDeactivate = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to deactivate "${name}"?`)) {
      return;
    }

    try {
      await deactivateStationMutation.mutateAsync(id);
      toast.success("Station deactivated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to deactivate station"
      );
    }
  };

  // Table actions (for dropdown)
  const actions = [
    {
      label: "View Details",
      icon: Eye,
      onClick: (item: ChargingStation) => setEditingStation(item),
    },
    {
      label: "Edit",
      icon: Edit,
      onClick: (item: ChargingStation) => setEditingStation(item),
    },
    {
      label: "Manage Schedule",
      icon: Settings,
      onClick: (item: ChargingStation) => setScheduleStation(item),
    },
    {
      label: "Deactivate",
      icon: MoreHorizontal,
      onClick: (item: ChargingStation) => handleDeactivate(item.id!, item.name),
      disabled: (item: ChargingStation) => item.status !== StationStatus.ACTIVE,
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

  const stations = stationsResponse?.data || [];
  const pagination = stationsResponse?.pagination;

  return (
    <div className="flex-1 space-y-8">
      {/* Page Header */}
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

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Stations
            </CardTitle>
            <div className="bg-primary/10 rounded-lg p-2">
              <MapPin className="text-primary h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pagination?.total || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Stations
            </CardTitle>
            <div className="bg-primary/10 rounded-lg p-2">
              <Power className="text-primary h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                stations.filter(
                  (s: ChargingStation) => s.status === StationStatus.ACTIVE
                ).length
              }
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              DC Fast Charging
            </CardTitle>
            <div className="bg-primary/10 rounded-lg p-2">
              <Zap className="text-primary h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                stations.filter(
                  (s: ChargingStation) => s.type === StationType.DC
                ).length
              }
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Available Slots
            </CardTitle>
            <div className="bg-primary/10 rounded-lg p-2">
              <Settings className="text-primary h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stations.reduce(
                (sum: number, s: ChargingStation) => sum + s.availableSlots,
                0
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - DataTable */}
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
            error={error ? String(error) : undefined}
            filters={filters}
            loading={isLoading}
            searchPlaceholder="Search by station name or location..."
            searchQuery={searchParams.search}
            sorting={[]}
            filterValues={{
              status: searchParams.status,
              type: searchParams.type,
            }}
            pagination={{
              page: searchParams.page,
              limit: searchParams.limit,
              total: pagination?.total || 0,
              totalPages: pagination?.totalPages || 0,
            }}
            onFilterChange={handleFilterChange}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSearchChange={handleSearch}
            onSelectionChange={() => {}} // Not using selection
            onSortChange={() => {}} // Server-side sorting handled elsewhere
          />
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <StationFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />

      {/* Edit Station Dialog */}
      {editingStation && (
        <StationFormDialog
          open={!!editingStation}
          station={editingStation}
          onOpenChange={open => {
            if (!open) setEditingStation(undefined);
          }}
        />
      )}

      {/* Schedule Dialog */}
      {scheduleStation && (
        <StationScheduleDialog
          open={!!scheduleStation}
          station={scheduleStation}
          onOpenChange={open => {
            if (!open) setScheduleStation(undefined);
          }}
        />
      )}
    </div>
  );
}
