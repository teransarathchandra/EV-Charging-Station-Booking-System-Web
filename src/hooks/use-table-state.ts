import { useState, useMemo, useCallback } from "react";

export interface TableSearchParams {
  page: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | boolean | undefined;
}

export interface UseTableStateReturn<T extends TableSearchParams> {
  searchParams: T;
  memoizedSearchParams: T;
  handleSearch: (value: string) => void;
  handleFilterChange: (
    key: string,
    value: string | number | boolean | undefined
  ) => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  handleSortChange: (sortBy: string, sortOrder: "asc" | "desc") => void;
  resetFilters: () => void;
}

export function useTableState<T extends TableSearchParams>(
  initialParams: T
): UseTableStateReturn<T> {
  const [searchParams, setSearchParams] = useState<T>(initialParams);

  // Memoize the search parameters to ensure React Query detects changes
  const memoizedSearchParams = useMemo(() => searchParams, [searchParams]);

  const handleSearch = useCallback((value: string) => {
    setSearchParams(prev => {
      const newParams = { ...prev, page: 1 } as T;
      if (value.trim()) {
        newParams.search = value.trim();
      } else {
        delete newParams.search;
      }
      return newParams;
    });
  }, []);

  const handleFilterChange = useCallback(
    (key: string, value: string | number | boolean | undefined) => {
      setSearchParams(prev => {
        const newParams = { ...prev, page: 1 } as T;
        if (value !== undefined && value !== "" && value !== null) {
          (newParams as Record<string, unknown>)[key] = value;
        } else {
          delete (newParams as Record<string, unknown>)[key];
        }
        return newParams;
      });
    },
    []
  );

  const handlePageChange = useCallback((page: number) => {
    setSearchParams(prev => ({ ...prev, page }) as T);
  }, []);

  const handlePageSizeChange = useCallback((pageSize: number) => {
    setSearchParams(prev => ({ ...prev, pageSize: pageSize, page: 1 }) as T);
  }, []);

  const handleSortChange = useCallback(
    (sortBy: string, sortOrder: "asc" | "desc") => {
      setSearchParams(prev => ({ ...prev, sortBy, sortOrder, page: 1 }) as T);
    },
    []
  );

  const resetFilters = useCallback(() => {
    setSearchParams(initialParams);
  }, [initialParams]);

  return {
    searchParams,
    memoizedSearchParams,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handlePageSizeChange,
    handleSortChange,
    resetFilters,
  };
}
