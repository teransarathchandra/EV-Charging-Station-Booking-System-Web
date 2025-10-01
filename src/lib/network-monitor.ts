import { nanoid } from "nanoid";

import type {
  RequestMonitoringContext,
  RequestMonitoringResponse,
  RequestMonitoringEntry,
  NetworkMonitorState,
  NetworkMonitorConfig,
  RequestInterceptor,
  ResponseInterceptor,
} from "@/types/network-monitoring";

import { config } from "./config";

class NetworkMonitor {
  private static instance: NetworkMonitor | null = null;
  private state: NetworkMonitorState;
  private config: NetworkMonitorConfig;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];

  private constructor(monitorConfig: Partial<NetworkMonitorConfig> = {}) {
    this.config = {
      enabled: true, // Always enable for production console logging
      maxRequests: config.isDevelopment ? 100 : 50, // Fewer requests stored in production
      persistLogs: false,
      showInConsole: true,
      ...monitorConfig,
    };

    this.state = {
      requests: new Map(),
      filters: {},
      isEnabled: this.config.enabled,
    };
  }

  static getInstance(config?: Partial<NetworkMonitorConfig>): NetworkMonitor {
    if (!NetworkMonitor.instance) {
      NetworkMonitor.instance = new NetworkMonitor(config);
    }
    return NetworkMonitor.instance;
  }

  // Detect if we're running on server or client
  private getEnvironment(): "server" | "client" {
    return typeof window === "undefined" ? "server" : "client";
  }

  // Generate unique request ID with environment prefix
  generateRequestId(): string {
    const env = this.getEnvironment();
    const id = nanoid(8);
    return `${env}-${id}`;
  }

  // Add request interceptor
  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  // Add response interceptor
  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor);
  }

  // Log request start
  logRequest(
    requestId: string,
    source: "frontend-api" | "backend-api",
    url: string,
    method: string,
    headers?: Record<string, string>,
    body?: unknown
  ): void {
    if (!this.state.isEnabled) return;

    const context: RequestMonitoringContext = {
      requestId,
      source,
      environment: this.getEnvironment(),
      timestamp: Date.now(),
      url,
      method: method.toUpperCase(),
      ...(headers && { headers }),
      ...(body !== undefined && { body }),
    };

    const entry: RequestMonitoringEntry = {
      request: context,
      isComplete: false,
      startTime: Date.now(),
    };

    // Cleanup old requests if we exceed max
    if (this.state.requests.size >= this.config.maxRequests) {
      const oldestKey = this.state.requests.keys().next().value;
      if (oldestKey) {
        this.state.requests.delete(oldestKey);
      }
    }

    this.state.requests.set(requestId, entry);

    // Execute request interceptors
    this.requestInterceptors.forEach(interceptor => {
      try {
        interceptor(context);
      } catch (error) {
        console.error("Request interceptor error:", error);
      }
    });

    // Console logging
    if (this.config.showInConsole) {
      const envIcon = context.environment === "server" ? "🔄" : "🌐";
      const sourceIcon = source === "backend-api" ? "🔗" : "📱";

      // Verbose mode shows full details, normal mode shows just the request
      if (config.features.enableVerboseLogging) {
        console.group(
          `${envIcon} ${sourceIcon} [${context.environment.toUpperCase()}] ${method.toUpperCase()} ${url}`
        );
        console.log("Request ID:", requestId);
        console.log("Source:", source);
        console.log("Environment:", context.environment);
        console.log("Timestamp:", new Date(context.timestamp).toISOString());
        if (headers && Object.keys(headers).length > 0) {
          console.log("Headers:", headers);
        }
        if (body) {
          console.log("Body:", body);
        }
        console.groupEnd();
      } else {
        // Simple one-line log for normal mode
        console.log(
          `${envIcon} ${sourceIcon} [${source.toUpperCase()}] ${method.toUpperCase()} ${url}`
        );
      }
    }
  }

  // Log response completion
  logResponse(
    requestId: string,
    status: number,
    statusText: string,
    headers?: Record<string, string>,
    data?: unknown,
    error?: string
  ): void {
    if (!this.state.isEnabled) return;

    const entry = this.state.requests.get(requestId);
    if (!entry) return;

    const endTime = Date.now();
    const responseTime = endTime - entry.startTime;

    const response: RequestMonitoringResponse = {
      requestId,
      status,
      statusText,
      responseTime,
      ...(headers && { headers }),
      ...(data !== undefined && { data }),
      ...(error && { error }),
    };

    entry.response = response;
    entry.isComplete = true;
    entry.endTime = endTime;
    entry.duration = responseTime;

    this.state.requests.set(requestId, entry);

    // Execute response interceptors
    this.responseInterceptors.forEach(interceptor => {
      try {
        interceptor(requestId, response);
      } catch (interceptorError) {
        console.error("Response interceptor error:", interceptorError);
      }
    });

    // Console logging
    if (this.config.showInConsole) {
      const statusIcon =
        status >= 200 && status < 300 ? "✅" : status >= 400 ? "❌" : "⚠️";
      const envIcon = entry.request.environment === "server" ? "🔄" : "🌐";
      const sourceIcon = entry.request.source === "backend-api" ? "🔗" : "📱";

      // Verbose mode shows full details, normal mode shows compact response
      if (config.features.enableVerboseLogging) {
        console.group(
          `${statusIcon} ${envIcon} ${sourceIcon} [${entry.request.environment.toUpperCase()}] ${status} ${entry.request.method} ${entry.request.url} (${responseTime}ms)`
        );
        console.log("Request ID:", requestId);
        console.log("Status:", `${status} ${statusText}`);
        console.log("Response Time:", `${responseTime}ms`);
        if (error) {
          // Don't log authentication errors as errors in console - they're expected
          const isAuthError =
            status === 401 || error.toLowerCase().includes("not authenticated");
          if (isAuthError) {
            console.log("Auth Status:", error);
          } else {
            console.error("Error:", error);
          }
        }
        if (headers && Object.keys(headers).length > 0) {
          console.log("Response Headers:", headers);
        }
        if (data) {
          console.log("Response Data:", data);
        }
        console.groupEnd();
      } else {
        // Simple one-line log for normal mode
        const errorMsg = error ? ` - ${error}` : "";
        const isAuthError =
          status === 401 ||
          (error && error.toLowerCase().includes("not authenticated"));

        if (isAuthError) {
          // Don't log auth errors in simple mode - they're expected
          return;
        }

        if (status >= 400) {
          console.log(
            `${statusIcon} ${envIcon} ${sourceIcon} [${entry.request.source.toUpperCase()}] ${status} ${entry.request.method} ${entry.request.url} (${responseTime}ms)${errorMsg}`
          );
        } else if (config.features.enableVerboseLogging || status >= 300) {
          // Only show successful requests in verbose mode or if they're redirects
          console.log(
            `${statusIcon} ${envIcon} ${sourceIcon} [${entry.request.source.toUpperCase()}] ${status} ${entry.request.method} ${entry.request.url} (${responseTime}ms)`
          );
        }
      }
    }
  }

  // Get all requests
  getRequests(): RequestMonitoringEntry[] {
    return Array.from(this.state.requests.values());
  }

  // Get filtered requests
  getFilteredRequests(): RequestMonitoringEntry[] {
    const requests = this.getRequests();
    const { filters } = this.state;

    return requests.filter(entry => {
      if (filters.source && entry.request.source !== filters.source) {
        return false;
      }
      if (
        filters.environment &&
        entry.request.environment !== filters.environment
      ) {
        return false;
      }
      if (filters.status && entry.response?.status !== filters.status) {
        return false;
      }
      return true;
    });
  }

  // Set filters
  setFilters(filters: NetworkMonitorState["filters"]): void {
    this.state.filters = { ...filters };
  }

  // Clear all requests
  clearRequests(): void {
    this.state.requests.clear();
  }

  // Toggle monitoring
  setEnabled(enabled: boolean): void {
    this.state.isEnabled = enabled;
  }

  // Get current state
  getState(): NetworkMonitorState {
    return { ...this.state };
  }

  // Get request by ID
  getRequest(requestId: string): RequestMonitoringEntry | undefined {
    return this.state.requests.get(requestId);
  }

  // Export requests as JSON (for debugging)
  exportRequests(): string {
    const requests = this.getRequests().map(entry => ({
      ...entry,
      // Convert Map to object for JSON serialization
      request: { ...entry.request },
      response: entry.response ? { ...entry.response } : undefined,
    }));

    return JSON.stringify(requests, null, 2);
  }
}

export const networkMonitor = NetworkMonitor.getInstance();

// Utility functions for creating request context
export const createRequestContext = (
  source: "frontend-api" | "backend-api",
  url: string,
  method: string,
  headers?: Record<string, string>,
  body?: unknown
): { requestId: string; context: RequestMonitoringContext } => {
  const requestId = networkMonitor.generateRequestId();

  networkMonitor.logRequest(requestId, source, url, method, headers, body);

  return {
    requestId,
    context: {
      requestId,
      source,
      environment: typeof window === "undefined" ? "server" : "client",
      timestamp: Date.now(),
      url,
      method: method.toUpperCase(),
      ...(headers && { headers }),
      ...(body !== undefined && { body }),
    },
  };
};

export const logRequestResponse = (
  requestId: string,
  status: number,
  statusText: string,
  headers?: Record<string, string>,
  data?: unknown,
  error?: string
): void => {
  networkMonitor.logResponse(
    requestId,
    status,
    statusText,
    headers,
    data,
    error
  );
};

export { NetworkMonitor };
export type { NetworkMonitorConfig };
