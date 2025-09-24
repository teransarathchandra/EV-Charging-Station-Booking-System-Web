import type { ApiError, ApiResponse } from "./types";
import { ApiException } from "./types";

export class ApiClient {
  private baseURL: string;

  constructor(baseURL = "/api") {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include", // Include cookies for auth
      ...options,
    };

    try {
      const response = await fetch(url, config);

      // Handle different content types
      const contentType = response.headers.get("content-type");
      let data: ApiResponse<T>;

      if (contentType?.includes("application/json")) {
        data = await response.json();
      } else {
        // Handle non-JSON responses
        const text = await response.text();
        data = { data: text as T };
      }

      if (!response.ok) {
        throw new ApiException(
          response.status,
          data.error || "API_ERROR",
          data.message || `HTTP ${response.status}: ${response.statusText}`,
          data.data as Record<string, unknown>
        );
      }

      return data.data as T;
    } catch (error) {
      if (error instanceof ApiException) {
        throw error;
      }

      // Network or other fetch errors
      if (error instanceof TypeError) {
        throw new ApiException(0, "NETWORK_ERROR", "Network request failed");
      }

      throw new ApiException(500, "UNKNOWN_ERROR", "An unknown error occurred");
    }
  }

  // HTTP methods
  async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
    const searchParams = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([, value]) => value !== undefined && value !== null)
            .map(([key, value]) => [key, String(value)])
        )
      : null;

    const url = searchParams ? `${endpoint}?${searchParams}` : endpoint;
    return this.request<T>(url, { method: "GET" });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    const config: RequestInit = {
      method: "POST",
    };

    if (data) {
      config.body = JSON.stringify(data);
    }

    return this.request<T>(endpoint, config);
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    const config: RequestInit = {
      method: "PUT",
    };

    if (data) {
      config.body = JSON.stringify(data);
    }

    return this.request<T>(endpoint, config);
  }

  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    const config: RequestInit = {
      method: "PATCH",
    };

    if (data) {
      config.body = JSON.stringify(data);
    }

    return this.request<T>(endpoint, config);
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }

  // File upload method
  async upload<T>(endpoint: string, formData: FormData): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      headers: {}, // Let browser set Content-Type for multipart/form-data
      body: formData,
    });
  }
}

// Create singleton instance
export const apiClient = new ApiClient();

// Error handler for React Query
export const handleApiError = (error: unknown): ApiError => {
  if (error instanceof ApiException) {
    return {
      message: error.message,
      status: error.status,
      ...(error.code && { code: error.code }),
      ...(error.details && { details: error.details }),
    };
  }

  return {
    message: "An unexpected error occurred",
    status: 500,
    code: "UNKNOWN_ERROR",
  };
};
