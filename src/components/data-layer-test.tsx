"use client";

import { useEvOwners } from "@/hooks/use-ev-owners";

export function DataLayerTest() {
  const { data, isLoading, error } = useEvOwners({ page: 1, limit: 5 });

  if (isLoading) return <div>Loading EV Owners...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="rounded-lg border p-4">
      <h3 className="mb-2 text-lg font-semibold">
        Data Layer Test - EV Owners
      </h3>
      <div className="text-muted-foreground text-sm">
        Found {data?.pagination?.total || 0} EV owners
      </div>
      <div className="mt-4 space-y-2">
        {data?.data?.map(owner => (
          <div className="flex items-center space-x-2" key={owner.id}>
            <div className="h-2 w-2 rounded-full bg-green-500" />
            <span>
              {owner.firstName} {owner.lastName}
            </span>
            <span className="text-muted-foreground text-xs">
              ({owner.email})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
