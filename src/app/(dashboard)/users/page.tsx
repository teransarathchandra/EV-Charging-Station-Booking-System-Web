"use client";

import { Edit } from "lucide-react";
import { useState } from "react";

import { PermissionGate } from "@/components/auth/permission-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useToast } from "@/hooks/use-toast";
import { useUsers, type SystemUser } from "@/hooks/use-users";

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const pageSize = 10;

  const { toast } = useToast();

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
                  <TableHead>Full Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned Stations</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersData?.data?.map((user, index) => (
                  <TableRow key={`${user.id}-${index}`}>
                    <TableCell>{user.fullName}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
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
                    <TableCell>
                      <Badge
                        variant={user.isActive ? "success" : "destructive"}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>{user.assignedStationsCount}</TableCell>
                    <TableCell>
                      {new Date(user.createdDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <PermissionGate permission="canManageUsers">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedUser(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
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
    </div>
  );
}
