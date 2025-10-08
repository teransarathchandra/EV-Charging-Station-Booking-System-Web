"use client";

import { Edit, XCircle, Plus, RefreshCw } from "lucide-react";
import { useState } from "react";

import { PermissionGate } from "@/components/auth/permission-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import { UserFormDialog } from "@/components/users";
import { USER_STATUS_CONFIG, HIGHLIGHT_TYPES } from "@/constants";
import { useAuth } from "@/contexts/auth-context";
import { useTableColumns } from "@/hooks/use-data-table";
import { useTableState } from "@/hooks/use-table-state";
import { useToast } from "@/hooks/use-toast";
import {
  useUsers,
  useChangeUserStatus,
  useUserRoles,
  type SystemUser,
} from "@/hooks/use-users";
import { type TableFilter, type TableColumn } from "@/types";

// Compatible interface for useTableState
interface ExtendedUserSearchParams {
  page: number;
  pageSize: number;
  search?: string;
  role?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | boolean | undefined;
}

function StatusBadge({ isActive }: { isActive: boolean }) {
  const config = isActive
    ? USER_STATUS_CONFIG.ACTIVE
    : USER_STATUS_CONFIG.INACTIVE;
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export default function UsersPage() {
  const {
    searchParams,
    memoizedSearchParams,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handlePageSizeChange,
  } = useTableState<ExtendedUserSearchParams>({
    page: 1,
    pageSize: 10,
    sortBy: "createdDate",
    sortOrder: "desc",
  });

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [confirmStatusChange, setConfirmStatusChange] = useState<{
    show: boolean;
    user: SystemUser | null;
    activate: boolean;
  }>({ show: false, user: null, activate: false });

  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const { data, isLoading, error, refetch } = useUsers(memoizedSearchParams);
  const { data: userRoles } = useUserRoles();
  const changeStatusMutation = useChangeUserStatus();

  const { createColumn, createStatusColumn } = useTableColumns<SystemUser>();

  const columns: TableColumn<SystemUser>[] = [
    createColumn("firstName", "Full Name", {
      width: "200px",
      highlightable: false,
      render: (_value, user) => {
        const fullName = `${user.firstName} ${user.lastName}`;
        const searchTerm = searchParams.search || "";

        if (searchTerm) {
          return (
            <HighlightedText
              className="font-medium"
              searchTerm={searchTerm}
              text={fullName}
            />
          );
        }

        return <span className="font-medium">{fullName}</span>;
      },
    }),
    createColumn("email", "Email", {
      width: "250px",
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
    createColumn("roleName", "Role", {
      width: "150px",
      highlightable: false,
      render: value => <Badge variant="outline">{value as string}</Badge>,
    }),
    createStatusColumn("isActive", "Status", value => (
      <StatusBadge isActive={value as boolean} />
    )),
  ];

  const filters: TableFilter[] = [
    {
      key: "role",
      label: "Role",
      type: "select",
      options: userRoles?.map(role => ({
        label: role.name,
        value: role.name,
      })) || [
        { label: "Backoffice", value: "Backoffice" },
        { label: "Station Operator", value: "StationOperator" },
      ],
    },
    {
      key: "isActive",
      label: "Status",
      type: "select",
      options: [
        { label: "Active", value: "true" },
        { label: "Inactive", value: "false" },
      ],
    },
  ];

  const handleStatusChange = (user: SystemUser, activate: boolean) => {
    if (!activate && currentUser?.id === user.id) {
      toast({
        title: "Action Not Allowed",
        description: "You cannot deactivate your own account",
        variant: "destructive",
      });
      return;
    }
    setConfirmStatusChange({ show: true, user, activate });
  };

  const confirmStatusChangeAction = async () => {
    if (!confirmStatusChange.user) return;

    try {
      await changeStatusMutation.mutateAsync({
        id: confirmStatusChange.user.id,
        isActive: confirmStatusChange.activate,
      });
      toast({
        title: "Success",
        description: `User ${confirmStatusChange.activate ? "activated" : "deactivated"} successfully`,
        variant: "success",
      });
      refetch();
    } catch {
      toast({
        title: "Error",
        description: `Failed to ${confirmStatusChange.activate ? "activate" : "deactivate"} user`,
        variant: "destructive",
      });
    } finally {
      setConfirmStatusChange({ show: false, user: null, activate: false });
    }
  };

  const actions = [
    {
      label: "Edit",
      icon: Edit,
      onClick: (user: SystemUser) => setSelectedUser(user),
    },
    {
      label: "Toggle Status",
      icon: XCircle,
      onClick: (user: SystemUser) => handleStatusChange(user, !user.isActive),
    },
  ];

  if (error) {
    return (
      <div className="flex-1 space-y-8">
        <PageHeader
          description="Manage system users and their roles"
          title="User Management"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Users" },
          ]}
        />
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <h3 className="text-destructive text-lg font-semibold">
              Error Loading Users
            </h3>
            <p className="text-muted-foreground mt-2">
              Failed to load users data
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
      <PageHeader
        description="Manage system users and their roles"
        title="User Management"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Users" },
        ]}
      >
        <PermissionGate permission="canManageUsers">
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </PermissionGate>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>System Users</CardTitle>
          <CardDescription>
            View and manage all system users and their access permissions.
            {data && ` Total: ${data.pagination.total} users`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            actions={actions}
            columns={columns}
            data={data?.data || []}
            emptyMessage="No users found. Click 'Add User' to create the first one."
            enableHighlighting={true}
            error={error ? String(error) : undefined}
            filters={filters}
            highlightOptions={{ type: HIGHLIGHT_TYPES.PRIMARY }}
            loading={isLoading}
            searchPlaceholder="Search by name or email..."
            searchQuery={searchParams.search || ""}
            sorting={[]}
            filterValues={{
              role: searchParams.role,
              isActive: searchParams.isActive,
            }}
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

      <UserFormDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSuccess={() => {
          refetch();
          setIsCreateDialogOpen(false);
        }}
      />

      {selectedUser && (
        <UserFormDialog
          open={true}
          user={selectedUser}
          onOpenChange={open => {
            if (!open) setSelectedUser(null);
          }}
          onSuccess={() => {
            refetch();
            setSelectedUser(null);
          }}
        />
      )}

      <Dialog
        open={confirmStatusChange.show}
        onOpenChange={open =>
          setConfirmStatusChange({ show: open, user: null, activate: false })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmStatusChange.activate ? "Activate" : "Deactivate"} User
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to{" "}
              {confirmStatusChange.activate ? "activate" : "deactivate"}{" "}
              {confirmStatusChange.user?.firstName}{" "}
              {confirmStatusChange.user?.lastName}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setConfirmStatusChange({
                  show: false,
                  user: null,
                  activate: false,
                })
              }
            >
              Cancel
            </Button>
            <Button
              variant={confirmStatusChange.activate ? "default" : "destructive"}
              onClick={confirmStatusChangeAction}
            >
              {confirmStatusChange.activate ? "Activate" : "Deactivate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
