import { useState, useMemo, useCallback } from "react";
import type React from "react";

import type {
  PaginationInfo,
  SortConfig,
  TableState,
  TableColumn,
} from "@/types/table";

export interface UseDataTableOptions<T> {
  data: T[];
  initialPageSize?: number;
  initialSearchQuery?: string;
  initialFilters?: Record<string, string | number | boolean | undefined>;
  initialSorting?: SortConfig[];
  searchFields?: (keyof T)[];
  enableClientSideOperations?: boolean;
}

export interface UseDataTableReturn<T> {
  // State
  state: TableState<T>;

  // Data
  processedData: T[];
  pagination: PaginationInfo;

  // Actions
  setSearchQuery: (query: string) => void;
  setFilter: (
    key: string,
    value: string | number | boolean | undefined
  ) => void;
  clearFilters: () => void;
  setSorting: (sorting: SortConfig[]) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;

  // Utils
  getColumnValue: (item: T, columnKey: keyof T | string) => unknown;
  resetTable: () => void;
}

/**
 * Hook for managing data table state with client-side operations
 */
export function useDataTable<T>({
  data,
  initialPageSize = 10,
  initialSearchQuery = "",
  initialFilters = {},
  initialSorting = [],
  searchFields = [],
  enableClientSideOperations = true,
}: UseDataTableOptions<T>): UseDataTableReturn<T> {
  // State management
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const [searchQuery, setSearchQueryState] = useState(initialSearchQuery);
  const [filters, setFilters] = useState(initialFilters);
  const [sorting, setSortingState] = useState<SortConfig[]>(initialSorting);

  // Utility function to get column value
  const getColumnValue = useCallback(
    (item: T, columnKey: keyof T | string): unknown => {
      if (typeof columnKey === "string") {
        return (item as Record<string, unknown>)[columnKey];
      }
      return (item as Record<keyof T, unknown>)[columnKey];
    },
    []
  );

  // Process data with filtering, sorting, and pagination
  const processedData = useMemo(() => {
    if (!enableClientSideOperations) return data;

    let result = [...data];

    // Apply search filter
    if (searchQuery && searchFields.length > 0) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item =>
        searchFields.some(field => {
          const value = getColumnValue(item, field);
          return value && String(value).toLowerCase().includes(query);
        })
      );
    }

    // Apply column filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        result = result.filter(item => {
          const itemValue = getColumnValue(item, key);

          if (typeof value === "string") {
            return String(itemValue)
              .toLowerCase()
              .includes(value.toLowerCase());
          }

          return itemValue === value;
        });
      }
    });

    // Apply sorting
    if (sorting.length > 0) {
      result.sort((a, b) => {
        for (const sortConfig of sorting) {
          const aValue = getColumnValue(a, sortConfig.key);
          const bValue = getColumnValue(b, sortConfig.key);

          let comparison = 0;

          if (aValue === null || aValue === undefined) {
            comparison = bValue === null || bValue === undefined ? 0 : -1;
          } else if (bValue === null || bValue === undefined) {
            comparison = 1;
          } else if (typeof aValue === "string" && typeof bValue === "string") {
            comparison = aValue.localeCompare(bValue);
          } else if (typeof aValue === "number" && typeof bValue === "number") {
            comparison = aValue - bValue;
          } else if (aValue instanceof Date && bValue instanceof Date) {
            comparison = aValue.getTime() - bValue.getTime();
          } else {
            comparison = String(aValue).localeCompare(String(bValue));
          }

          if (comparison !== 0) {
            return sortConfig.direction === "desc" ? -comparison : comparison;
          }
        }
        return 0;
      });
    }

    return result;
  }, [
    data,
    searchQuery,
    filters,
    sorting,
    searchFields,
    enableClientSideOperations,
    getColumnValue,
  ]);

  // Paginated data
  const paginatedData = useMemo(() => {
    if (!enableClientSideOperations) return processedData;

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return processedData.slice(startIndex, endIndex);
  }, [processedData, currentPage, pageSize, enableClientSideOperations]);

  // Pagination info
  const pagination: PaginationInfo = useMemo(() => {
    const total = processedData.length;
    const totalPages = Math.ceil(total / pageSize);

    return {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages,
    };
  }, [processedData.length, currentPage, pageSize]);

  // Table state
  const state: TableState<T> = useMemo(
    () => ({
      data: paginatedData,
      pagination,
      loading: false,
      searchQuery,
      filters,
      sorting,
    }),
    [paginatedData, pagination, searchQuery, filters, sorting]
  );

  // Actions
  const setSearchQuery = useCallback((query: string) => {
    setSearchQueryState(query);
    setCurrentPage(1); // Reset to first page on search
  }, []);

  const setFilter = useCallback(
    (key: string, value: string | number | boolean | undefined) => {
      setFilters(prev => ({
        ...prev,
        [key]: value,
      }));
      setCurrentPage(1); // Reset to first page on filter
    },
    []
  );

  const clearFilters = useCallback(() => {
    setFilters({});
    setCurrentPage(1);
  }, []);

  const setSorting = useCallback((newSorting: SortConfig[]) => {
    setSortingState(newSorting);
    setCurrentPage(1); // Reset to first page on sort
  }, []);

  const setPage = useCallback(
    (page: number) => {
      setCurrentPage(Math.max(1, Math.min(page, pagination.totalPages)));
    },
    [pagination.totalPages]
  );

  const setPageSize = useCallback((newPageSize: number) => {
    setPageSizeState(newPageSize);
    setCurrentPage(1); // Reset to first page on page size change
  }, []);

  const resetTable = useCallback(() => {
    setCurrentPage(1);
    setPageSizeState(initialPageSize);
    setSearchQueryState(initialSearchQuery);
    setFilters(initialFilters);
    setSortingState(initialSorting);
  }, [initialPageSize, initialSearchQuery, initialFilters, initialSorting]);

  return {
    state,
    processedData: enableClientSideOperations ? paginatedData : processedData,
    pagination,
    setSearchQuery,
    setFilter,
    clearFilters,
    setSorting,
    setPage,
    setPageSize,
    getColumnValue,
    resetTable,
  };
}

/**
 * Hook for creating column definitions with common patterns
 */
export function useTableColumns<T>() {
  const createColumn = useCallback(
    (
      key: keyof T | string,
      label: string,
      options?: Partial<TableColumn<T>>
    ): TableColumn<T> => ({
      key,
      label,
      sortable: true,
      filterable: false,
      align: "left",
      ...options,
    }),
    []
  );

  const createActionColumn = useCallback(
    (
      actions: (value: unknown, item: T) => React.ReactNode
    ): TableColumn<T> => ({
      key: "actions",
      label: "Actions",
      sortable: false,
      filterable: false,
      align: "right",
      render: actions,
      width: "100px",
    }),
    []
  );

  const createStatusColumn = useCallback(
    (
      key: keyof T | string,
      label: string,
      statusRenderer: (value: unknown, item: T) => React.ReactNode
    ): TableColumn<T> => ({
      key,
      label,
      sortable: true,
      filterable: true,
      align: "center",
      render: statusRenderer,
      width: "120px",
    }),
    []
  );

  const createDateColumn = useCallback(
    (
      key: keyof T | string,
      label: string,
      formatter?: (date: Date) => string
    ): TableColumn<T> => ({
      key,
      label,
      sortable: true,
      filterable: false,
      align: "left",
      render: value => {
        if (!value) return "";
        const date = value instanceof Date ? value : new Date(value as string);
        return formatter ? formatter(date) : date.toLocaleDateString();
      },
      width: "120px",
    }),
    []
  );

  return {
    createColumn,
    createActionColumn,
    createStatusColumn,
    createDateColumn,
  };
}
