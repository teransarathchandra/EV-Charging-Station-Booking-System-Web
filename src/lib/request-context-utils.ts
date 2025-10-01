import { networkMonitor } from "./network-monitor";

export const isServerSide = (): boolean => {
  return typeof window === "undefined";
};

export const isClientSide = (): boolean => {
  return typeof window !== "undefined";
};

export const getExecutionContext = (): "server" | "client" => {
  return isServerSide() ? "server" : "client";
};

export const getSessionId = (): string => {
  if (isServerSide()) {
    return `server-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  } else {
    let sessionId = sessionStorage.getItem("network-monitor-session-id");
    if (!sessionId) {
      sessionId = `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem("network-monitor-session-id", sessionId);
    }
    return sessionId;
  }
};

export const getUserContext = () => {
  if (isServerSide()) {
    return {
      userId: "server-user",
      userRole: "unknown",
      isAuthenticated: false,
    };
  }

  try {
    const authData = localStorage.getItem("auth-user");
    if (authData) {
      const user = JSON.parse(authData);
      return {
        userId: user.id || "anonymous",
        userRole: user.role || "unknown",
        isAuthenticated: true,
      };
    }
  } catch (error) {
    console.warn("Failed to get user context:", error);
  }

  return {
    userId: "anonymous",
    userRole: "unknown",
    isAuthenticated: false,
  };
};

export const getRequestMetadata = () => {
  const context = getExecutionContext();
  const sessionId = getSessionId();
  const userContext = getUserContext();

  return {
    context,
    sessionId,
    userContext,
    timestamp: Date.now(),
    userAgent: isClientSide() ? navigator.userAgent : "server",
    url: isClientSide() ? window.location.href : "server-context",
    referrer: isClientSide() ? document.referrer : undefined,
  };
};

export const createEnhancedRequestContext = (
  source: "frontend-api" | "backend-api",
  url: string,
  method: string,
  headers?: Record<string, string>,
  body?: unknown
) => {
  const requestId = networkMonitor.generateRequestId();
  const metadata = getRequestMetadata();

  const enhancedHeaders = {
    ...headers,
    "X-Request-ID": requestId,
    "X-Request-Source": source,
    "X-Request-Context": metadata.context,
    "X-Session-ID": metadata.sessionId,
    "X-User-ID": metadata.userContext.userId,
    "X-User-Role": metadata.userContext.userRole,
    "X-Timestamp": metadata.timestamp.toString(),
  };

  networkMonitor.logRequest(
    requestId,
    source,
    url,
    method,
    enhancedHeaders,
    body
  );

  return {
    requestId,
    metadata,
    enhancedHeaders,
    context: {
      requestId,
      source,
      environment: metadata.context,
      timestamp: metadata.timestamp,
      url,
      method: method.toUpperCase(),
      headers: enhancedHeaders,
      body,
    },
  };
};

export const logEnhancedRequest = (
  source: "frontend-api" | "backend-api",
  url: string,
  method: string,
  options?: {
    headers?: Record<string, string>;
    body?: unknown;
    metadata?: Record<string, unknown>;
  }
) => {
  const { requestId, enhancedHeaders } = createEnhancedRequestContext(
    source,
    url,
    method,
    options?.headers,
    options?.body
  );

  return {
    requestId,
    headers: enhancedHeaders,
  };
};

export const withNetworkMonitoring = <
  T extends (...args: unknown[]) => Promise<unknown>,
>(
  fn: T,
  source: "frontend-api" | "backend-api"
): T => {
  return (async (...args: Parameters<T>) => {
    const [endpoint, ...restArgs] = args;
    const method = fn.name.toUpperCase();

    const { requestId } = logEnhancedRequest(
      source,
      endpoint as string,
      method,
      {
        headers:
          (restArgs[1] as { headers?: Record<string, string> })?.headers || {},
        body: restArgs[0],
      }
    );

    try {
      const result = await fn(...args);

      networkMonitor.logResponse(requestId, 200, "OK", {}, result);

      return result;
    } catch (error) {
      networkMonitor.logResponse(
        requestId,
        500,
        "Error",
        {},
        undefined,
        error instanceof Error ? error.message : "Unknown error"
      );

      throw error;
    }
  }) as T;
};

export const measureRequestPerformance = async <T>(
  requestPromise: Promise<T>,
  requestId: string
): Promise<T> => {
  const startTime = performance.now();

  try {
    const result = await requestPromise;
    const endTime = performance.now();
    const duration = endTime - startTime;

    const request = networkMonitor.getRequest(requestId);
    if (request) {
      request.duration = duration;
      request.endTime = endTime;
    }

    return result;
  } catch (error) {
    const endTime = performance.now();
    const duration = endTime - startTime;

    const request = networkMonitor.getRequest(requestId);
    if (request) {
      request.duration = duration;
      request.endTime = endTime;
    }

    throw error;
  }
};

export const debugRequest = (requestId: string) => {
  const request = networkMonitor.getRequest(requestId);
  if (!request) {
    console.warn(`Request ${requestId} not found in monitor`);
    return;
  }

  console.group(`🔍 Debug Request: ${requestId}`);
  console.log("Request Context:", request.request);
  console.log("Response:", request.response);
  console.log("Performance:", {
    duration: request.duration,
    startTime: request.startTime,
    endTime: request.endTime,
  });
  console.groupEnd();
};

export const exportMonitoringState = () => {
  return {
    requests: networkMonitor.getRequests(),
    state: networkMonitor.getState(),
    context: getRequestMetadata(),
  };
};
