"use client";

import {
  Plus,
  Search,
  Filter,
  MapPin,
  Zap,
  Power,
  Settings,
} from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

import {
  StationFormDialog,
  StationScheduleDialog,
} from "@/components/stations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStations, useDeactivateStation } from "@/hooks/use-stations";
import { StationStatus, StationType } from "@/types/enums";
import {
  STATION_STATUS_LABELS,
  STATION_TYPE_LABELS,
  type ChargingStation,
} from "@/types/station";

export default function StationsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<
    ChargingStation | undefined
  >();
  const [scheduleStation, setScheduleStation] = useState<
    ChargingStation | undefined
  >();

  const queryParams = React.useMemo(() => {
    const params: Record<string, unknown> = { page, limit: 10 };
    if (search) params.search = search;
    if (statusFilter && statusFilter !== "all") params.status = statusFilter;
    if (typeFilter && typeFilter !== "all") params.type = typeFilter;
    return params;
  }, [search, statusFilter, typeFilter, page]);

  const { data: stationsData, isLoading, error } = useStations(queryParams);

  const deactivateStationMutation = useDeactivateStation();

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

  const getStatusBadgeVariant = (status: StationStatus) => {
    switch (status) {
      case StationStatus.ACTIVE:
        return "default";
      case StationStatus.INACTIVE:
        return "secondary";
      case StationStatus.MAINTENANCE:
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getTypeBadgeVariant = (type: StationType) => {
    return type === StationType.DC ? "default" : "secondary";
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Charging Stations</h1>
        </div>
        <div className="mt-6 flex h-32 items-center justify-center">
          <div className="text-muted-foreground">Loading stations...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Charging Stations</h1>
        </div>
        <div className="mt-6 flex h-32 items-center justify-center">
          <div className="text-red-500">
            Error loading stations: {error.message}
          </div>
        </div>
      </div>
    );
  }

  const stations = stationsData?.data || [];
  const pagination = stationsData?.pagination;

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Charging Stations</h1>
        <StationFormDialog
          open={createDialogOpen}
          trigger={
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Station
            </Button>
          }
          onOpenChange={setCreateDialogOpen}
        />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Stations
            </CardTitle>
            <MapPin className="text-muted-foreground h-4 w-4" />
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
            <Power className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stations.filter(s => s.status === StationStatus.ACTIVE).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              DC Fast Charging
            </CardTitle>
            <Zap className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stations.filter(s => s.type === StationType.DC).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Available Slots
            </CardTitle>
            <Settings className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stations.reduce((sum, s) => sum + s.availableSlots, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            className="pl-9"
            placeholder="Search stations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {Object.entries(STATION_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[140px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {Object.entries(STATION_TYPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6">
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Station</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Slots</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stations.length === 0 ? (
                <TableRow>
                  <TableCell className="h-24 text-center" colSpan={7}>
                    No stations found.
                  </TableCell>
                </TableRow>
              ) : (
                stations.map(station => (
                  <TableRow key={station.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{station.name}</div>
                        <div className="text-muted-foreground text-sm">
                          ID: {station.id}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {station.location.city}
                        </div>
                        <div className="text-muted-foreground text-sm">
                          {station.location.address}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getTypeBadgeVariant(station.type)}>
                        {STATION_TYPE_LABELS[station.type]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>
                          {station.availableSlots}/{station.totalSlots}{" "}
                          available
                        </div>
                        <div className="text-muted-foreground text-xs">
                          {Math.round(
                            (station.availableSlots / station.totalSlots) * 100
                          )}
                          % utilization
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      LKR {station.pricePerHour.toFixed(2)}/hr
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(station.status)}>
                        {STATION_STATUS_LABELS[station.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingStation(station)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setScheduleStation(station)}
                        >
                          Schedule
                        </Button>
                        {station.status === StationStatus.ACTIVE && (
                          <Button
                            disabled={deactivateStationMutation.isPending}
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              handleDeactivate(station.id!, station.name)
                            }
                          >
                            {deactivateStationMutation.isPending
                              ? "..."
                              : "Deactivate"}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-muted-foreground text-sm">
            Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
            {pagination.total} stations
          </div>
          <div className="flex gap-2">
            <Button
              disabled={page <= 1}
              size="sm"
              variant="outline"
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <Button
              disabled={page >= pagination.totalPages}
              size="sm"
              variant="outline"
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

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
