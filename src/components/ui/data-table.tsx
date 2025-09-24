"use client";

import {
  ChevronDownIcon,
  ChevronUpIcon,
  ChevronsUpDownIcon,
  MoreHorizontalIcon,
  SearchIcon,
} from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import type { DataTableProps, SortConfig } from "@/types/table";

import { Button } from "./button";
import { DataTableFilters } from "./data-table-filters";
import { DataTablePagination } from "./data-table-pagination";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Input } from "./input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

export function DataTable<T>({
  data,
  columns,
  loading = false,
  error,

  // Pagination
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],

  // Search
  searchable = true,
  searchPlaceholder = "Search...",
  searchQuery = "",
  onSearchChange,

  // Filtering
  filters = [],
  filterValues = {},
  onFilterChange,

  // Sorting
  sortable = true,
  sorting = [],
  onSortChange,

  // Actions
  actions = [],

  // Selection
  selectable = false,
  selectedItems = [],
  onSelectionChange,
  getItemId = item => (item as { id: string }).id,

  // Styling
  className,
  emptyMessage = "No data available",
  showHeader = true,
}: DataTableProps<T>) {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);

  const handleSearchChange = (value: string) => {
    setLocalSearchQuery(value);
    onSearchChange?.(value);
  };

  const handleSortChange = (columnKey: string) => {
    if (!sortable || !onSortChange) return;

    const existingSortIndex = sorting.findIndex(sort => sort.key === columnKey);
    let newSorting: SortConfig[];

    if (existingSortIndex >= 0) {
      const existingSort = sorting[existingSortIndex];
      if (existingSort.direction === "asc") {
        // Change to desc
        newSorting = [
          ...sorting.slice(0, existingSortIndex),
          { key: columnKey, direction: "desc" },
          ...sorting.slice(existingSortIndex + 1),
        ];
      } else {
        // Remove sort
        newSorting = [
          ...sorting.slice(0, existingSortIndex),
          ...sorting.slice(existingSortIndex + 1),
        ];
      }
    } else {
      // Add new sort
      newSorting = [{ key: columnKey, direction: "asc" }, ...sorting];
    }

    onSortChange(newSorting);
  };

  const getSortIcon = (columnKey: string) => {
    const sortConfig = sorting.find(sort => sort.key === columnKey);
    if (!sortConfig) {
      return (
        <ChevronsUpDownIcon className="text-muted-foreground ml-2 h-4 w-4" />
      );
    }
    return sortConfig.direction === "asc" ? (
      <ChevronUpIcon className="ml-2 h-4 w-4" />
    ) : (
      <ChevronDownIcon className="ml-2 h-4 w-4" />
    );
  };

  const isSelected = (item: T) => {
    if (!selectable) return false;
    const itemId = getItemId(item);
    return selectedItems.some(selected => getItemId(selected) === itemId);
  };

  const toggleSelection = (item: T) => {
    if (!selectable || !onSelectionChange) return;

    const itemId = getItemId(item);
    const isCurrentlySelected = isSelected(item);

    if (isCurrentlySelected) {
      onSelectionChange(
        selectedItems.filter(selected => getItemId(selected) !== itemId)
      );
    } else {
      onSelectionChange([...selectedItems, item]);
    }
  };

  const toggleAllSelection = () => {
    if (!selectable || !onSelectionChange) return;

    if (selectedItems.length === data.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange([...data]);
    }
  };

  if (error) {
    return (
      <div className="border-destructive/50 rounded-md border p-8 text-center">
        <p className="text-destructive text-sm">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Search and Filters */}
      {(searchable || filters.length > 0) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {searchable && (
            <div className="relative max-w-sm flex-1">
              <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                className="pl-9"
                placeholder={searchPlaceholder}
                value={localSearchQuery}
                onChange={e => handleSearchChange(e.target.value)}
              />
            </div>
          )}

          {filters.length > 0 && (
            <DataTableFilters
              filterValues={filterValues}
              filters={filters}
              onFilterChange={onFilterChange}
            />
          )}
        </div>
      )}

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          {showHeader && (
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableHead className="w-12">
                    <input
                      className="rounded border-gray-300"
                      type="checkbox"
                      checked={
                        selectedItems.length === data.length && data.length > 0
                      }
                      onChange={toggleAllSelection}
                    />
                  </TableHead>
                )}
                {columns.map((column, index) => (
                  <TableHead
                    key={`${String(column.key)}-${index}`}
                    className={cn(
                      column.width && `w-${column.width}`,
                      column.align === "center" && "text-center",
                      column.align === "right" && "text-right"
                    )}
                  >
                    {sortable && column.sortable !== false ? (
                      <Button
                        className="data-[state=open]:bg-accent -ml-3 h-8"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSortChange(String(column.key))}
                      >
                        <span>{column.label}</span>
                        {getSortIcon(String(column.key))}
                      </Button>
                    ) : (
                      column.label
                    )}
                  </TableHead>
                ))}
                {actions.length > 0 && (
                  <TableHead className="text-right">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
          )}
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  className="h-24 text-center"
                  colSpan={
                    columns.length +
                    (selectable ? 1 : 0) +
                    (actions.length > 0 ? 1 : 0)
                  }
                >
                  Loading...
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  className="h-24 text-center"
                  colSpan={
                    columns.length +
                    (selectable ? 1 : 0) +
                    (actions.length > 0 ? 1 : 0)
                  }
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              data.map(item => (
                <TableRow
                  key={getItemId(item)}
                  className={cn(
                    selectable && isSelected(item) && "bg-muted/50"
                  )}
                >
                  {selectable && (
                    <TableCell>
                      <input
                        checked={isSelected(item)}
                        className="rounded border-gray-300"
                        type="checkbox"
                        onChange={() => toggleSelection(item)}
                      />
                    </TableCell>
                  )}
                  {columns.map((column, colIndex) => {
                    const value =
                      typeof column.key === "string"
                        ? (item as Record<string, unknown>)[column.key]
                        : (item as Record<keyof T, unknown>)[column.key];

                    return (
                      <TableCell
                        key={`${String(column.key)}-${colIndex}`}
                        className={cn(
                          column.align === "center" && "text-center",
                          column.align === "right" && "text-right"
                        )}
                      >
                        {column.render
                          ? column.render(value, item)
                          : String(value ?? "")}
                      </TableCell>
                    );
                  })}
                  {actions.length > 0 && (
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button className="h-8 w-8 p-0" variant="ghost">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontalIcon className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {actions.map((action, actionIndex) => (
                            <DropdownMenuItem
                              disabled={action.disabled?.(item) ?? false}
                              key={actionIndex}
                              onClick={() => action.onClick(item)}
                            >
                              {action.icon && (
                                <action.icon className="mr-2 h-4 w-4" />
                              )}
                              {action.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination && (
        <DataTablePagination
          pageSizeOptions={pageSizeOptions}
          pagination={pagination}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </div>
  );
}
