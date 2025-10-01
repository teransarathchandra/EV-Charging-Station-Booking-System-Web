"use client";

import { CheckCircle, Edit, XCircle } from "lucide-react";
import { useState } from "react";

import { PermissionGate } from "@/components/auth/permission-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserFormDialog } from "@/components/users";
import { TABLE_ALIGNMENT } from "@/constants";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import {
  useUsers,
  useChangeUserStatus,
  type SystemUser,
} from "@/hooks/use-users";

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [confirmStatusChange, setConfirmStatusChange] = useState<{
    show: boolean;
    user: SystemUser | null;
    activate: boolean;
  }>({ show: false, user: null, activate: false });
  const pageSize = 10;

  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const changeStatusMutation = useChangeUserStatus();

  const {
    data: usersData,
    isLoading,
    error,
    refetch,
  } = useUsers({
    page,
    limit: pageSize,
    search: searchTerm.length > 0 ? searchTerm : undefined,
  });

  if (error) {
    toast({
      title: "Error",
      description: error.message || "Failed to load users",
      variant: "destructive",
    });
  }

  const handleStatusChange = (user: SystemUser, activate: boolean) => {
    // Prevent users from deactivating themselves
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
      });

      // Refresh the user list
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage system users and their roles
          </p>
        </div>
        <PermissionGate permission="canManageUsers">
          <Button onClick={() => setIsCreateDialogOpen(true)}>Add User</Button>
        </PermissionGate>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Users</CardTitle>
          <div className="flex items-center space-x-2">
            <Input
              className="max-w-sm"
              placeholder="Search users..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className={TABLE_ALIGNMENT.LEFT}>
                    Full Name
                  </TableHead>
                  <TableHead className={TABLE_ALIGNMENT.LEFT}>Email</TableHead>
                  <TableHead className={TABLE_ALIGNMENT.CENTER}>Role</TableHead>
                  <TableHead className={TABLE_ALIGNMENT.CENTER}>
                    Status
                  </TableHead>
                  <TableHead className={TABLE_ALIGNMENT.CENTER}>
                    Assigned Stations
                  </TableHead>
                  <TableHead className={TABLE_ALIGNMENT.LEFT}>
                    Created
                  </TableHead>
                  <TableHead className={TABLE_ALIGNMENT.RIGHT}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersData?.data?.map((user, index) => (
                  <TableRow key={`${user.id}-${index}`}>
                    <TableCell className={TABLE_ALIGNMENT.LEFT}>
                      {user.fullName}
                    </TableCell>
                    <TableCell className={TABLE_ALIGNMENT.LEFT}>
                      {user.email}
                    </TableCell>
                    <TableCell className={TABLE_ALIGNMENT.CENTER}>
                      <Badge
                        variant={
                          user.roleName === "Backoffice"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {user.roleName}
                      </Badge>
                    </TableCell>
                    <TableCell className={TABLE_ALIGNMENT.CENTER}>
                      <Badge
                        variant={user.isActive ? "success" : "destructive"}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className={TABLE_ALIGNMENT.CENTER}>
                      {user.assignedStationsCount}
                    </TableCell>
                    <TableCell className={TABLE_ALIGNMENT.LEFT}>
                      {new Date(user.createdDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className={TABLE_ALIGNMENT.RIGHT}>
                      <PermissionGate permission="canManageUsers">
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedUser(user)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>

                          {user.isActive ? (
                            <Button
                              size="sm"
                              title="Deactivate user"
                              variant="ghost"
                              onClick={() => handleStatusChange(user, false)}
                            >
                              <XCircle className="text-destructive h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              title="Activate user"
                              variant="ghost"
                              onClick={() => handleStatusChange(user, true)}
                            >
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </Button>
                          )}
                        </div>
                      </PermissionGate>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {usersData?.pagination && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-muted-foreground text-sm">
                Showing {usersData.data.length} of {usersData.pagination.total}{" "}
                users
              </p>
              <div className="flex items-center space-x-2">
                <Button
                  disabled={page <= 1}
                  size="sm"
                  variant="outline"
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {page} of {usersData.pagination.totalPages}
                </span>
                <Button
                  disabled={page >= usersData.pagination.totalPages}
                  size="sm"
                  variant="outline"
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create User Dialog */}
      <UserFormDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSuccess={() => {
          refetch();
          setIsCreateDialogOpen(false);
        }}
      />

      {/* Edit User Dialog */}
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

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmStatusChange.show}
        onOpenChange={open =>
          setConfirmStatusChange({ show: open, user: null, activate: false })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmStatusChange.activate
                ? "Activate User"
                : "Deactivate User"}
            </DialogTitle>
            <DialogDescription>
              {confirmStatusChange.activate
                ? `Are you sure you want to activate ${confirmStatusChange.user?.firstName} ${confirmStatusChange.user?.lastName}? They will regain access to the system.`
                : `Are you sure you want to deactivate ${confirmStatusChange.user?.firstName} ${confirmStatusChange.user?.lastName}? They will lose access to the system.`}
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
              disabled={changeStatusMutation.isPending}
              variant={confirmStatusChange.activate ? "default" : "destructive"}
              onClick={confirmStatusChangeAction}
            >
              {changeStatusMutation.isPending
                ? "Processing..."
                : confirmStatusChange.activate
                  ? "Activate"
                  : "Deactivate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
