"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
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
          phone: owner.phone,
        }
      : {
          nic: "",
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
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
      // Handle specific validation errors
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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit EV Owner" : "Create New EV Owner"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the EV owner's information. NIC cannot be changed."
              : "Fill in the details to create a new EV owner account."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Doe" {...field} />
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
                <FormItem>
                  <FormLabel>National Identity Card (NIC)</FormLabel>
                  <FormControl>
                    <Input
                      disabled={isEditing} // NIC cannot be changed
                      placeholder="123456789V or 200012345678"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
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
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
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
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="+94771234567 or 0771234567"
                      type="tel"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Sri Lankan mobile number format
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button
                disabled={isPending}
                type="button"
                variant="outline"
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <Button disabled={isPending} type="submit">
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>{isEditing ? "Update Owner" : "Create Owner"}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
