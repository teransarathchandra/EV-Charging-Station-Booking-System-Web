"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
        {/* Page Size Selector */}
        <div className="flex items-center gap-2 text-[color:var(--foreground-subtle)]">
          <p className="font-medium text-[color:var(--foreground)]">
            Rows per page
          </p>
          <Select
            value={limit.toString()}
            onValueChange={value => onPageSizeChange?.(Number(value))}
          >
            <SelectTrigger className="h-8 w-[72px]">
              <SelectValue placeholder={limit.toString()} />
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizeOptions.map(pageSize => (
                <SelectItem key={pageSize} value={pageSize.toString()}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Page Info */}
        <div className="flex w-[100px] items-center justify-center font-medium text-[color:var(--foreground)]">
          Page {page} of {totalPages}
        </div>

        {/* Navigation Buttons */}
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
