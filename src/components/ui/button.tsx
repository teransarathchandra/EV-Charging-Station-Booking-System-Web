import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils/index";

const buttonVariants = cva(
  [
    "group inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "cursor-pointer rounded-md text-sm font-medium",
    "transition-[background-color,color,border-color,box-shadow,transform]",
    "duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
    "motion-reduce:transform-none motion-reduce:shadow-none motion-reduce:transition-none",
    "disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed",
    "shrink-0 select-none",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "aria-invalid:border-destructive aria-invalid:ring-destructive/40",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "data-[state=open]:translate-y-[1px] active:translate-y-[1px]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-[color:var(--primary)] text-[color:var(--primary-foreground)] shadow-sm",
          "hover:bg-[color:var(--primary-hover)]",
          "active:bg-[color:var(--primary-hover)]",
        ].join(" "),
        destructive: [
          "bg-[color:var(--destructive)] text-[color:var(--destructive-foreground)] shadow-sm",
          "hover:bg-[color:var(--destructive-hover)]",
          "active:bg-[color:var(--destructive-hover)]",
        ].join(" "),
        outline: [
          "border border-[color:var(--border)] bg-[color:var(--background)] text-[color:var(--foreground)] shadow-xs",
          "hover:bg-[color:var(--background-muted)]",
          "active:bg-[color:var(--background-muted)]",
        ].join(" "),
        secondary: [
          "bg-[color:var(--secondary)] text-[color:var(--secondary-foreground)] shadow-xs",
          "hover:bg-[color:var(--secondary-hover)]",
          "active:bg-[color:var(--secondary-hover)]",
        ].join(" "),
        ghost: [
          "bg-transparent text-[color:var(--foreground)]",
          "hover:bg-[color:var(--accent)] hover:text-[color:var(--accent-foreground)]",
          "active:bg-[color:var(--accent)]",
        ].join(" "),
        link: [
          "bg-transparent text-[color:var(--primary)] underline-offset-4",
          "hover:underline",
          "focus-visible:ring-offset-0",
        ].join(" "),
        success: [
          "bg-[color:var(--success)] text-[color:var(--success-foreground)] shadow-sm",
          "hover:bg-[color:var(--success-hover)]",
          "active:bg-[color:var(--success-hover)]",
        ].join(" "),
        warning: [
          "bg-[color:var(--warning)] text-[color:var(--warning-foreground)] shadow-sm",
          "hover:bg-[color:var(--warning-hover)]",
          "active:bg-[color:var(--warning-hover)]",
        ].join(" "),
      },
      size: {
        default: "h-10 px-4 py-2 min-w-20",
        sm: "h-8 rounded-md px-3 text-xs min-w-16",
        lg: "h-11 rounded-md px-6 text-base min-w-24",
        icon: "h-10 w-10 rounded-md",
        "icon-sm": "h-8 w-8 rounded-md",
        "icon-lg": "h-11 w-11 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      data-slot="button"
      {...props}
    />
  );
}

export { Button, buttonVariants };
