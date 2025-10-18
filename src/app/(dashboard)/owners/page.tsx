"use client";
import {
  Edit,
  Eye,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
  ListChecks,
} from "lucide-react";
import { useState } from "react";

import { PermissionGate } from "@/components/auth/permission-gate";
import { ActiveBookingsDialog } from "@/components/bookings";
import { EvOwnerFormDialog, StatusBadge } from "@/components/ev-owners";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HighlightedText } from "@/components/ui/highlight";
import { EV_OWNER_STATUS_FILTERS, HIGHLIGHT_TYPES } from "@/constants";
import { useAuthStatus } from "@/hooks/use-auth";
import { useTableColumns } from "@/hooks/use-data-table";
import {
  useEvOwners,
  useChangeEvOwnerStatus,
  useDeleteEvOwner,
} from "@/hooks/use-ev-owners";
import {
  createHighlightableColumns,
  TABLE_HIGHLIGHT_PRESETS,
} from "@/hooks/use-table-highlight";
import { useTableState } from "@/hooks/use-table-state";
import { useToast } from "@/hooks/use-toast";
import { hasPermission } from "@/lib/permissions";
import {
  EvOwnerStatus,
  formatPhoneNumber,
  type EvOwner,
  type TableFilter,
  type TableColumn,
} from "@/types";

// Extended interface for table state compatibility
interface ExtendedEvOwnerSearchParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: EvOwnerStatus;
  sortBy?:
    | "firstName"
    | "lastName"
    | "email"
    | "nic"
    | "createdAt"
    | "updatedAt";
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | boolean | undefined;
}

export default function EvOwnersPage() {
  const { user } = useAuthStatus();

  const {
    searchParams,
    memoizedSearchParams,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handlePageSizeChange,
  } = useTableState<ExtendedEvOwnerSearchParams>({
    page: 1,
    pageSize: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    ownerId?: string;
    ownerName?: string;
  }>({ open: false });
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    owner?: EvOwner;
    action?: string;
  }>({ open: false });
  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    owner?: EvOwner;
    mode?: "view" | "edit" | "create";
  }>({ open: false });

  const [activeBookingsDialog, setActiveBookingsDialog] = useState<{
    open: boolean;
    owner?: EvOwner;
  }>({ open: false });

  const { data, isLoading, error, refetch } = useEvOwners(memoizedSearchParams);
  const changeStatusMutation = useChangeEvOwnerStatus();
  const deleteMutation = useDeleteEvOwner();
  const { toast } = useToast();
  const { createColumn, createStatusColumn } = useTableColumns<EvOwner>();
  const baseColumns: TableColumn<EvOwner>[] = [
    createColumn("nic", "NIC", {
      width: "120px",
      highlightable: true,
      highlightOptions: TABLE_HIGHLIGHT_PRESETS.emphasis.options,
    }),
    createColumn("firstName", "First Name", {
      width: "150px",
      highlightable: true,
    }),
    createColumn("lastName", "Last Name", {
      width: "150px",
      highlightable: true,
    }),
    createColumn("email", "Email", {
      width: "200px",
      highlightable: false,
      render: value => {
        const email = value as string;
        const searchTerm = searchParams.search || "";

        if (searchTerm) {
          return (
            <HighlightedText
              className="font-medium text-blue-600"
              options={{ type: HIGHLIGHT_TYPES.SECONDARY }}
              searchTerm={searchTerm}
              text={email}
            />
          );
        }

        return <span className="font-medium text-blue-600">{email}</span>;
      },
    }),
    createColumn("phone", "Phone", {
      highlightable: false,
      render: (_value, row) => {
        const evOwner = row as unknown as Record<string, unknown>;
        const phoneNumber =
          (evOwner.phoneNumber as string) ||
          (evOwner.PhoneNumber as string) ||
          (evOwner.phone as string) ||
          "";
        return formatPhoneNumber(phoneNumber);
      },
    }),
    createStatusColumn("status", "Status", (_value, row) => {
      const evOwner = row as unknown as Record<string, unknown>;
      const isActive =
        (evOwner.isActive as boolean) || (evOwner.IsActive as boolean) || false;
      const status = isActive ? EvOwnerStatus.ACTIVE : EvOwnerStatus.INACTIVE;
      return <StatusBadge status={status} />;
    }),
  ];

  const columns = createHighlightableColumns(baseColumns.slice(0, -2), {
    columns: ["nic", "firstName", "lastName"],
    preset: "default",
  }).concat(baseColumns.slice(-2));
  const filters: TableFilter[] = [
    {
      key: "status",
      label: "Status",
      type: "select",
      options: EV_OWNER_STATUS_FILTERS.slice(0, 2),
    },
  ];

  const handleConfirmStatusChange = async () => {
    if (!confirmDialog.owner) return;

    const isActive =
      confirmDialog.owner.isActive || confirmDialog.owner.IsActive || false;
    const newStatus = !isActive ? EvOwnerStatus.ACTIVE : EvOwnerStatus.INACTIVE;
    const actionText = isActive ? "deactivated" : "activated";

    try {
      await changeStatusMutation.mutateAsync({
        id: confirmDialog.owner.nic,
        status: newStatus,
        reason: `Status changed to ${newStatus}`,
      });
      toast({
        title: "Success",
        description: `EV Owner ${actionText} successfully`,
        variant: "success",
      });
      setConfirmDialog({ open: false });
    } catch (error) {
      console.error("Failed to change status:", error);
      toast({
        title: "Error",
        description: `Failed to ${isActive ? "deactivate" : "activate"} EV Owner`,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.ownerId) return;
    try {
      await deleteMutation.mutateAsync(deleteDialog.ownerId);
      toast({
        title: "Success",
        description: "EV Owner deleted successfully",
        variant: "success",
      });
      setDeleteDialog({ open: false });
    } catch (error) {
      console.error("Failed to delete owner:", error);
      toast({
        title: "Error",
        description: "Failed to delete EV Owner",
        variant: "destructive",
      });
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    setFormDialog({ open });
  };

  const handleDialogSuccess = () => {
    refetch();
  };

  const actions = [
    {
      label: "View Details",
      icon: Eye,
      onClick: (item: EvOwner) =>
        setFormDialog({ open: true, owner: item, mode: "view" }),
    },
    {
      label: "View Active Bookings",
      icon: ListChecks,
      onClick: (item: EvOwner) =>
        setActiveBookingsDialog({ open: true, owner: item }),
    },
    ...(hasPermission(user || null, "canEditEvOwners")
      ? [
          {
            label: "Edit",
            icon: Edit,
            onClick: (item: EvOwner) =>
              setFormDialog({ open: true, owner: item, mode: "edit" }),
          },
        ]
      : []),
    ...(hasPermission(user || null, "canActivateEvOwners") ||
    hasPermission(user || null, "canDeactivateEvOwners")
      ? [
          {
            label: "Toggle Status",
            icon: XCircle,
            onClick: (item: EvOwner) => {
              const isActive = item.isActive || item.IsActive || false;
              const action = isActive ? "deactivate" : "activate";
              setConfirmDialog({
                open: true,
                owner: item,
                action,
              });
            },
          },
        ]
      : []),
    ...(hasPermission(user || null, "canDeleteEvOwners")
      ? [
          {
            label: "Delete",
            icon: Trash2,
            onClick: (item: EvOwner) =>
              setDeleteDialog({
                open: true,
                ownerId: item.nic,
                ownerName: `${item.firstName} ${item.lastName}`,
              }),
            variant: "destructive" as const,
          },
        ]
      : []),
  ];
  if (error) {
    return (
      <div className="flex-1 space-y-8">
        <PageHeader
          description="Manage electric vehicle owners and their account status"
          title="EV Owners"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "EV Owners" },
          ]}
        />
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
    <div className="flex-1 space-y-8">
      {}
      <PageHeader
        description="Manage electric vehicle owners and their account status"
        title="EV Owners"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "EV Owners" },
        ]}
      >
        <PermissionGate permission="canCreateEvOwners">
          <Button onClick={() => setFormDialog({ open: true })}>
            <Plus className="mr-2 h-4 w-4" />
            Add Owner
          </Button>
        </PermissionGate>
      </PageHeader>
      {}
      <Card>
        <CardHeader>
          <CardTitle>EV Owner Management</CardTitle>
          <CardDescription>
            View and manage all registered EV owners in the system.
            {data && ` Total: ${data.pagination.total} owners`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            actions={actions}
            columns={columns}
            data={data?.data || []}
            emptyMessage="No EV owners found. Click 'Add Owner' to create the first one."
            enableHighlighting={true}
            error={error ? String(error) : undefined}
            filterValues={{ status: searchParams.status }}
            filters={filters}
            highlightOptions={{ type: HIGHLIGHT_TYPES.PRIMARY }}
            loading={isLoading}
            searchPlaceholder="Search by name, email, or NIC..."
            searchQuery={searchParams.search || ""}
            sorting={[]}
            pagination={{
              page: searchParams.page || 1,
              limit: searchParams.pageSize || 10,
              total: data?.pagination.total || 0,
              totalPages: data?.pagination.totalPages || 0,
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
      <EvOwnerFormDialog
        mode={formDialog.mode || "create"}
        open={formDialog.open}
        owner={formDialog.owner}
        onOpenChange={handleDialogOpenChange}
        onSuccess={handleDialogSuccess}
      />
      {}
      <Dialog
        open={deleteDialog.open}
        onOpenChange={open => setDeleteDialog({ ...deleteDialog, open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete EV Owner</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {deleteDialog.ownerName}? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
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
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status Change Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onOpenChange={open => setConfirmDialog({ open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Status Change</DialogTitle>
            <DialogDescription>
              Are you sure you want to {confirmDialog.action}{" "}
              {confirmDialog.owner?.firstName} {confirmDialog.owner?.lastName}
              &apos;s account?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDialog({ open: false })}
            >
              Cancel
            </Button>
            <Button
              disabled={changeStatusMutation.isPending}
              onClick={handleConfirmStatusChange}
            >
              {changeStatusMutation.isPending ? "Processing..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Active Bookings Dialog */}
      {activeBookingsDialog.owner && (
        <ActiveBookingsDialog
          evOwnerNIC={activeBookingsDialog.owner.nic}
          evOwnerName={`${activeBookingsDialog.owner.firstName} ${activeBookingsDialog.owner.lastName}`}
          open={activeBookingsDialog.open}
          onOpenChange={open =>
            setActiveBookingsDialog({ ...activeBookingsDialog, open })
          }
        />
      )}
    </div>
  );
}
