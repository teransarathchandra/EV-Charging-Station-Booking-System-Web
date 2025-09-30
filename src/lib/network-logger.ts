import type {
  RequestMonitoringEntry,
  RequestMonitoringContext,
  RequestMonitoringResponse,
} from "@/types/network-monitoring";

import { networkMonitor } from "./network-monitor";

/**
 * Environment-based logging strategies for network monitoring
 */

export type LogLevel = "debug" | "info" | "warn" | "error" | "none";

export interface LoggingConfig {
  level: LogLevel;
  enableConsoleLogging: boolean;
  enablePersistence: boolean;
  maxStoredRequests: number;
  enablePerformanceLogging: boolean;
  enableErrorReporting: boolean;
  enableSuccessLogging: boolean;
  filterByStatus?: number[];
  filterBySource?: ("frontend-api" | "backend-api")[];
  filterByEnvironment?: ("server" | "client")[];
}

class NetworkLogger {
  private config: LoggingConfig;
  private persistedRequests: RequestMonitoringEntry[] = [];

  constructor(config: Partial<LoggingConfig> = {}) {
    this.config = {
      level: process.env.NODE_ENV === "development" ? "debug" : "info",
      enableConsoleLogging: true, // Always enable console logging for Docker log monitoring
      enablePersistence: false,
      maxStoredRequests: 1000,
      enablePerformanceLogging: process.env.NODE_ENV === "development",
      enableErrorReporting: true,
      enableSuccessLogging: true, // Enable success logging in production for monitoring
      ...config,
    };

    this.initializeLogging();
  }

  private initializeLogging() {
    // Set up request interceptor
    networkMonitor.addRequestInterceptor(context => {
      this.logRequest(context);
    });

    // Set up response interceptor
    networkMonitor.addResponseInterceptor((requestId, response) => {
      const request = networkMonitor.getRequest(requestId);
      if (request) {
        this.logResponse(request, response);

        if (this.config.enablePersistence) {
          this.persistRequest(request);
        }
      }
    });
  }

  private logRequest(context: RequestMonitoringContext) {
    if (!this.shouldLog("debug")) return;

    const { source, environment, method, url } = context;

    // Apply filters
    if (!this.passesFilters(context)) return;

    if (this.config.enableConsoleLogging) {
      const envIcon = environment === "server" ? "🔄" : "🌐";
      const sourceIcon = source === "backend-api" ? "🔗" : "📱";

      this.log("debug", `${envIcon} ${sourceIcon} [REQUEST] ${method} ${url}`, {
        requestId: context.requestId,
        source,
        environment,
        timestamp: new Date(context.timestamp).toISOString(),
      });
    }
  }

  private logResponse(
    request: RequestMonitoringEntry,
    response: RequestMonitoringResponse
  ) {
    const { status } = response;
    const logLevel = this.getLogLevelForStatus(status);

    if (!this.shouldLog(logLevel)) return;

    // Apply filters
    if (!this.passesFilters(request.request, status)) return;

    if (this.config.enableConsoleLogging) {
      const { source, environment, method, url } = request.request;
      const envIcon = environment === "server" ? "🔄" : "🌐";
      const sourceIcon = source === "backend-api" ? "🔗" : "📱";
      const statusIcon = this.getStatusIcon(status);
      const duration = request.duration ? `${request.duration}ms` : "unknown";

      this.log(
        logLevel,
        `${statusIcon} ${envIcon} ${sourceIcon} [RESPONSE] ${status} ${method} ${url} (${duration})`,
        {
          requestId: request.request.requestId,
          status,
          duration: request.duration,
          source,
          environment,
        }
      );

      // Log performance warnings
      if (this.config.enablePerformanceLogging && request.duration) {
        if (request.duration > 5000) {
          this.log(
            "warn",
            `⚠️ Slow request detected: ${url} took ${request.duration}ms`,
            {
              requestId: request.request.requestId,
              duration: request.duration,
              threshold: 5000,
            }
          );
        }
      }

      // Log errors with details
      if (this.config.enableErrorReporting && status >= 400 && response.error) {
        this.log("error", `🚨 Request failed: ${response.error}`, {
          requestId: request.request.requestId,
          status,
          error: response.error,
          url,
        });
      }
    }
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ["debug", "info", "warn", "error"];
    const currentLevelIndex = levels.indexOf(this.config.level);
    const messageLevelIndex = levels.indexOf(level);

    return messageLevelIndex >= currentLevelIndex;
  }

  private getLogLevelForStatus(status: number): LogLevel {
    if (status >= 500) return "error";
    if (status >= 400) return "warn";
    if (status >= 300) return "info";
    return "debug";
  }

  private getStatusIcon(status: number): string {
    if (status >= 200 && status < 300) return "✅";
    if (status >= 300 && status < 400) return "↩️";
    if (status >= 400 && status < 500) return "⚠️";
    if (status >= 500) return "❌";
    return "❓";
  }

  private passesFilters(
    context: RequestMonitoringContext,
    status?: number
  ): boolean {
    const { filterByStatus, filterBySource, filterByEnvironment } = this.config;

    if (filterByStatus && status && !filterByStatus.includes(status)) {
      return false;
    }

    if (filterBySource && !filterBySource.includes(context.source)) {
      return false;
    }

    if (
      filterByEnvironment &&
      !filterByEnvironment.includes(context.environment)
    ) {
      return false;
    }

    return true;
  }

  private log(
    level: LogLevel,
    message: string,
    data?: Record<string, unknown>
  ) {
    const timestamp = new Date().toISOString();

    // Production-friendly structured logging for Docker
    if (process.env.NODE_ENV === "production") {
      const logEntry = {
        timestamp,
        level: level.toUpperCase(),
        message,
        service: "ev-web-frontend",
        ...data,
      };

      switch (level) {
        case "debug":
          console.debug(JSON.stringify(logEntry));
          break;
        case "info":
          console.info(JSON.stringify(logEntry));
          break;
        case "warn":
          console.warn(JSON.stringify(logEntry));
          break;
        case "error":
          console.error(JSON.stringify(logEntry));
          break;
      }
    } else {
      // Development-friendly formatted logging
      switch (level) {
        case "debug":
          console.debug(`[${timestamp}] ${message}`, data);
          break;
        case "info":
          console.info(`[${timestamp}] ${message}`, data);
          break;
        case "warn":
          console.warn(`[${timestamp}] ${message}`, data);
          break;
        case "error":
          console.error(`[${timestamp}] ${message}`, data);
          break;
      }
    }
  }

  private persistRequest(request: RequestMonitoringEntry) {
    this.persistedRequests.push(request);

    // Keep only the latest requests
    if (this.persistedRequests.length > this.config.maxStoredRequests) {
      this.persistedRequests = this.persistedRequests.slice(
        -this.config.maxStoredRequests
      );
    }

    // Store in localStorage for development
    if (
      process.env.NODE_ENV === "development" &&
      typeof window !== "undefined"
    ) {
      try {
        localStorage.setItem(
          "network-monitor-logs",
          JSON.stringify(this.persistedRequests)
        );
      } catch (error) {
        console.warn("Failed to persist network logs:", error);
      }
    }
  }

  // Public methods
  updateConfig(newConfig: Partial<LoggingConfig>) {
    this.config = { ...this.config, ...newConfig };
  }

  getPersistedRequests(): RequestMonitoringEntry[] {
    return [...this.persistedRequests];
  }

  clearPersistedRequests() {
    this.persistedRequests = [];
    if (typeof window !== "undefined") {
      localStorage.removeItem("network-monitor-logs");
    }
  }

  exportLogs(): string {
    return JSON.stringify(
      {
        config: this.config,
        requests: this.persistedRequests,
        exportTime: new Date().toISOString(),
      },
      null,
      2
    );
  }

  // Get logging statistics
  getStats() {
    const requests = this.persistedRequests;

    return {
      total: requests.length,
      bySource: {
        "frontend-api": requests.filter(
          r => r.request.source === "frontend-api"
        ).length,
        "backend-api": requests.filter(r => r.request.source === "backend-api")
          .length,
      },
      byEnvironment: {
        server: requests.filter(r => r.request.environment === "server").length,
        client: requests.filter(r => r.request.environment === "client").length,
      },
      byStatus: {
        success: requests.filter(
          r => r.response?.status && r.response.status < 400
        ).length,
        clientError: requests.filter(
          r =>
            r.response?.status &&
            r.response.status >= 400 &&
            r.response.status < 500
        ).length,
        serverError: requests.filter(
          r => r.response?.status && r.response.status >= 500
        ).length,
      },
      performance: {
        averageDuration:
          requests.reduce((sum, r) => sum + (r.duration || 0), 0) /
          requests.length,
        slowRequests: requests.filter(r => (r.duration || 0) > 5000).length,
      },
    };
  }
}

// Create logger instances for different environments
export const developmentLogger = new NetworkLogger({
  level: "debug",
  enableConsoleLogging: true,
  enablePersistence: true,
  enablePerformanceLogging: true,
  enableErrorReporting: true,
  enableSuccessLogging: true,
});

export const productionLogger = new NetworkLogger({
  level: "error",
  enableConsoleLogging: false,
  enablePersistence: true,
  maxStoredRequests: 100,
  enablePerformanceLogging: false,
  enableErrorReporting: true,
  enableSuccessLogging: false,
  filterByStatus: [400, 401, 403, 404, 500, 502, 503, 504],
});

export const testLogger = new NetworkLogger({
  level: "warn",
  enableConsoleLogging: true,
  enablePersistence: false,
  enablePerformanceLogging: true,
  enableErrorReporting: true,
  enableSuccessLogging: false,
});

// Environment-based logger selection
export const getLogger = (): NetworkLogger => {
  switch (process.env.NODE_ENV) {
    case "development":
      return developmentLogger;
    case "production":
      return productionLogger;
    case "test":
      return testLogger;
    default:
      return developmentLogger;
  }
};

// Initialize the appropriate logger
export const logger = getLogger();

// Dev tools for logging
if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  (
    window as typeof window & {
      __networkLogger: {
        getStats: () => Record<string, unknown>;
        exportLogs: () => string;
        clearLogs: () => void;
        updateConfig: (config: Partial<LoggingConfig>) => void;
      };
    }
  ).__networkLogger = {
    getStats: () => logger.getStats(),
    exportLogs: () => logger.exportLogs(),
    clearLogs: () => logger.clearPersistedRequests(),
    updateConfig: (config: Partial<LoggingConfig>) =>
      logger.updateConfig(config),
  };
}
