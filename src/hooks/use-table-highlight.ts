import { useMemo } from "react";

import { HIGHLIGHT_TYPES } from "@/constants";
import {
  sanitizeSearchTerm,
  validateSearchTerm,
  type HighlightOptions,
} from "@/lib/utils/highlight";
import type { TableColumn } from "@/types/table";

export interface UseTableHighlightOptions {
  searchQuery: string;
  enableHighlighting?: boolean;
  defaultHighlightable?: boolean;
  globalHighlightOptions?: HighlightOptions;
}

export interface UseTableHighlightReturn {
  isHighlightingEnabled: boolean;
  sanitizedSearchTerm: string;
  shouldHighlightColumn: (column: TableColumn<unknown>) => boolean;
  getColumnHighlightOptions: (column: TableColumn<unknown>) => HighlightOptions;
  highlightStats: {
    totalColumns: number;
    highlightableColumns: number;
    hasValidSearchTerm: boolean;
  };
}

export function useTableHighlight({
  searchQuery,
  enableHighlighting = true,
  defaultHighlightable = true,
  globalHighlightOptions = {},
}: UseTableHighlightOptions): UseTableHighlightReturn {
  const sanitizedSearchTerm = useMemo(() => {
    return searchQuery ? sanitizeSearchTerm(searchQuery) : "";
  }, [searchQuery]);

  const hasValidSearchTerm = useMemo(() => {
    return validateSearchTerm(sanitizedSearchTerm);
  }, [sanitizedSearchTerm]);

  const isHighlightingEnabled = useMemo(() => {
    return enableHighlighting && hasValidSearchTerm;
  }, [enableHighlighting, hasValidSearchTerm]);

  const shouldHighlightColumn = useMemo(() => {
    return (column: TableColumn<unknown>) => {
      if (!isHighlightingEnabled) return false;
      if (column.render && column.highlightable === undefined) return false;
      return column.highlightable ?? defaultHighlightable;
    };
  }, [isHighlightingEnabled, defaultHighlightable]);

  const getColumnHighlightOptions = useMemo(() => {
    return (column: TableColumn<unknown>): HighlightOptions => {
      return {
        ...globalHighlightOptions,
        ...column.highlightOptions,
      };
    };
  }, [globalHighlightOptions]);

  const highlightStats = useMemo(() => {
    return {
      totalColumns: 0,
      highlightableColumns: 0,
      hasValidSearchTerm,
    };
  }, [hasValidSearchTerm]);

  return {
    isHighlightingEnabled,
    sanitizedSearchTerm,
    shouldHighlightColumn,
    getColumnHighlightOptions,
    highlightStats,
  };
}

export interface TableHighlightPreset {
  name: string;
  description: string;
  options: HighlightOptions;
}

export const TABLE_HIGHLIGHT_PRESETS: Record<string, TableHighlightPreset> = {
  default: {
    name: "Default",
    description: "Standard highlighting with primary colors",
    options: {
      type: HIGHLIGHT_TYPES.PRIMARY,
      caseSensitive: false,
      wholeWords: false,
    },
  },
  exact: {
    name: "Exact Match",
    description: "Case-sensitive, whole word matching",
    options: {
      type: HIGHLIGHT_TYPES.PRIMARY,
      caseSensitive: true,
      wholeWords: true,
    },
  },
  subtle: {
    name: "Subtle",
    description: "Light highlighting for secondary information",
    options: {
      type: HIGHLIGHT_TYPES.SECONDARY,
      caseSensitive: false,
      wholeWords: false,
    },
  },
  emphasis: {
    name: "Emphasis",
    description: "High-contrast highlighting for important matches",
    options: {
      type: HIGHLIGHT_TYPES.ACCENT,
      caseSensitive: false,
      wholeWords: false,
      className: "font-semibold shadow-sm",
    },
  },
} as const;

export function createHighlightableColumns<T>(
  baseColumns: Array<
    Omit<TableColumn<T>, "highlightable" | "highlightOptions">
  >,
  highlightConfig: {
    columns?: string[];
    preset?: keyof typeof TABLE_HIGHLIGHT_PRESETS;
    customOptions?: HighlightOptions;
  } = {}
): TableColumn<T>[] {
  const {
    columns: highlightColumns,
    preset = "default",
    customOptions,
  } = highlightConfig;
  const presetOptions =
    TABLE_HIGHLIGHT_PRESETS[preset]?.options ||
    TABLE_HIGHLIGHT_PRESETS.default.options;
  const options = { ...presetOptions, ...customOptions };

  return baseColumns.map(column => ({
    ...column,
    highlightable: highlightColumns
      ? highlightColumns.includes(String(column.key))
      : true,
    highlightOptions: options,
  }));
}

export function useSmartHighlighting<T>(
  columns: TableColumn<T>[],
  searchQuery: string,
  options: {
    autoDetectSearchableColumns?: boolean;
    textColumnsOnly?: boolean;
    excludeColumns?: string[];
  } = {}
) {
  const {
    autoDetectSearchableColumns = true,
    textColumnsOnly = true,
    excludeColumns = [],
  } = options;

  const enhancedColumns = useMemo(() => {
    if (!autoDetectSearchableColumns) return columns;

    return columns.map(column => {
      const columnKey = String(column.key);
      const isExcluded = excludeColumns.includes(columnKey);

      if (isExcluded || column.highlightable === false) {
        return { ...column, highlightable: false };
      }

      if (column.highlightable === true) {
        return column;
      }

      const isProbablyTextColumn = textColumnsOnly
        ? !columnKey.toLowerCase().includes("id") &&
          !columnKey.toLowerCase().includes("date") &&
          !columnKey.toLowerCase().includes("number") &&
          !columnKey.toLowerCase().includes("count")
        : true;

      return {
        ...column,
        highlightable: isProbablyTextColumn && !column.render,
      };
    });
  }, [columns, autoDetectSearchableColumns, textColumnsOnly, excludeColumns]);

  const highlightHook = useTableHighlight({
    searchQuery,
    enableHighlighting: true,
    defaultHighlightable: false,
  });

  return {
    ...highlightHook,
    enhancedColumns,
  };
}
