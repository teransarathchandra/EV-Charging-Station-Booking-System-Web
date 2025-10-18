import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type AxiosError,
  type AxiosRequestConfig,
} from "axios";

import { HTTP_METHODS, REQUEST_SOURCES } from "@/constants";
import { featureFlags } from "@/lib/config";
import {
  createRequestContext,
  logRequestResponse,
} from "@/lib/network-monitor";

import {
  API_CONFIG,
  ERROR_MESSAGES,
  HTTP_STATUS,
  FRONTEND_API_ENDPOINTS,
} from "./config";
import type { ApiResponse, BackendError, RequestConfig } from "./types";
class FrontendApiClient {
  private readonly client: AxiosInstance;
  constructor() {
    this.client = axios.create({
      baseURL: "/api",
      timeout: API_CONFIG.TIMEOUT,
      headers: API_CONFIG.DEFAULT_HEADERS,
      withCredentials: true,
      validateStatus: () => true,
    });
    if (featureFlags.enableNetworkLogging) {
      this.client.interceptors.request.use(config => {
        console.log(
          `[Frontend API] ${config.method?.toUpperCase()} ${config.url}`
        );
        return config;
      });
    }
    this.client.interceptors.response.use(
      response => response,
      (error: AxiosError) => {
        console.error("[Frontend API] Request failed:", error.message);
        return Promise.reject(error);
      }
    );
  }
  private buildAxiosConfig(config?: RequestConfig): AxiosRequestConfig {
    const axiosConfig: AxiosRequestConfig = {};
    if (config?.timeout) {
      axiosConfig.timeout = config.timeout;
    }
    if (config?.headers) {
      axiosConfig.headers = config.headers;
    }
    return axiosConfig;
  }

  private logApiResponse<T>(
    requestId: string,
    response: AxiosResponse<T>,
    result: ApiResponse<T>
  ) {
    const isAuthError = response.status === 401;
    logRequestResponse(
      requestId,
      response.status,
      response.statusText,
      response.headers as Record<string, string>,
      result.data,
      isAuthError ? undefined : result.error || undefined
    );
  }

  async post<T = unknown>(
    endpoint: string,
    body: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.FRONTEND_API,
        endpoint,
        HTTP_METHODS.POST,
        this.buildAxiosConfig(config).headers as Record<string, string>,
        body
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        "X-Request-ID": requestId,
        "X-Request-Source": REQUEST_SOURCES.FRONTEND_API,
      };

      const response: AxiosResponse<T> = await this.client.post(
        endpoint,
        body,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);

      this.logApiResponse(requestId, response, result);

      return result;
    } catch (error) {
      const result = this.handleError<T>(error);

      let requestId = "unknown";
      if (
        axios.isAxiosError(error) &&
        error.config?.headers?.["X-Request-ID"]
      ) {
        requestId = error.config.headers["X-Request-ID"] as string;
      }

      logRequestResponse(
        requestId,
        result.status,
        "Error",
        undefined,
        undefined,
        result.error || "Unknown error"
      );

      return result;
    }
  }
  async get<T = unknown>(
    endpoint: string,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.FRONTEND_API,
        endpoint,
        HTTP_METHODS.GET,
        this.buildAxiosConfig(config).headers as Record<string, string>
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        "X-Request-ID": requestId,
        "X-Request-Source": REQUEST_SOURCES.FRONTEND_API,
      };

      const response: AxiosResponse<T> = await this.client.get(
        endpoint,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);

      const isAuthError = response.status === 401;
      logRequestResponse(
        requestId,
        response.status,
        response.statusText,
        response.headers as Record<string, string>,
        result.data,
        isAuthError ? undefined : result.error || undefined
      );

      return result;
    } catch (error) {
      const result = this.handleError<T>(error);

      let requestId = "unknown";
      if (
        axios.isAxiosError(error) &&
        error.config?.headers?.["X-Request-ID"]
      ) {
        requestId = error.config.headers["X-Request-ID"] as string;
      }

      logRequestResponse(
        requestId,
        result.status,
        "Error",
        undefined,
        undefined,
        result.error || "Unknown error"
      );

      return result;
    }
  }
  async put<T = unknown>(
    endpoint: string,
    body: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.FRONTEND_API,
        endpoint,
        HTTP_METHODS.PUT,
        this.buildAxiosConfig(config).headers as Record<string, string>,
        body
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        "X-Request-ID": requestId,
        "X-Request-Source": REQUEST_SOURCES.FRONTEND_API,
      };

      const response: AxiosResponse<T> = await this.client.put(
        endpoint,
        body,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);

      this.logApiResponse(requestId, response, result);

      return result;
    } catch (error) {
      const result = this.handleError<T>(error);

      let requestId = "unknown";
      if (
        axios.isAxiosError(error) &&
        error.config?.headers?.["X-Request-ID"]
      ) {
        requestId = error.config.headers["X-Request-ID"] as string;
      }

      logRequestResponse(
        requestId,
        result.status,
        "Error",
        undefined,
        undefined,
        result.error || "Unknown error"
      );

      return result;
    }
  }

  async patch<T = unknown>(
    endpoint: string,
    body?: object,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.FRONTEND_API,
        endpoint,
        HTTP_METHODS.PATCH,
        this.buildAxiosConfig(config).headers as Record<string, string>,
        body
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        "X-Request-ID": requestId,
        "X-Request-Source": REQUEST_SOURCES.FRONTEND_API,
      };

      const response: AxiosResponse<T> = await this.client.patch(
        endpoint,
        body,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);

      this.logApiResponse(requestId, response, result);

      return result;
    } catch (error) {
      const result = this.handleError<T>(error);

      let requestId = "unknown";
      if (
        axios.isAxiosError(error) &&
        error.config?.headers?.["X-Request-ID"]
      ) {
        requestId = error.config.headers["X-Request-ID"] as string;
      }

      logRequestResponse(
        requestId,
        result.status,
        "Error",
        undefined,
        undefined,
        result.error || "Unknown error"
      );

      return result;
    }
  }

  async delete<T = unknown>(
    endpoint: string,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.FRONTEND_API,
        endpoint,
        HTTP_METHODS.DELETE,
        this.buildAxiosConfig(config).headers as Record<string, string>
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        "X-Request-ID": requestId,
        "X-Request-Source": REQUEST_SOURCES.FRONTEND_API,
      };

      const response: AxiosResponse<T> = await this.client.delete(
        endpoint,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);

      this.logApiResponse(requestId, response, result);

      return result;
    } catch (error) {
      const result = this.handleError<T>(error);

      let requestId = "unknown";
      if (
        axios.isAxiosError(error) &&
        error.config?.headers?.["X-Request-ID"]
      ) {
        requestId = error.config.headers["X-Request-ID"] as string;
      }

      logRequestResponse(
        requestId,
        result.status,
        "Error",
        undefined,
        undefined,
        result.error || "Unknown error"
      );

      return result;
    }
  }
  private handleResponse<T>(response: AxiosResponse<T>): ApiResponse<T> {
    const { data, status } = response;
    if (status >= HTTP_STATUS.OK && status < 300) {
      return {
        data,
        error: null,
        status,
      };
    }
    const backendError = data as unknown as BackendError;
    const errorMessage =
      backendError?.title ||
      backendError?.message ||
      (data as { error?: string })?.error ||
      this.getDefaultErrorMessage(status);
    return {
      data: null,
      error: errorMessage,
      status,
    };
  }
  private handleError<T>(error: unknown): ApiResponse<T> {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        return {
          data: null as T,
          error: ERROR_MESSAGES.TIMEOUT_ERROR,
          status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        };
      }
      if (error.response) {
        const backendError = error.response.data as BackendError & {
          error?: string;
        };
        return {
          data: null as T,
          error:
            backendError?.title ||
            backendError?.message ||
            backendError?.error ||
            this.getDefaultErrorMessage(error.response.status),
          status: error.response.status,
        };
      }
      if (error.request) {
        return {
          data: null as T,
          error: ERROR_MESSAGES.NETWORK_ERROR,
          status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        };
      }
    }
    return {
      data: null as T,
      error:
        error instanceof Error ? error.message : ERROR_MESSAGES.UNKNOWN_ERROR,
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    };
  }
  private getDefaultErrorMessage(status: number): string {
    switch (status) {
      case HTTP_STATUS.BAD_REQUEST:
        return ERROR_MESSAGES.VALIDATION_ERROR;
      case HTTP_STATUS.UNAUTHORIZED:
        return "Authentication required";
      case HTTP_STATUS.FORBIDDEN:
        return "Access denied";
      case HTTP_STATUS.NOT_FOUND:
        return "Resource not found";
      case HTTP_STATUS.UNPROCESSABLE_ENTITY:
        return ERROR_MESSAGES.VALIDATION_ERROR;
      case HTTP_STATUS.INTERNAL_SERVER_ERROR:
        return "Server error occurred";
      default:
        return ERROR_MESSAGES.UNKNOWN_ERROR;
    }
  }
  async login(credentials: { email: string; password: string }) {
    return this.post<{ user: unknown; message: string }>(
      FRONTEND_API_ENDPOINTS.AUTH.LOGIN,
      credentials
    );
  }
  async signInWithGoogle(payload: { idToken: string }) {
    return this.post<{ user: unknown; message: string }>(
      FRONTEND_API_ENDPOINTS.AUTH.GOOGLE_SIGN_IN,
      payload
    );
  }
  async register(userData: {
    email: string;
    firstName: string;
    lastName: string;
    password: string;
    role?: string;
  }) {
    return this.post<{ message: string; user?: unknown }>(
      FRONTEND_API_ENDPOINTS.AUTH.REGISTER,
      userData
    );
  }
  async logout() {
    return this.post<{ message: string }>(
      FRONTEND_API_ENDPOINTS.AUTH.LOGOUT,
      {}
    );
  }
  async getSession() {
    return this.get<unknown>(FRONTEND_API_ENDPOINTS.AUTH.ME);
  }
}
export const frontendApi = new FrontendApiClient();

export const handleApiError = (
  error: unknown
): { message: string; status: number; code?: string; details?: unknown } => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;

    if (axiosError.response) {
      const responseData = axiosError.response.data as Record<string, unknown>;
      const errorMessage =
        (typeof responseData?.message === "string"
          ? responseData.message
          : null) ||
        (typeof responseData?.error === "string" ? responseData.error : null) ||
        axiosError.message ||
        `HTTP ${axiosError.response.status} Error`;

      const errorCode =
        (typeof responseData?.code === "string" ? responseData.code : null) ||
        axiosError.code;

      const result: {
        message: string;
        status: number;
        code?: string;
        details?: unknown;
      } = {
        message: errorMessage,
        status: axiosError.response.status,
        details: responseData,
      };

      if (errorCode) {
        result.code = errorCode;
      }

      return result;
    } else if (axiosError.request) {
      const result: {
        message: string;
        status: number;
        code?: string;
        details?: unknown;
      } = {
        message: "Network error - no response received",
        status: 0,
        details: { request: axiosError.request },
      };

      if (axiosError.code) {
        result.code = axiosError.code;
      } else {
        result.code = "NETWORK_ERROR";
      }

      return result;
    } else {
      const result: {
        message: string;
        status: number;
        code?: string;
        details?: unknown;
      } = {
        message: axiosError.message || "Request setup error",
        status: 0,
      };

      if (axiosError.code) {
        result.code = axiosError.code;
      } else {
        result.code = "REQUEST_ERROR";
      }

      return result;
    }
  }

  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    "message" in error
  ) {
    const errorObj = error as {
      message: string;
      status: number;
      code?: string;
      details?: unknown;
    };
    const result: {
      message: string;
      status: number;
      code?: string;
      details?: unknown;
    } = {
      message: String(errorObj.message),
      status: Number(errorObj.status) || 500,
    };
    if (errorObj.code) {
      result.code = String(errorObj.code);
    }
    if (errorObj.details) {
      result.details = errorObj.details;
    }
    return result;
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      status: 500,
      code: "UNKNOWN_ERROR",
      details: { stack: error.stack },
    };
  }

  return {
    message: "An unexpected error occurred",
    status: 500,
    code: "UNKNOWN_ERROR",
    details: { originalError: error },
  };
};
