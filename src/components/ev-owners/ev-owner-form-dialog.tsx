"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  User,
  CreditCard,
  Mail,
  Phone,
  UserPlus,
  Lock,
  Edit,
  Eye,
  Calendar,
  Shield,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";

import { StatusBadge, getStatusDescription } from "@/components/ev-owners";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCreateEvOwner, useUpdateEvOwner } from "@/hooks/use-ev-owners";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils/date";
import {
  createEvOwnerSchema,
  updateEvOwnerSchema,
  type CreateEvOwnerInput,
  type UpdateEvOwnerInput,
  type EvOwner,
  EvOwnerStatus,
  formatPhoneNumber,
} from "@/types";

interface EvOwnerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  owner?: EvOwner | undefined;
  onSuccess?: () => void;
  mode?: "view" | "edit" | "create";
}

export function EvOwnerFormDialog({
  open,
  onOpenChange,
  owner,
  onSuccess,
  mode: initialMode = "create",
}: EvOwnerFormDialogProps) {
  const { toast } = useToast();
  const [mode, setMode] = useState<"view" | "edit" | "create">(
    owner ? (initialMode === "create" ? "view" : initialMode) : "create"
  );

  const isEditing = mode === "edit";
  const isViewing = mode === "view";
  const isCreating = mode === "create";

  const createMutation = useCreateEvOwner();
  const updateMutation = useUpdateEvOwner();

  const form = useForm<CreateEvOwnerInput | UpdateEvOwnerInput>({
    resolver: zodResolver(
      isEditing ? updateEvOwnerSchema : createEvOwnerSchema
    ),
    defaultValues: {
      nic: "",
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
    },
  });

  // Update form values when owner prop changes or mode changes
  useEffect(() => {
    if ((isEditing || isViewing) && owner && open) {
      form.reset({
        id: owner.id,
        nic: owner.nic,
        firstName: owner.firstName,
        lastName: owner.lastName,
        email: owner.email,
        phoneNumber:
          ((owner as unknown as Record<string, unknown>)
            .phoneNumber as string) ||
          ((owner as unknown as Record<string, unknown>)
            .PhoneNumber as string) ||
          ((owner as unknown as Record<string, unknown>).phone as string) ||
          "",
      });
    } else if (isCreating && open) {
      form.reset({
        nic: "",
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        password: "",
      });
    }
  }, [owner, isEditing, isViewing, isCreating, open, form]);

  const onSubmit = async (data: CreateEvOwnerInput | UpdateEvOwnerInput) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync(data as UpdateEvOwnerInput);
        toast({
          title: "Success",
          description: "EV Owner updated successfully",
          variant: "success",
        });
      } else {
        await createMutation.mutateAsync(data as CreateEvOwnerInput);
        toast({
          title: "Success",
          description: "EV Owner created successfully",
          variant: "success",
        });
      }
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error("Form submission error:", error);
      if (
        error instanceof Error &&
        error.message.includes("NIC_ALREADY_EXISTS")
      ) {
        form.setError("nic", {
          type: "manual",
          message: "An EV Owner with this NIC already exists",
        });
      } else {
        toast({
          title: "Error",
          description:
            error instanceof Error ? error.message : "Failed to save EV Owner",
          variant: "destructive",
        });
      }
    }
  };

  const handleCancel = () => {
    form.reset();
    onOpenChange(false);
  };

  const handleEditMode = () => {
    setMode("edit");
  };

  const getViewModeFooter = () => (
    <DialogFooter className="mt-6 gap-3 border-t pt-4">
      <Button
        size="default"
        variant="outline"
        onClick={() => onOpenChange(false)}
      >
        Close
      </Button>
      <Button size="default" onClick={handleEditMode}>
        <Edit className="mr-2 h-4 w-4" />
        Edit
      </Button>
    </DialogFooter>
  );

  const getCurrentStatus = () => {
    if (!owner) return EvOwnerStatus.INACTIVE;
    return owner.isActive || owner.IsActive
      ? EvOwnerStatus.ACTIVE
      : EvOwnerStatus.INACTIVE;
  };

  const getPhoneNumber = () => {
    if (!owner) return "";
    return (
      ((owner as unknown as Record<string, unknown>).phoneNumber as string) ||
      ((owner as unknown as Record<string, unknown>).PhoneNumber as string) ||
      ((owner as unknown as Record<string, unknown>).phone as string) ||
      ""
    );
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader className="space-y-3 border-b pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-full">
                {isViewing ? (
                  <Eye className="text-primary h-4 w-4" />
                ) : isEditing ? (
                  <Edit className="text-primary h-4 w-4" />
                ) : (
                  <UserPlus className="text-primary h-4 w-4" />
                )}
              </div>
              <div>
                <DialogTitle className="text-lg">
                  {isViewing
                    ? "EV Owner Details"
                    : isEditing
                      ? "Edit EV Owner"
                      : "Create New EV Owner"}
                </DialogTitle>
                <DialogDescription className="text-sm">
                  {isViewing
                    ? `View ${owner?.firstName} ${owner?.lastName}'s information`
                    : isEditing
                      ? "Update the EV owner's information. Note that NIC cannot be changed after creation."
                      : "Fill in the details below to create a new EV owner account. All fields are required."}
                </DialogDescription>
              </div>
            </div>
            {isViewing && (
              <Button size="sm" variant="outline" onClick={handleEditMode}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}
          </div>
        </DialogHeader>

        {isViewing ? (
          // View Mode - Read-only information display
          <div className="space-y-6">
            {/* Personal Information Section */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <User className="h-4 w-4" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-muted-foreground text-xs font-medium">
                    First Name
                  </label>
                  <p className="mt-1 text-sm">{owner?.firstName}</p>
                </div>
                <div>
                  <label className="text-muted-foreground text-xs font-medium">
                    Last Name
                  </label>
                  <p className="mt-1 text-sm">{owner?.lastName}</p>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-muted-foreground text-xs font-medium">
                    National Identity Card (NIC)
                  </label>
                  <p className="mt-1 font-mono text-sm">{owner?.nic}</p>
                </div>
              </div>
            </div>

            <div className="bg-border h-px"></div>

            {/* Contact Information Section */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Mail className="h-4 w-4" />
                Contact Information
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="text-muted-foreground h-4 w-4" />
                  <div>
                    <label className="text-muted-foreground text-xs font-medium">
                      Email Address
                    </label>
                    <p className="mt-1 text-sm text-blue-600">{owner?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="text-muted-foreground h-4 w-4" />
                  <div>
                    <label className="text-muted-foreground text-xs font-medium">
                      Phone Number
                    </label>
                    <p className="mt-1 text-sm">
                      {formatPhoneNumber(getPhoneNumber())}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-border h-px"></div>

            {/* Account Status Section */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Shield className="h-4 w-4" />
                Account Status
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-muted-foreground text-xs font-medium">
                    Current Status
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <StatusBadge status={getCurrentStatus()} />
                  </div>
                  <p className="text-muted-foreground mt-2 text-xs">
                    {getStatusDescription(getCurrentStatus())}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Calendar className="text-muted-foreground h-4 w-4" />
                    <div>
                      <label className="text-muted-foreground text-xs font-medium">
                        Created Date
                      </label>
                      <p className="mt-1 text-sm">
                        {owner?.createdAt ? formatDate(owner.createdAt) : "N/A"}
                      </p>
                    </div>
                  </div>

                  {owner?.updatedAt && (
                    <div className="flex items-center gap-3">
                      <Calendar className="text-muted-foreground h-4 w-4" />
                      <div>
                        <label className="text-muted-foreground text-xs font-medium">
                          Last Updated
                        </label>
                        <p className="mt-1 text-sm">
                          {owner?.updatedAt
                            ? formatDate(owner.updatedAt)
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {getViewModeFooter()}
          </div>
        ) : (
          // Edit/Create Mode - Form fields
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="flex items-center gap-2 text-sm font-medium">
                        <User className="text-muted-foreground h-4 w-4" />
                        First Name
                      </FormLabel>
                      <FormControl>
                        <Input className="h-10" placeholder="John" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="flex items-center gap-2 text-sm font-medium">
                        <User className="text-muted-foreground h-4 w-4" />
                        Last Name
                      </FormLabel>
                      <FormControl>
                        <Input className="h-10" placeholder="Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="nic"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="flex items-center gap-2 text-sm font-medium">
                      <CreditCard className="text-muted-foreground h-4 w-4" />
                      National Identity Card (NIC)
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="h-10"
                        disabled={isEditing}
                        placeholder="123456789V or 200012345678"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      {isEditing
                        ? "NIC cannot be modified after creation"
                        : "Enter 9 digits followed by V/X or 12 digits"}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="flex items-center gap-2 text-sm font-medium">
                      <Mail className="text-muted-foreground h-4 w-4" />
                      Email Address
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="h-10"
                        placeholder="john.doe@example.com"
                        type="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="flex items-center gap-2 text-sm font-medium">
                      <Phone className="text-muted-foreground h-4 w-4" />
                      Phone Number
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="h-10"
                        placeholder="+94771234567 or 0771234567"
                        type="tel"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Sri Lankan mobile number format
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!isEditing && (
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="flex items-center gap-2 text-sm font-medium">
                        <Lock className="text-muted-foreground h-4 w-4" />
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          className="h-10"
                          placeholder="Enter password (min. 8 characters)"
                          type="password"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-xs">
                        Password must be at least 8 characters long
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <DialogFooter className="mt-4 gap-3 border-t pt-4">
                <Button
                  disabled={isPending}
                  size="default"
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button
                  className="min-w-[120px]"
                  disabled={isPending}
                  size="default"
                  type="submit"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 h-4 w-4" />
                      {isEditing ? "Update" : "Create"}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
