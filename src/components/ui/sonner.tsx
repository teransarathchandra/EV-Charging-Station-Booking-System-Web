"use client";

import { useTheme } from "next-themes";
import type { ToasterProps } from "sonner";
import { Toaster as Sonner } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      className="toaster group"
      theme={theme === "dark" ? "dark" : theme === "light" ? "light" : "system"}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--success-bg": "var(--success-subtle)",
          "--success-border": "var(--success)",
          "--success-text": "var(--success-foreground)",
          "--error-bg": "var(--destructive-subtle)",
          "--error-border": "var(--destructive)",
          "--error-text": "var(--destructive-foreground)",
          "--warning-bg": "var(--warning-subtle)",
          "--warning-border": "var(--warning)",
          "--warning-text": "var(--warning-foreground)",
        } as React.CSSProperties
      }
      toastOptions={{
        duration: 5000,
        className:
          "group rounded-xl bg-[color:var(--popover)] text-[color:var(--popover-foreground)] shadow-lg ring-1 ring-[color:var(--border-subtle)]",
        descriptionClassName: "text-sm text-[color:var(--foreground-muted)]",
        classNames: {
          actionButton:
            "mt-2 inline-flex items-center rounded-md bg-[color:var(--primary)] px-3 py-1.5 text-sm font-medium text-[color:var(--primary-foreground)] transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] hover:bg-[color:var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          cancelButton:
            "mt-2 inline-flex items-center rounded-md bg-transparent px-3 py-1.5 text-sm font-medium text-[color:var(--muted-foreground)] transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] hover:bg-[color:var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          success:
            "bg-[color:var(--success-subtle)] text-[color:var(--success-foreground)] ring-1 ring-[color:var(--success)]",
          error:
            "bg-[color:var(--destructive-subtle)] text-[color:var(--destructive-foreground)] ring-1 ring-[color:var(--destructive)]",
          warning:
            "bg-[color:var(--warning-subtle)] text-[color:var(--warning-foreground)] ring-1 ring-[color:var(--warning)]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
