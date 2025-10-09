"use client";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import type { PaginationInfo } from "@/types/table";
interface DataTablePaginationProps {
  pagination: PaginationInfo;
  onPageChange: ((page: number) => void) | undefined;
  onPageSizeChange: ((pageSize: number) => void) | undefined;
  pageSizeOptions?: number[];
}
export function DataTablePagination({
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
}: DataTablePaginationProps) {
  const { page, limit, total, totalPages } = pagination;
  const startIndex = (page - 1) * limit + 1;
  const endIndex = Math.min(page * limit, total);
  return (
    <div className="flex flex-col gap-4 border-t border-[color:var(--border-subtle)] px-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex-1 text-[color:var(--foreground-muted)]">
        {total > 0 ? (
          <>
            Showing {startIndex} to {endIndex} of {total} results
          </>
        ) : (
          "No results found"
        )}
      </div>
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-6 lg:gap-8">
        {}
        <div className="flex items-center gap-2 text-[color:var(--foreground-subtle)]">
          <p className="font-medium text-[color:var(--foreground)]">
            Rows per page
          </p>
          <Combobox
            className="h-8 w-[72px]"
            emptyMessage="No options found."
            placeholder={limit.toString()}
            searchPlaceholder="Search..."
            value={limit.toString()}
            options={pageSizeOptions.map(pageSize => ({
              value: pageSize.toString(),
              label: pageSize.toString(),
            }))}
            onValueChange={(value: string) => onPageSizeChange?.(Number(value))}
          />
        </div>
        {}
        <div className="flex w-[100px] items-center justify-center font-medium text-[color:var(--foreground)]">
          Page {page} of {totalPages}
        </div>
        {}
        <div className="flex items-center gap-2">
          <Button
            className="hidden h-8 w-8 p-0 lg:flex"
            disabled={page <= 1}
            variant="outline"
            onClick={() => onPageChange?.(1)}
          >
            <span className="sr-only">Go to first page</span>
            <ChevronsLeftIcon className="h-4 w-4" />
          </Button>
          <Button
            className="h-8 w-8 p-0"
            disabled={page <= 1}
            variant="outline"
            onClick={() => onPageChange?.(page - 1)}
          >
            <span className="sr-only">Go to previous page</span>
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>
          <Button
            className="h-8 w-8 p-0"
            disabled={page >= totalPages}
            variant="outline"
            onClick={() => onPageChange?.(page + 1)}
          >
            <span className="sr-only">Go to next page</span>
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
          <Button
            className="hidden h-8 w-8 p-0 lg:flex"
            disabled={page >= totalPages}
            variant="outline"
            onClick={() => onPageChange?.(totalPages)}
          >
            <span className="sr-only">Go to last page</span>
            <ChevronsRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
