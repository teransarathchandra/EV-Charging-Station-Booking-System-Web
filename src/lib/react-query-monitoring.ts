import type { QueryFunctionContext } from "@tanstack/react-query";

import type {
  RequestMonitoringEntry,
  NetworkMonitorState,
} from "@/types/network-monitoring";

import { config } from "./config";
import { networkMonitor } from "./network-monitor";
import { createEnhancedRequestContext } from "./request-context-utils";

/**
 * React Query integration for network monitoring
 */

// Enhanced query function wrapper that adds monitoring
export const withQueryMonitoring = <T>(
  queryFn: (context: QueryFunctionContext) => Promise<T>,
  source: "frontend-api" | "backend-api" = "frontend-api"
) => {
  return async (context: QueryFunctionContext): Promise<T> => {
    const { queryKey } = context;
    const queryKeyString = JSON.stringify(queryKey);

    const { requestId } = createEnhancedRequestContext(
      source,
      `query:${queryKeyString}`,
      "GET",
      {
        "X-Query-Key": queryKeyString,
        "X-Query-Type": "react-query",
      }
    );

    try {
      const startTime = performance.now();
      const result = await queryFn(context);
      const endTime = performance.now();
      const duration = endTime - startTime;

      networkMonitor.logResponse(
        requestId,
        200,
        "OK",
        {
          "X-Query-Cache": "miss",
          "X-Response-Type": "query-success",
        },
        result
      );

      // Update duration
      const request = networkMonitor.getRequest(requestId);
      if (request) {
        request.duration = duration;
        request.endTime = endTime;
      }

      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Query failed";

      networkMonitor.logResponse(
        requestId,
        500,
        "Internal Server Error",
        {
          "X-Query-Cache": "miss",
          "X-Response-Type": "query-error",
        },
        undefined,
        errorMessage
      );

      throw error;
    }
  };
};

// Enhanced mutation function wrapper
export const withMutationMonitoring = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  source: "frontend-api" | "backend-api" = "frontend-api"
) => {
  return async (variables: TVariables): Promise<TData> => {
    const variablesString = JSON.stringify(variables);

    const { requestId } = createEnhancedRequestContext(
      source,
      `mutation:${mutationFn.name || "unknown"}`,
      "POST",
      {
        "X-Mutation-Variables": variablesString,
        "X-Query-Type": "react-query-mutation",
      },
      variables
    );

    try {
      const startTime = performance.now();
      const result = await mutationFn(variables);
      const endTime = performance.now();
      const duration = endTime - startTime;

      networkMonitor.logResponse(
        requestId,
        200,
        "OK",
        {
          "X-Response-Type": "mutation-success",
        },
        result
      );

      // Update duration
      const request = networkMonitor.getRequest(requestId);
      if (request) {
        request.duration = duration;
        request.endTime = endTime;
      }

      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Mutation failed";

      networkMonitor.logResponse(
        requestId,
        500,
        "Internal Server Error",
        {
          "X-Response-Type": "mutation-error",
        },
        undefined,
        errorMessage
      );

      throw error;
    }
  };
};

// DevTools integration for monitoring
export const enableQueryMonitoringDevTools = () => {
  if (config.isDevelopment && typeof window !== "undefined") {
    // Add global monitoring functions for debugging
    (
      window as typeof window & {
        __networkMonitor: {
          getRequests: () => RequestMonitoringEntry[];
          getState: () => NetworkMonitorState;
          clearRequests: () => void;
          exportRequests: () => string;
        };
      }
    ).__networkMonitor = {
      getRequests: () => networkMonitor.getRequests(),
      getState: () => networkMonitor.getState(),
      clearRequests: () => networkMonitor.clearRequests(),
      exportRequests: () => networkMonitor.exportRequests(),
    };

    console.log("🔧 Network monitoring dev tools enabled");
    console.log("Available commands:");
    console.log("  __networkMonitor.getRequests() - Get all requests");
    console.log("  __networkMonitor.getState() - Get monitor state");
    console.log("  __networkMonitor.clearRequests() - Clear all requests");
    console.log("  __networkMonitor.exportRequests() - Export as JSON");
  }
};
