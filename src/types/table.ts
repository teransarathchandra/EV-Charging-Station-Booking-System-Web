import type React from "react";

import type { HighlightOptions } from "@/lib/utils/highlight";

export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: unknown, item: T) => React.ReactNode;
  width?: string;
  align?: "left" | "center" | "right";
  highlightable?: boolean;
  highlightOptions?: HighlightOptions;
}
export interface TableFilter {
  key: string;
  label: string;
  type: "text" | "select" | "date";
  options?: { label: string; value: string }[];
  placeholder?: string;
}
export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface SortConfig {
  key: string;
  direction: "asc" | "desc";
}
export type TableDensity = "comfortable" | "compact";
export interface TableState<T> {
  data: T[];
  pagination: PaginationInfo;
  loading: boolean;
  error?: string;
  searchQuery: string;
  filters: Record<string, string | number | boolean | undefined>;
  sorting: SortConfig[];
}
export interface DataTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  error: string | undefined;
  pagination?: PaginationInfo;
  onPageChange: ((page: number) => void) | undefined;
  onPageSizeChange: ((pageSize: number) => void) | undefined;
  pageSizeOptions?: number[];
  searchable?: boolean;
  searchPlaceholder?: string;
  searchQuery: string;
  onSearchChange: ((query: string) => void) | undefined;
  filters?: TableFilter[];
  filterValues?: Record<string, string | number | boolean | undefined>;
  onFilterChange:
    | ((key: string, value: string | number | boolean | undefined) => void)
    | undefined;
  sortable?: boolean;
  sorting?: SortConfig[];
  onSortChange: ((sorting: SortConfig[]) => void) | undefined;
  actions?: {
    label: string;
    icon?: React.ComponentType<{ className?: string }>;
    onClick: (item: T) => void;
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost";
    disabled?: (item: T) => boolean;
  }[];
  selectable?: boolean;
  selectedItems?: T[];
  onSelectionChange: ((items: T[]) => void) | undefined;
  getItemId?: (item: T) => string;
  density?: TableDensity;
  stickyHeader?: boolean;
  tableContainerClassName?: string;
  className?: string;
  emptyMessage?: string;
  showHeader?: boolean;
  enableHighlighting?: boolean;
  highlightOptions?: HighlightOptions;
}
export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100] as const;
export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number];
