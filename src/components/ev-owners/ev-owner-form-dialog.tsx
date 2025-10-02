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
} from "lucide-react";
import { useForm } from "react-hook-form";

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
import {
  createEvOwnerSchema,
  updateEvOwnerSchema,
  type CreateEvOwnerInput,
  type UpdateEvOwnerInput,
  type EvOwner,
} from "@/types";

interface EvOwnerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  owner?: EvOwner | undefined;
  onSuccess?: () => void;
}

export function EvOwnerFormDialog({
  open,
  onOpenChange,
  owner,
  onSuccess,
}: EvOwnerFormDialogProps) {
  const isEditing = !!owner;
  const createMutation = useCreateEvOwner();
  const updateMutation = useUpdateEvOwner();

  const form = useForm<CreateEvOwnerInput | UpdateEvOwnerInput>({
    resolver: zodResolver(
      isEditing ? updateEvOwnerSchema : createEvOwnerSchema
    ),
    defaultValues: isEditing
      ? {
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
        }
      : {
          nic: "",
          firstName: "",
          lastName: "",
          email: "",
          phoneNumber: "",
          password: "",
        },
  });

  const onSubmit = async (data: CreateEvOwnerInput | UpdateEvOwnerInput) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync(data as UpdateEvOwnerInput);
      } else {
        await createMutation.mutateAsync(data as CreateEvOwnerInput);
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
      }
    }
  };

  const handleCancel = () => {
    form.reset();
    onOpenChange(false);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader className="space-y-3 border-b pb-4">
          <DialogTitle className="flex items-center gap-3 text-lg">
            <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-full">
              <UserPlus className="text-primary h-4 w-4" />
            </div>
            {isEditing ? "Edit EV Owner" : "Create New EV Owner"}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {isEditing
              ? "Update the EV owner's information. Note that NIC cannot be changed after creation."
              : "Fill in the details below to create a new EV owner account. All fields are required."}
          </DialogDescription>
        </DialogHeader>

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
      </DialogContent>
    </Dialog>
  );
}
