"use client";

import * as React from "react";

import { cn } from "@/lib/utils/index";

export type TableDensity = "comfortable" | "compact";

interface TableContextValue {
  density: TableDensity;
  stickyHeader: boolean;
}

const TableContext = React.createContext<TableContextValue>({
  density: "comfortable",
  stickyHeader: false,
});

function useTableContext() {
  return React.useContext(TableContext);
}

interface TableProps extends React.ComponentProps<"table"> {
  density?: TableDensity;
  stickyHeader?: boolean;
  containerClassName?: string;
}

function Table({
  className,
  density = "comfortable",
  stickyHeader = false,
  containerClassName,
  ...props
}: TableProps) {
  return (
    <TableContext.Provider value={{ density, stickyHeader }}>
      <div
        data-density={density}
        data-slot="table-container"
        data-sticky={stickyHeader ? "true" : undefined}
        className={cn(
          "relative w-full overflow-x-auto rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--card)] shadow-sm",
          "transition-[border-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-standard)]",
          "focus-within:ring-ring focus-within:ring-offset-background focus-within:ring-2 focus-within:ring-offset-2",
          stickyHeader && "overflow-y-auto",
          containerClassName
        )}
      >
        <table
          data-slot="table"
          {...props}
          className={cn("w-full caption-bottom text-sm", className)}
        />
      </div>
    </TableContext.Provider>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  const { stickyHeader } = useTableContext();

  return (
    <thead
      data-slot="table-header"
      {...props}
      className={cn(
        "bg-muted/60 text-[color:var(--foreground-muted)] [&_tr]:border-b [&_tr]:border-[color:var(--border-subtle)]",
        stickyHeader &&
          "supports-[backdrop-filter]:bg-muted/70 sticky top-0 z-10 shadow-sm backdrop-blur",
        className
      )}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      {...props}
      className={cn("[&_tr:last-child]:border-0", className)}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      {...props}
      className={cn(
        "bg-muted/50 border-t border-[color:var(--border-subtle)] font-medium [&>tr]:last:border-b-0",
        className
      )}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      {...props}
      className={cn(
        "border-b border-[color:var(--border-subtle)] transition-[background-color,color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
        "hover:bg-muted/60 data-[state=selected]:bg-[color:var(--accent)] data-[state=selected]:text-[color:var(--accent-foreground)]",
        "focus-within:ring-ring focus-within:ring-offset-background focus-within:ring-2 focus-within:ring-offset-2 focus-within:outline-none",
        "last:border-0",
        className
      )}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  const { density } = useTableContext();
  const sizeClasses =
    density === "compact" ? "h-10 px-3 text-sm" : "h-12 px-4 text-sm";

  return (
    <th
      data-slot="table-head"
      {...props}
      className={cn(
        "text-foreground align-middle font-semibold whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        sizeClasses,
        className
      )}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  const { density } = useTableContext();
  const paddingClasses = density === "compact" ? "px-3 py-2.5" : "px-4 py-3";

  return (
    <td
      data-slot="table-cell"
      {...props}
      className={cn(
        "align-middle text-sm [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        paddingClasses,
        className
      )}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      {...props}
      className={cn("text-muted-foreground mt-4 text-sm", className)}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
