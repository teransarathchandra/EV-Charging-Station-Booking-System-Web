"use client";

import { FilterIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TableFilter } from "@/types/table";

interface DataTableFiltersProps {
  filters: TableFilter[];
  filterValues: Record<string, string | number | boolean | undefined>;
  onFilterChange:
    | ((key: string, value: string | number | boolean | undefined) => void)
    | undefined;
}

export function DataTableFilters({
  filters,
  filterValues,
  onFilterChange,
}: DataTableFiltersProps) {
  const activeFiltersCount = Object.values(filterValues).filter(
    value => value !== undefined && value !== ""
  ).length;

  const clearAllFilters = () => {
    filters.forEach(filter => {
      onFilterChange?.(filter.key, undefined);
    });
  };

  if (filters.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button className="min-h-[44px] gap-2 px-4" size="sm" variant="outline">
        <FilterIcon className="h-4 w-4" />
        Filters
        {activeFiltersCount > 0 && (
          <span className="bg-primary text-primary-foreground ml-1 rounded-full px-1.5 py-0.5 text-xs">
            {activeFiltersCount}
          </span>
        )}
      </Button>

      <div className="flex flex-wrap items-center gap-2">
        {filters.map(filter => {
          const value = filterValues[filter.key];

          return (
            <div className="flex items-center gap-1" key={filter.key}>
              {filter.type === "select" && filter.options ? (
                <Select
                  value={(value as string) || "all"}
                  onValueChange={newValue =>
                    onFilterChange?.(
                      filter.key,
                      newValue === "all" ? undefined : newValue
                    )
                  }
                >
                  <SelectTrigger className="min-h-[44px] w-[170px]">
                    <SelectValue placeholder={filter.label} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All {filter.label}</SelectItem>
                    {filter.options.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : filter.type === "text" ? (
                <div className="relative">
                  <Input
                    className="min-h-[44px] w-[180px] pr-10"
                    placeholder={`Filter ${filter.label.toLowerCase()}...`}
                    value={(value as string) || ""}
                    onChange={event =>
                      onFilterChange?.(filter.key, event.target.value)
                    }
                  />
                  {value && (
                    <Button
                      aria-label={`Clear ${filter.label} filter`}
                      className="absolute top-1/2 right-2 h-8 w-8 -translate-y-1/2 p-0"
                      size="icon"
                      variant="ghost"
                      onClick={() => onFilterChange?.(filter.key, undefined)}
                    >
                      <XIcon className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ) : filter.type === "date" ? (
                <Input
                  className="min-h-[44px] w-[180px]"
                  type="date"
                  value={(value as string) || ""}
                  onChange={event =>
                    onFilterChange?.(filter.key, event.target.value)
                  }
                />
              ) : null}
            </div>
          );
        })}

        {activeFiltersCount > 0 && (
          <Button
            className="min-h-[44px] px-3"
            size="sm"
            variant="ghost"
            onClick={clearAllFilters}
          >
            Clear all
          </Button>
        )}
      </div>
    </div>
  );
}
