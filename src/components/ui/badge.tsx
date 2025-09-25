import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils/index";

const badgeVariants = cva(
  [
    "inline-flex items-center justify-center whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium",
    "transition-[background-color,color,border-color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "border-transparent bg-[color:var(--primary)] text-[color:var(--primary-foreground)] shadow-sm",
          "hover:bg-[color:var(--primary-hover)]",
        ].join(" "),
        secondary: [
          "border-transparent bg-[color:var(--secondary)] text-[color:var(--secondary-foreground)] shadow-xs",
          "hover:bg-[color:var(--secondary-hover)]",
        ].join(" "),
        destructive: [
          "border-transparent bg-[color:var(--destructive)] text-[color:var(--destructive-foreground)] shadow-sm",
          "hover:bg-[color:var(--destructive-hover)]",
        ].join(" "),
        outline: [
          "border border-[color:var(--border)] bg-transparent text-[color:var(--foreground)]",
          "hover:bg-[color:var(--background-muted)]",
        ].join(" "),
        success: [
          "border-transparent bg-[color:var(--success)] text-[color:var(--success-foreground)] shadow-sm",
          "hover:bg-[color:var(--success-hover)]",
        ].join(" "),
        warning: [
          "border-transparent bg-[color:var(--warning)] text-[color:var(--warning-foreground)] shadow-sm",
          "hover:bg-[color:var(--warning-hover)]",
        ].join(" "),
        info: [
          "border-transparent bg-[color:var(--accent)] text-[color:var(--accent-foreground)] shadow-sm",
          "hover:bg-[color:var(--accent-hover)]",
        ].join(" "),
      },
      size: {
        default: "px-2.5 py-1 text-xs",
        sm: "px-2 py-0.5 text-xs",
        lg: "px-3 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Badge({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      className={cn(badgeVariants({ variant, size }), className)}
      data-slot="badge"
      {...props}
    />
  );
}

export { Badge, badgeVariants };
