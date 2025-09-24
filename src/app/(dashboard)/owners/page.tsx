"use client";

import {
  Users,
  Search,
  Plus,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Eye,
  Filter,
  RefreshCw,
} from "lucide-react";
import { useState } from "react";

import { EvOwnerFormDialog } from "@/components/ev-owners";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  useEvOwners,
  useChangeEvOwnerStatus,
  useDeleteEvOwner,
} from "@/hooks/use-ev-owners";
import {
  EvOwnerStatus,
  getEvOwnerStatusVariant,
  getEvOwnerStatusText,
  formatPhoneNumber,
  type EvOwnerSearchParams,
  type EvOwner,
} from "@/types";

function StatusBadge({ status }: { status: EvOwnerStatus }) {
  const variant = getEvOwnerStatusVariant(status);
  const text = getEvOwnerStatusText(status);
  const icon =
    status === EvOwnerStatus.ACTIVE || status === EvOwnerStatus.REACTIVATED
      ? CheckCircle
      : XCircle;
  const Icon = icon;

  return (
    <Badge className="flex items-center gap-1" variant={variant}>
      <Icon className="h-3 w-3" />
      {text}
    </Badge>
  );
}

export default function EvOwnersPage() {
  const [searchParams, setSearchParams] = useState<EvOwnerSearchParams>({
    page: 1,
    limit: 10,
    search: "",
    status: undefined,
    sortBy: "firstName",
    sortOrder: "asc",
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    ownerId?: string;
    ownerName?: string;
  }>({ open: false });

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    owner?: EvOwner;
  }>({ open: false });

  const { data, isLoading, error, refetch } = useEvOwners(searchParams);
  const changeStatusMutation = useChangeEvOwnerStatus();
  const deleteMutation = useDeleteEvOwner();

  const handleSearch = (value: string) => {
    setSearchParams(prev => ({ ...prev, search: value, page: 1 }));
  };

  const handleStatusFilter = (status: string) => {
    setSearchParams(prev => ({
      ...prev,
      status: status === "all" ? undefined : (status as EvOwnerStatus),
      page: 1,
    }));
  };

  const handleStatusChange = async (
    ownerId: string,
    newStatus: EvOwnerStatus
  ) => {
    try {
      await changeStatusMutation.mutateAsync({
        id: ownerId,
        status: newStatus,
        reason: `Status changed to ${newStatus}`,
      });
    } catch (error) {
      console.error("Failed to change status:", error);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.ownerId) return;

    try {
      await deleteMutation.mutateAsync(deleteDialog.ownerId);
      setDeleteDialog({ open: false });
    } catch (error) {
      console.error("Failed to delete owner:", error);
    }
  };

  const getNextStatus = (
    currentStatus: EvOwnerStatus
  ): EvOwnerStatus | null => {
    switch (currentStatus) {
      case EvOwnerStatus.ACTIVE:
        return EvOwnerStatus.INACTIVE;
      case EvOwnerStatus.INACTIVE:
        return EvOwnerStatus.ACTIVE;
      case EvOwnerStatus.DEACTIVATED:
        return EvOwnerStatus.REACTIVATED;
      case EvOwnerStatus.REACTIVATED:
        return EvOwnerStatus.INACTIVE;
      default:
        return null;
    }
  };

  const getStatusActionText = (currentStatus: EvOwnerStatus): string => {
    const nextStatus = getNextStatus(currentStatus);
    if (!nextStatus) return "No Action Available";

    switch (nextStatus) {
      case EvOwnerStatus.ACTIVE:
        return "Activate";
      case EvOwnerStatus.INACTIVE:
        return "Deactivate";
      case EvOwnerStatus.REACTIVATED:
        return "Reactivate";
      default:
        return "Change Status";
    }
  };

  if (error) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <h3 className="text-destructive text-lg font-semibold">
              Error Loading EV Owners
            </h3>
            <p className="text-muted-foreground mt-2">
              Failed to load EV owners data
            </p>
            <Button className="mt-4" onClick={() => refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">EV Owners</h2>
          <p className="text-muted-foreground">
            Manage electric vehicle owners and their accounts
          </p>
        </div>
        <Button onClick={() => setFormDialog({ open: true })}>
          <Plus className="mr-2 h-4 w-4" />
          Add EV Owner
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total EV Owners
            </CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data?.pagination.total || 0}
            </div>
            <p className="text-muted-foreground text-xs">
              {data?.pagination.totalPages || 0} pages total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Owners</CardTitle>
            <CheckCircle className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data?.data?.filter(
                owner =>
                  owner.status === EvOwnerStatus.ACTIVE ||
                  owner.status === EvOwnerStatus.REACTIVATED
              ).length || 0}
            </div>
            <p className="text-muted-foreground text-xs">
              Currently active accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Page</CardTitle>
            <Filter className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data?.pagination.page || 1}
            </div>
            <p className="text-muted-foreground text-xs">
              of {data?.pagination.totalPages || 1} pages
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>EV Owners Directory</CardTitle>
          <CardDescription>
            View and manage all registered EV owners
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-2">
              <div className="relative max-w-sm">
                <Search className="text-muted-foreground absolute top-2.5 left-2 h-4 w-4" />
                <Input
                  className="pl-8"
                  placeholder="Search by name, NIC, or email..."
                  value={searchParams.search || ""}
                  onChange={e => handleSearch(e.target.value)}
                />
              </div>
              <Select
                value={searchParams.status || "all"}
                onValueChange={handleStatusFilter}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value={EvOwnerStatus.ACTIVE}>Active</SelectItem>
                  <SelectItem value={EvOwnerStatus.INACTIVE}>
                    Inactive
                  </SelectItem>
                  <SelectItem value={EvOwnerStatus.DEACTIVATED}>
                    Deactivated
                  </SelectItem>
                  <SelectItem value={EvOwnerStatus.REACTIVATED}>
                    Reactivated
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              disabled={isLoading}
              variant="outline"
              onClick={() => refetch()}
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>NIC</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell className="py-8 text-center" colSpan={7}>
                      <RefreshCw className="mx-auto h-6 w-6 animate-spin" />
                      <p className="text-muted-foreground mt-2">
                        Loading EV Owners...
                      </p>
                    </TableCell>
                  </TableRow>
                ) : data?.data.length === 0 ? (
                  <TableRow>
                    <TableCell className="py-8 text-center" colSpan={7}>
                      <p className="text-muted-foreground">
                        No EV Owners found
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  data?.data.map(owner => (
                    <TableRow key={owner.id}>
                      <TableCell className="font-medium">
                        {owner.firstName} {owner.lastName}
                      </TableCell>
                      <TableCell className="font-mono">{owner.nic}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{owner.email}</div>
                          <div className="text-muted-foreground">
                            {formatPhoneNumber(owner.phone)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={owner.status} />
                      </TableCell>
                      <TableCell>
                        {new Date(owner.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {new Date(owner.updatedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              className="h-8 w-8 p-0"
                              disabled={changeStatusMutation.isPending}
                              variant="ghost"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                setFormDialog({ open: true, owner })
                              }
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Owner
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {getNextStatus(owner.status) && (
                              <DropdownMenuItem
                                onClick={() => {
                                  const nextStatus = getNextStatus(
                                    owner.status
                                  );
                                  if (nextStatus) {
                                    handleStatusChange(owner.id, nextStatus);
                                  }
                                }}
                              >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                {getStatusActionText(owner.status)}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() =>
                                setDeleteDialog({
                                  open: true,
                                  ownerId: owner.id,
                                  ownerName: `${owner.firstName} ${owner.lastName}`,
                                })
                              }
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Owner
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {data?.pagination && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-2 py-4">
              <div className="text-muted-foreground text-sm">
                Showing {(data.pagination.page - 1) * data.pagination.limit + 1}{" "}
                to{" "}
                {Math.min(
                  data.pagination.page * data.pagination.limit,
                  data.pagination.total
                )}{" "}
                of {data.pagination.total} entries
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  disabled={!data.pagination.hasPrev}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setSearchParams(prev => ({ ...prev, page: prev.page! - 1 }))
                  }
                >
                  Previous
                </Button>
                <Button
                  disabled={!data.pagination.hasNext}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setSearchParams(prev => ({ ...prev, page: prev.page! + 1 }))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* EV Owner Form Dialog */}
      <EvOwnerFormDialog
        open={formDialog.open}
        owner={formDialog.owner}
        onOpenChange={open =>
          setFormDialog(prev => ({
            ...prev,
            open,
          }))
        }
        onSuccess={() => {
          // Refresh the data after successful create/update
          refetch();
        }}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onOpenChange={open => setDeleteDialog({ ...deleteDialog, open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete EV Owner</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteDialog.ownerName}</strong>? This action cannot be
              undone and will remove all associated data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              disabled={deleteMutation.isPending}
              variant="outline"
              onClick={() => setDeleteDialog({ open: false })}
            >
              Cancel
            </Button>
            <Button
              disabled={deleteMutation.isPending}
              variant="destructive"
              onClick={handleDelete}
            >
              {deleteMutation.isPending ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Owner"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
