"use client";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  ChevronsUpDownIcon,
  MoreHorizontalIcon,
  SearchIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { sanitizeSearchTerm, validateSearchTerm } from "@/lib/utils/highlight";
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
import { TableCellHighlight } from "./highlight";
import { Input } from "./input";
import { Skeleton } from "./skeleton";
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
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
  searchable = true,
  searchPlaceholder = "Search...",
  searchQuery = "",
  onSearchChange,
  filters = [],
  filterValues = {},
  onFilterChange,
  sortable = true,
  sorting = [],
  onSortChange,
  actions = [],
  selectable = false,
  selectedItems = [],
  onSelectionChange,
  getItemId = item => {
    if (item && typeof item === "object") {
      if ("id" in item && typeof item.id === "string" && item.id) {
        return item.id;
      }
      if ("id" in item && item.id != null) {
        return String(item.id);
      }
    }
    return `item-${Math.random().toString(36).substr(2, 9)}`;
  },
  className,
  emptyMessage = "No data available",
  showHeader = true,
  density,
  stickyHeader = true,
  tableContainerClassName,
  enableHighlighting = true,
  highlightOptions = {},
}: DataTableProps<T>) {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);
  const resolvedDensity = density ?? "comfortable";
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
        newSorting = [
          ...sorting.slice(0, existingSortIndex),
          { key: columnKey, direction: "desc" },
          ...sorting.slice(existingSortIndex + 1),
        ];
      } else {
        newSorting = [
          ...sorting.slice(0, existingSortIndex),
          ...sorting.slice(existingSortIndex + 1),
        ];
      }
    } else {
      newSorting = [{ key: columnKey, direction: "asc" }, ...sorting];
    }
    onSortChange(newSorting);
  };
  const getSortIcon = (columnKey: string) => {
    const sortConfig = sorting.find(sort => sort.key === columnKey);
    if (!sortConfig) {
      return (
        <ChevronsUpDownIcon
          aria-hidden="true"
          className="text-muted-foreground h-4 w-4"
        />
      );
    }
    return sortConfig.direction === "asc" ? (
      <ChevronUpIcon aria-hidden="true" className="h-4 w-4" />
    ) : (
      <ChevronDownIcon aria-hidden="true" className="h-4 w-4" />
    );
  };
  const isSelected = (item: T) => {
    if (!selectable) return false;
    const id = getItemId(item);
    return selectedItems.some(selected => getItemId(selected) === id);
  };
  const toggleSelection = (item: T) => {
    if (!selectable || !onSelectionChange) return;
    const id = getItemId(item);
    if (isSelected(item)) {
      onSelectionChange(
        selectedItems.filter(selected => getItemId(selected) !== id)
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
  const totalColumns =
    columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0);
  const showToolbar = searchable || filters.length > 0;
  const resolvedTableContainerClassName = cn(
    stickyHeader && "max-h-[60vh]",
    tableContainerClassName
  );
  const toolbarAlignmentClass = cn(
    "flex flex-col gap-3 sm:flex-row sm:items-center",
    searchable && filters.length > 0
      ? "sm:justify-between"
      : filters.length > 0
        ? "sm:justify-end"
        : undefined
  );
  if (error) {
    return (
      <div
        className="border-destructive/60 text-destructive flex flex-col items-center gap-2 rounded-lg border p-8 text-sm"
        role="alert"
      >
        <p>Error: {error}</p>
      </div>
    );
  }
  return (
    <div className={cn("space-y-4", className)}>
      {showToolbar && (
        <div
          aria-label="Table controls"
          className={toolbarAlignmentClass}
          role="toolbar"
        >
          {searchable && (
            <div className="relative w-full sm:max-w-sm">
              <SearchIcon
                aria-hidden="true"
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              />
              <Input
                aria-label="Search table"
                className="min-h-[44px] pl-10"
                placeholder={searchPlaceholder}
                type="search"
                value={localSearchQuery}
                onChange={event => handleSearchChange(event.target.value)}
              />
            </div>
          )}
          {filters.length > 0 && (
            <div className="flex justify-end">
              <DataTableFilters
                filterValues={filterValues}
                filters={filters}
                onFilterChange={onFilterChange}
              />
            </div>
          )}
        </div>
      )}
      <Table
        containerClassName={resolvedTableContainerClassName}
        density={resolvedDensity}
        stickyHeader={stickyHeader}
      >
        {showHeader && (
          <TableHeader>
            <TableRow>
              {selectable && (
                <TableHead className="w-12">
                  <input
                    aria-label="Select all rows"
                    className="border-border focus-visible:ring-ring focus-visible:ring-offset-background h-4 w-4 rounded focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                    type="checkbox"
                    checked={
                      selectedItems.length === data.length && data.length > 0
                    }
                    onChange={toggleAllSelection}
                  />
                </TableHead>
              )}
              {columns.map((column, index) => {
                const columnKey = String(column.key);
                const columnSort = sorting.find(sort => sort.key === columnKey);
                const ariaSort =
                  sortable && column.sortable !== false
                    ? columnSort
                      ? columnSort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                    : undefined;
                const headAlignment =
                  column.align === "center"
                    ? "text-center"
                    : column.align === "right"
                      ? "text-right"
                      : undefined;
                return (
                  <TableHead
                    aria-sort={ariaSort}
                    className={headAlignment}
                    key={`${columnKey}-${index}`}
                    style={column.width ? { width: column.width } : undefined}
                  >
                    {sortable && column.sortable !== false ? (
                      <Button
                        aria-label={`Sort by ${column.label}`}
                        className="data-[state=open]:bg-accent -ml-2 flex min-h-[36px] w-full items-center justify-between gap-2 px-2"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSortChange(columnKey)}
                      >
                        <span className="truncate text-left font-semibold">
                          {column.label}
                        </span>
                        {getSortIcon(columnKey)}
                      </Button>
                    ) : (
                      column.label
                    )}
                  </TableHead>
                );
              })}
              {actions.length > 0 && (
                <TableHead className="w-[80px]">Actions</TableHead>
              )}
            </TableRow>
          </TableHeader>
        )}
        <TableBody>
          {loading ? (
            Array.from({
              length: Math.min(6, Math.max(3, pageSizeOptions?.[0] ?? 5)),
            }).map((_, index) => (
              <TableRow aria-hidden key={`skeleton-${index}`}>
                {Array.from({ length: totalColumns }).map((__, cellIndex) => (
                  <TableCell key={cellIndex}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : data.length === 0 ? (
            <TableRow>
              <TableCell className="h-28 text-center" colSpan={totalColumns}>
                <span className="text-muted-foreground">{emptyMessage}</span>
              </TableCell>
            </TableRow>
          ) : (
            data.map((item, index) => {
              const rowIsSelected = selectable && isSelected(item);
              let itemKey: string;
              try {
                itemKey = getItemId(item);
                if (
                  typeof itemKey !== "string" ||
                  itemKey === "[object Object]"
                ) {
                  itemKey = `row-${index}`;
                }
              } catch {
                itemKey = `row-${index}`;
              }

              return (
                <TableRow
                  className={rowIsSelected ? "bg-muted/40" : undefined}
                  key={itemKey}
                >
                  {selectable && (
                    <TableCell>
                      <input
                        aria-label="Select row"
                        checked={isSelected(item)}
                        className="border-border focus-visible:ring-ring focus-visible:ring-offset-background h-4 w-4 rounded focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                        type="checkbox"
                        onChange={() => toggleSelection(item)}
                      />
                    </TableCell>
                  )}
                  {columns.map((column, colIndex) => {
                    const columnKey = column.key;
                    const value =
                      typeof columnKey === "string"
                        ? (item as Record<string, unknown>)[columnKey]
                        : (item as Record<keyof T, unknown>)[columnKey];
                    const cellAlignment =
                      column.align === "center"
                        ? "text-center"
                        : column.align === "right"
                          ? "text-right"
                          : undefined;

                    const shouldHighlight =
                      enableHighlighting &&
                      column.highlightable !== false &&
                      searchQuery &&
                      validateSearchTerm(searchQuery);

                    return (
                      <TableCell
                        className={cellAlignment}
                        key={`${String(columnKey)}-${colIndex}`}
                      >
                        {column.render ? (
                          column.render(value, item)
                        ) : shouldHighlight ? (
                          <TableCellHighlight
                            searchTerm={sanitizeSearchTerm(searchQuery)}
                            value={value}
                            options={{
                              ...highlightOptions,
                              ...column.highlightOptions,
                            }}
                          />
                        ) : (
                          String(value ?? "")
                        )}
                      </TableCell>
                    );
                  })}
                  {actions.length > 0 && (
                    <TableCell className="w-[80px]">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button className="h-8 w-8 p-0" variant="ghost">
                            <span className="sr-only">Open row actions</span>
                            <MoreHorizontalIcon
                              aria-hidden="true"
                              className="h-4 w-4"
                            />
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
                                <action.icon
                                  aria-hidden="true"
                                  className="mr-2 h-4 w-4"
                                />
                              )}
                              {action.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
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
