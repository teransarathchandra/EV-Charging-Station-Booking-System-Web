"use client";

import { useTheme } from "next-themes";
import type { ToasterProps } from "sonner";
import { Toaster as Sonner } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      richColors
      className="toaster group"
      theme={theme === "dark" ? "dark" : theme === "light" ? "light" : "system"}
      toastOptions={{
        duration: 5000,
        className:
          "group rounded-xl shadow-lg ring-1 ring-[color:var(--border-subtle)] backdrop-blur",
        descriptionClassName: "text-sm text-[color:var(--foreground-muted)]",
        classNames: {
          actionButton:
            "mt-2 inline-flex items-center rounded-md bg-[color:var(--primary)] px-3 py-1.5 text-sm font-medium text-[color:var(--primary-foreground)] transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] hover:bg-[color:var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          cancelButton:
            "mt-2 inline-flex items-center rounded-md bg-transparent px-3 py-1.5 text-sm font-medium text-[color:var(--muted-foreground)] transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] hover:bg-[color:var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          default:
            "bg-[color:var(--popover)] text-[color:var(--popover-foreground)]",
          success: "bg-[color:var(--success)] text-white",
          error: "bg-[color:var(--destructive)] text-white",
          warning:
            "bg-[color:var(--warning)] text-[color:var(--warning-foreground)]",
          info: "bg-[color:var(--primary)] text-[color:var(--primary-foreground)]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
