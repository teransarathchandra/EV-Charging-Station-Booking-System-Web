"use client";

import {
  Edit,
  Eye,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { PermissionGate } from "@/components/auth/permission-gate";
import { EvOwnerFormDialog } from "@/components/ev-owners";
import { PageHeader } from "@/components/layout/page-header";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTableColumns } from "@/hooks/use-data-table";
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
  type TableFilter,
  type TableColumn,
} from "@/types";

function StatusBadge({ status }: { status: EvOwnerStatus }) {
  const variant = getEvOwnerStatusVariant(status);
  const text = getEvOwnerStatusText(status);

  return <Badge variant={variant}>{text}</Badge>;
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

  // Table setup - not using the hook since we have server-side pagination
  const { createColumn, createStatusColumn, createActionColumn } =
    useTableColumns<EvOwner>();

  // Column definitions
  const columns: TableColumn<EvOwner>[] = [
    createColumn("nic", "NIC", { width: "120px" }),
    createColumn("firstName", "First Name", { width: "150px" }),
    createColumn("lastName", "Last Name", { width: "150px" }),
    createColumn("email", "Email", {
      width: "200px",
      render: value => (
        <span className="font-medium text-blue-600">{value as string}</span>
      ),
    }),
    createColumn("phone", "Phone", {
      width: "140px",
      render: value => formatPhoneNumber(value as string),
    }),
    createStatusColumn("status", "Status", value => (
      <StatusBadge status={value as EvOwnerStatus} />
    )),
    createActionColumn((_, item) => (
      <div className="flex items-center space-x-2">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setFormDialog({ open: true, owner: item })}
        >
          <Eye className="h-4 w-4" />
        </Button>
        <PermissionGate permission="canEditEvOwners">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setFormDialog({ open: true, owner: item })}
          >
            <Edit className="h-4 w-4" />
          </Button>
        </PermissionGate>
        <PermissionGate permission="canDeleteEvOwners">
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              setDeleteDialog({
                open: true,
                ownerId: item.id,
                ownerName: `${item.firstName} ${item.lastName}`,
              })
            }
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </PermissionGate>
      </div>
    )),
  ];

  // Table filters
  const filters: TableFilter[] = [
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        { label: "Active", value: EvOwnerStatus.ACTIVE },
        { label: "Inactive", value: EvOwnerStatus.INACTIVE },
        { label: "Deactivated", value: EvOwnerStatus.DEACTIVATED },
        { label: "Reactivated", value: EvOwnerStatus.REACTIVATED },
      ],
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

  // Table actions (for dropdown)
  const actions = [
    {
      label: "View Details",
      icon: Eye,
      onClick: (item: EvOwner) => setFormDialog({ open: true, owner: item }),
    },
    {
      label: "Edit",
      icon: Edit,
      onClick: (item: EvOwner) => setFormDialog({ open: true, owner: item }),
    },
    {
      label: "Change Status",
      icon: MoreHorizontal,
      onClick: (item: EvOwner) => {
        const nextStatus = getNextStatus(item.status);
        if (nextStatus) {
          handleStatusChange(item.id, nextStatus);
        }
      },
      disabled: (item: EvOwner) => getNextStatus(item.status) === null,
    },
    {
      label: "Delete",
      icon: Trash2,
      onClick: (item: EvOwner) =>
        setDeleteDialog({
          open: true,
          ownerId: item.id,
          ownerName: `${item.firstName} ${item.lastName}`,
        }),
      variant: "destructive" as const,
    },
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
      {/* Page Header */}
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

      {/* Main Content */}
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
            error={error ? String(error) : undefined}
            filterValues={{ status: searchParams.status }}
            filters={filters}
            loading={isLoading}
            searchPlaceholder="Search by name, email, or NIC..."
            searchQuery={searchParams.search || ""}
            sorting={[]}
            pagination={{
              page: searchParams.page || 1,
              limit: searchParams.limit || 10,
              total: data?.pagination.total || 0,
              totalPages: data?.pagination.totalPages || 0,
            }}
            onFilterChange={handleFilterChange}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSearchChange={handleSearch}
            onSelectionChange={() => {}} // Not using selection for now
            onSortChange={() => {}} // Server-side sorting handled elsewhere
          />
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <EvOwnerFormDialog
        open={formDialog.open}
        owner={formDialog.owner}
        onOpenChange={open => setFormDialog({ ...formDialog, open })}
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
    </div>
  );
}
