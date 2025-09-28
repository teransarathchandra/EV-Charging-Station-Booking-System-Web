export { backendApi } from "./backend";
export { frontendApi } from "./frontend";
export type {
  ApiResponse,
  BackendError,
  SuccessResponse,
  ErrorResponse,
  RequestConfig,
} from "./types";
export {
  API_CONFIG,
  API_ENDPOINTS,
  HTTP_STATUS,
  ERROR_MESSAGES,
} from "./config";
import { frontendApi } from "./frontend";
import type { ApiError } from "./types";
import { ApiException } from "./types";
export class ApiClient {
  constructor(_baseURL = "/api") {
    console.warn(
      "ApiClient is deprecated. Use frontendApi directly for better performance and features."
    );
  }
  async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
    const searchParams = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([, value]) => value !== undefined && value !== null)
            .map(([key, value]) => [key, String(value)])
        )
      : null;
    const url = searchParams ? `${endpoint}?${searchParams}` : endpoint;
    const result = await frontendApi.get<T>(url);
    if (result.error) {
      throw new ApiException(result.status, "API_ERROR", result.error);
    }
    return result.data as T;
  }
  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    const result = await frontendApi.post<T>(endpoint, data);
    if (result.error) {
      throw new ApiException(result.status, "API_ERROR", result.error);
    }
    return result.data as T;
  }
  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    const result = await frontendApi.put<T>(endpoint, data);
    if (result.error) {
      throw new ApiException(result.status, "API_ERROR", result.error);
    }
    return result.data as T;
  }
  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.put<T>(endpoint, data);
  }
  async delete<T>(endpoint: string): Promise<T> {
    const result = await frontendApi.delete<T>(endpoint);
    if (result.error) {
      throw new ApiException(result.status, "API_ERROR", result.error);
    }
    return result.data as T;
  }
  async upload<T>(endpoint: string, formData: FormData): Promise<T> {
    const result = await frontendApi.post<T>(endpoint, formData, {
      headers: {},
    });
    if (result.error) {
      throw new ApiException(result.status, "API_ERROR", result.error);
    }
    return result.data as T;
  }
}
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
const apiClientInstance = new ApiClient();
export { apiClientInstance as apiClient };
export default frontendApi;
