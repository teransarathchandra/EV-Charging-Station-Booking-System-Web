"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";

import { handleApiError } from "@/lib/api/frontend";
interface QueryProviderProps {
  children: React.ReactNode;
}
export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            retry: (failureCount, error) => {
              const apiError = handleApiError(error);

              console.group("🔍 Query Error Details");
              console.error("Original error:", error);
              console.error("Processed error:", apiError);
              console.error("Failure count:", failureCount);
              console.groupEnd();

              if (apiError.status >= 400 && apiError.status < 500) {
                return false;
              }
              return failureCount < 3;
            },
            refetchOnWindowFocus: false,
            refetchOnMount: true,
          },
          mutations: {
            retry: false,
            onError: error => {
              const apiError = handleApiError(error);

              console.group("🔴 Mutation Error Details");
              console.error("Original error:", error);
              console.error("Processed error:", apiError);
              console.error("Error type:", typeof error);
              console.error("Error constructor:", error?.constructor?.name);
              console.error(
                "Is empty object:",
                error &&
                  typeof error === "object" &&
                  Object.keys(error).length === 0
              );
              console.error(
                "Error keys:",
                error && typeof error === "object" ? Object.keys(error) : "N/A"
              );
              console.error("Error string:", String(error));
              console.groupEnd();
            },
          },
        },
      })
  );
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
