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
  updateEvOwnerSchemaNew,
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

  const form = useForm({
    resolver: zodResolver(
      isEditing ? updateEvOwnerSchemaNew : createEvOwnerSchema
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

  // Update mode when props change
  useEffect(() => {
    if (open) {
      if (owner && initialMode) {
        setMode(initialMode);
      } else if (owner) {
        setMode("view");
      } else {
        setMode("create");
      }
    }
  }, [owner, initialMode, open]);

  // Update form values when owner prop changes or mode changes
  useEffect(() => {
    if ((isEditing || isViewing) && owner && open) {
      const ownerId =
        owner.id ||
        ((owner as unknown as Record<string, unknown>)._id as string) ||
        ((owner as unknown as Record<string, unknown>).ID as string) ||
        ((owner as unknown as Record<string, unknown>).ownerId as string) ||
        owner.nic;

      form.reset({
        id: ownerId,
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

  const onSubmit = async (data: Record<string, unknown>) => {
    try {
      const formData = data;

      const cleanedData = isEditing
        ? ({
            id: formData.id as string,
            nic: formData.nic as string,
            firstName: formData.firstName as string,
            lastName: formData.lastName as string,
            email: formData.email as string,
            phoneNumber: formData.phoneNumber as string,
            ...(formData.password
              ? { password: formData.password as string }
              : {}),
          } as UpdateEvOwnerInput)
        : ({
            nic: formData.nic as string,
            firstName: formData.firstName as string,
            lastName: formData.lastName as string,
            email: formData.email as string,
            phoneNumber: formData.phoneNumber as string,
            password: formData.password as string,
          } as CreateEvOwnerInput);

      if (isEditing) {
        await updateMutation.mutateAsync(
          cleanedData as UpdateEvOwnerInput & { nic: string }
        );
        toast({
          title: "Success",
          description: "EV Owner updated successfully",
          variant: "success",
        });
      } else {
        await createMutation.mutateAsync(cleanedData as CreateEvOwnerInput);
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
      if (error && typeof error === "object" && "message" in error) {
        const errorMessage = error.message as string;
        const errorStatus =
          "status" in error ? (error as { status?: number }).status : undefined;

        if (
          errorMessage.toLowerCase().includes("nic") &&
          (errorMessage.toLowerCase().includes("already") ||
            errorMessage.toLowerCase().includes("exists") ||
            errorMessage.toLowerCase().includes("duplicate") ||
            errorStatus === 409)
        ) {
          form.setError("nic", {
            type: "manual",
            message:
              "This NIC number is already registered. Please use a different NIC number.",
          });
          toast({
            title: "Duplicate NIC Number",
            description:
              "This NIC number is already registered in the system. Please use a different NIC number.",
            variant: "destructive",
          });
          return;
        }

        if (
          errorMessage.toLowerCase().includes("email") &&
          (errorMessage.toLowerCase().includes("already") ||
            errorMessage.toLowerCase().includes("exists") ||
            errorMessage.toLowerCase().includes("duplicate"))
        ) {
          form.setError("email", {
            type: "manual",
            message:
              "This email address is already registered. Please use a different email address.",
          });
          toast({
            title: "Duplicate Email Address",
            description:
              "This email address is already registered in the system. Please use a different email address.",
            variant: "destructive",
          });
          return;
        }

        toast({
          title: "Error",
          description: errorMessage || "Failed to save EV Owner",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description:
            "An unexpected error occurred while saving the EV Owner. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleCancel = () => {
    form.reset();
    setMode("view");
    onOpenChange(false);
  };

  const handleEdit = () => {
    setMode("edit");
  };

  const getViewModeFooter = () => (
    <DialogFooter className="mt-8 flex gap-3 border-t bg-gray-50/50 p-6 dark:bg-gray-800/20">
      <Button
        className="flex-1"
        size="lg"
        variant="outline"
        onClick={() => onOpenChange(false)}
      >
        Close
      </Button>
      <Button
        className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
        size="lg"
        onClick={handleEdit}
      >
        <Edit className="mr-2 h-4 w-4" />
        Edit Profile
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
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
              {isViewing ? (
                <Eye className="text-primary h-5 w-5" />
              ) : isEditing ? (
                <Edit className="text-primary h-5 w-5" />
              ) : (
                <UserPlus className="text-primary h-5 w-5" />
              )}
            </div>
            <div>
              <DialogTitle className="text-xl font-semibold">
                {isViewing
                  ? "EV Owner Details"
                  : isEditing
                    ? "Edit EV Owner"
                    : "Create New EV Owner"}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm">
                {isViewing
                  ? `View ${owner?.firstName} ${owner?.lastName}'s information`
                  : isEditing
                    ? "Update the EV owner's information. Note that NIC cannot be changed after creation."
                    : "Fill in the details below to create a new EV owner account. All fields are required."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isViewing ? (
          // View Mode - Modern card-based layout
          <div className="space-y-6 py-2">
            {/* Profile Header Card */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-6 dark:from-blue-950/20 dark:to-indigo-950/20">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                  <User className="h-8 w-8" />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {owner?.firstName} {owner?.lastName}
                  </h2>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    EV Owner
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <StatusBadge status={getCurrentStatus()} />
                    <span className="text-muted-foreground text-xs">
                      {getStatusDescription(getCurrentStatus())}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Information Sections - Beautiful gradient cards like header */}
            <div className="space-y-6">
              {/* Personal Information Card */}
              <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 p-6 dark:from-emerald-950/20 dark:to-green-950/20">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-md">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Personal Details
                  </h3>
                </div>
                <div className="space-y-6">
                  {/* NIC */}
                  <div>
                    <label className="text-muted-foreground mb-2 block text-sm font-medium tracking-wide uppercase">
                      National Identity Card
                    </label>
                    <p className="font-mono text-2xl font-bold text-gray-900 dark:text-white">
                      {owner?.nic}
                    </p>
                  </div>

                  {/* Name Information */}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="text-muted-foreground mb-2 block text-sm font-medium tracking-wide uppercase">
                        First Name
                      </label>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {owner?.firstName}
                      </p>
                    </div>
                    <div>
                      <label className="text-muted-foreground mb-2 block text-sm font-medium tracking-wide uppercase">
                        Last Name
                      </label>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {owner?.lastName}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information Card */}
              <div className="rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-6 dark:from-blue-950/20 dark:to-indigo-950/20">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-md">
                    <Mail className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Contact Information
                  </h3>
                </div>
                <div className="space-y-6">
                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <Mail className="mt-1 h-5 w-5 text-blue-500" />
                    <div className="min-w-0 flex-1">
                      <label className="text-muted-foreground mb-2 block text-sm font-medium tracking-wide uppercase">
                        Email Address
                      </label>
                      <p className="text-lg font-medium break-all text-blue-600 dark:text-blue-400">
                        {owner?.email}
                      </p>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-4">
                    <Phone className="mt-1 h-5 w-5 text-green-500" />
                    <div className="min-w-0 flex-1">
                      <label className="text-muted-foreground mb-2 block text-sm font-medium tracking-wide uppercase">
                        Phone Number
                      </label>
                      <p className="text-lg font-medium text-gray-900 dark:text-white">
                        {formatPhoneNumber(getPhoneNumber())}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Status & Activity Card */}
              <div className="rounded-xl bg-gradient-to-br from-purple-50 to-indigo-50 p-6 dark:from-purple-950/20 dark:to-indigo-950/20">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md">
                    <Shield className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Account Status & Activity
                  </h3>
                </div>
                <div className="space-y-6">
                  {/* Current Status */}
                  <div className="flex items-start gap-4">
                    <Shield className="mt-1 h-5 w-5 text-purple-500" />
                    <div className="flex-1">
                      <label className="text-muted-foreground mb-2 block text-sm font-medium tracking-wide uppercase">
                        Current Status
                      </label>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={getCurrentStatus()} />
                        <span className="text-muted-foreground text-sm">
                          {getStatusDescription(getCurrentStatus())}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Activity Dates */}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="flex items-start gap-4">
                      <Calendar className="mt-1 h-5 w-5 text-orange-500" />
                      <div className="min-w-0 flex-1">
                        <label className="text-muted-foreground mb-2 block text-sm font-medium tracking-wide uppercase">
                          Created Date
                        </label>
                        <p className="text-base font-medium text-gray-900 dark:text-white">
                          {owner?.createdAt
                            ? formatDate(owner.createdAt)
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                    {owner?.updatedAt && (
                      <div className="flex items-start gap-4">
                        <Calendar className="mt-1 h-5 w-5 text-indigo-500" />
                        <div className="min-w-0 flex-1">
                          <label className="text-muted-foreground mb-2 block text-sm font-medium tracking-wide uppercase">
                            Last Updated
                          </label>
                          <p className="text-base font-medium text-gray-900 dark:text-white">
                            {formatDate(owner.updatedAt)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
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
