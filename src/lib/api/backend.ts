import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type AxiosError,
  type AxiosRequestConfig,
} from "axios";
import { NextResponse } from "next/server";

import {
  HTTP_METHODS,
  REQUEST_SOURCES,
  HEADERS,
  LOG_LEVELS,
} from "@/constants";
import { authConfig, featureFlags } from "@/lib/config";
import {
  createRequestContext,
  logRequestResponse,
} from "@/lib/network-monitor";

import { API_CONFIG, ERROR_MESSAGES, HTTP_STATUS } from "./config";
import type { ApiResponse, BackendError, RequestConfig } from "./types";
class BackendApiClient {
  private readonly client: AxiosInstance;
  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.BACKEND_BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: API_CONFIG.DEFAULT_HEADERS,
      validateStatus: () => true,
    });
    if (featureFlags.enableNetworkLogging) {
      this.client.interceptors.request.use(config => {
        console.log(
          `[Backend API] ${config.method?.toUpperCase()} ${config.url}`
        );
        return config;
      });
    }
    this.client.interceptors.response.use(
      response => response,
      (error: AxiosError) => {
        console.error("[Backend API] Request failed:", error.message);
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

  private async getAuthHeaders(): Promise<Record<string, string>> {
    try {
      if (typeof window === "undefined") {
        const { cookies } = await import("next/headers");
        const cookieStore = await cookies();
        const token = cookieStore.get(authConfig.cookieName)?.value;
        if (token) {
          return {
            Authorization: `Bearer ${token}`,
          };
        }
      }
    } catch {}
    return {};
  }
  async post<T = unknown>(
    endpoint: string,
    body: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const authHeaders = await this.getAuthHeaders();
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.BACKEND_API,
        `${API_CONFIG.BACKEND_BASE_URL}${endpoint}`,
        HTTP_METHODS.POST,
        { ...this.buildAxiosConfig(config).headers, ...authHeaders } as Record<
          string,
          string
        >,
        body
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        ...authHeaders,
        "X-Request-ID": requestId,
        [HEADERS.X_REQUEST_SOURCE]: REQUEST_SOURCES.BACKEND_API,
      };

      const response: AxiosResponse<T> = await this.client.post(
        endpoint,
        body,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);

      logRequestResponse(
        requestId,
        response.status,
        response.statusText,
        response.headers as Record<string, string>,
        result.data,
        result.error || undefined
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
        LOG_LEVELS.ERROR,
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
      const authHeaders = await this.getAuthHeaders();
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.BACKEND_API,
        `${API_CONFIG.BACKEND_BASE_URL}${endpoint}`,
        HTTP_METHODS.GET,
        { ...this.buildAxiosConfig(config).headers, ...authHeaders } as Record<
          string,
          string
        >
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        ...authHeaders,
        "X-Request-ID": requestId,
        "X-Request-Source": REQUEST_SOURCES.BACKEND_API,
      };

      const response: AxiosResponse<T> = await this.client.get(
        endpoint,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);

      logRequestResponse(
        requestId,
        response.status,
        response.statusText,
        response.headers as Record<string, string>,
        result.data,
        result.error || undefined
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
        LOG_LEVELS.ERROR,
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
      const authHeaders = await this.getAuthHeaders();
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.BACKEND_API,
        `${API_CONFIG.BACKEND_BASE_URL}${endpoint}`,
        HTTP_METHODS.PUT,
        { ...this.buildAxiosConfig(config).headers, ...authHeaders } as Record<
          string,
          string
        >,
        body
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        ...authHeaders,
        "X-Request-ID": requestId,
        "X-Request-Source": REQUEST_SOURCES.BACKEND_API,
      };

      const response: AxiosResponse<T> = await this.client.put(
        endpoint,
        body,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);
      logRequestResponse(
        requestId,
        response.status,
        response.statusText,
        response.headers as Record<string, string>,
        result.data,
        result.error || undefined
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
        LOG_LEVELS.ERROR,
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
      const authHeaders = await this.getAuthHeaders();
      const { requestId } = createRequestContext(
        REQUEST_SOURCES.BACKEND_API,
        `${API_CONFIG.BACKEND_BASE_URL}${endpoint}`,
        HTTP_METHODS.DELETE,
        { ...this.buildAxiosConfig(config).headers, ...authHeaders } as Record<
          string,
          string
        >
      );

      const axiosConfig = this.buildAxiosConfig(config);
      axiosConfig.headers = {
        ...axiosConfig.headers,
        ...authHeaders,
        "X-Request-ID": requestId,
        "X-Request-Source": REQUEST_SOURCES.BACKEND_API,
      };

      const response: AxiosResponse<T> = await this.client.delete(
        endpoint,
        axiosConfig
      );

      const result = this.handleResponse<T>(response);
      logRequestResponse(
        requestId,
        response.status,
        response.statusText,
        response.headers as Record<string, string>,
        result.data,
        result.error || undefined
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
        LOG_LEVELS.ERROR,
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
      if (error.code === "ERR_NETWORK") {
        return {
          data: null as T,
          error: ERROR_MESSAGES.NETWORK_ERROR,
          status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        };
      }
      if (error.response) {
        return {
          data: null as T,
          error: this.getDefaultErrorMessage(error.response.status),
          status: error.response.status,
        };
      }
    }
    return {
      data: null as T,
      error: ERROR_MESSAGES.UNKNOWN_ERROR,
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
  async healthCheck(): Promise<ApiResponse<{ status: string }>> {
    return this.get<{ status: string }>("/health");
  }
}
export const backendApi = new BackendApiClient();
export function createErrorResponse(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status });
}
export function createSuccessResponse<T>(data: T, status: number = 200) {
  if (status === 204) {
    return new NextResponse(null, { status: 204 });
  }
  return NextResponse.json(data, { status });
}

export function handleApiResponse<T>(
  data: T,
  error: string | null,
  status: number,
  errorMessage: string = "Operation failed"
) {
  if (error) {
    return createErrorResponse(error || errorMessage, status);
  }

  if (status === 204 || !error) {
    return createSuccessResponse(data, status);
  }

  return createErrorResponse(errorMessage, status);
}
