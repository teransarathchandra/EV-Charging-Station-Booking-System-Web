// Types for network request monitoring
export interface RequestMonitoringContext {
  requestId: string;
  source: "frontend-api" | "backend-api";
  environment: "server" | "client";
  timestamp: number;
  url: string;
  method: string;
  headers?: Record<string, string>;
  body?: unknown;
}

export interface RequestMonitoringResponse {
  requestId: string;
  status: number;
  statusText: string;
  responseTime: number;
  headers?: Record<string, string>;
  data?: unknown;
  error?: string;
}

export interface RequestMonitoringEntry {
  request: RequestMonitoringContext;
  response?: RequestMonitoringResponse;
  isComplete: boolean;
  startTime: number;
  endTime?: number;
  duration?: number;
}

export interface NetworkMonitorState {
  requests: Map<string, RequestMonitoringEntry>;
  filters: {
    source?: "frontend-api" | "backend-api";
    environment?: "server" | "client";
    status?: number;
  };
  isEnabled: boolean;
}

export type RequestInterceptor = (context: RequestMonitoringContext) => void;
export type ResponseInterceptor = (
  requestId: string,
  response: RequestMonitoringResponse
) => void;

export interface NetworkMonitorConfig {
  enabled: boolean;
  maxRequests: number;
  persistLogs: boolean;
  showInConsole: boolean;
  onRequest?: RequestInterceptor;
  onResponse?: ResponseInterceptor;
}
