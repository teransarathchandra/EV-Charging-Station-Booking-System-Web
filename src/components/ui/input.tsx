import * as React from "react";

import { cn } from "@/lib/utils/index";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      type={type}
      className={cn(
        "flex h-10 w-full rounded-lg border border-[color:var(--border)] bg-[color:var(--background)] px-3 py-2 text-sm text-[color:var(--foreground)] shadow-xs",
        "placeholder:text-[color:var(--foreground-subtle)]",
        "transition-[background-color,border-color,color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
        "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[color:var(--foreground)]",
        "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        "hover:border-[color:var(--border-strong)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-[color:var(--destructive)] aria-invalid:ring-[color:var(--destructive)]",
        className
      )}
      {...props}
    />
  );
}

export { Input };
