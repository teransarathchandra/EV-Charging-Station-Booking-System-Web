import * as React from "react";

import { cn } from "@/lib/utils/index";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--background)] px-3.5 py-2 text-sm text-[color:var(--foreground)] shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:shadow-[0_1px_2px_rgba(15,23,42,0.32)]",
        "placeholder:text-[color:var(--foreground-subtle)]",
        "transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
        "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[color:var(--foreground)]",
        "hover:border-[color:var(--border-strong)] hover:shadow-[0_2px_6px_rgba(99,102,241,0.12)]",
        "focus-visible:ring-primary/60 focus-visible:shadow-[0_0_0_4px_rgba(99,102,241,0.18)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--background)] focus-visible:outline-none",
        "dark:focus-visible:shadow-[0_0_0_4px_rgba(129,140,248,0.28)]",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none",
        "motion-reduce:transition-none motion-reduce:hover:shadow-none motion-reduce:focus-visible:shadow-none",
        "aria-invalid:border-[color:var(--destructive)] aria-invalid:focus-visible:shadow-[0_0_0_3px_rgba(220,38,38,0.2)] aria-invalid:focus-visible:ring-[color:var(--destructive)]",
        className
      )}
      {...props}
    />
  );
}

export { Input };
