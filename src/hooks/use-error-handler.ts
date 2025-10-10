import { useToast } from "@/hooks/use-toast";
import { showErrorToast, getUserFriendlyError } from "@/lib/error-mapping";

/**
 * Custom hook for handling errors in a user-friendly way
 * Provides utilities for showing error toasts and getting error info
 */
export function useErrorHandler() {
  const { toast } = useToast();

  /**
   * Show a user-friendly error toast
   * @param error - Error from API call or exception
   * @param defaultTitle - Optional default title
   */
  const showError = (error: unknown, defaultTitle?: string) => {
    showErrorToast(error, toast, defaultTitle);
  };

  /**
   * Get user-friendly error information without showing a toast
   * @param error - Error from API call or exception
   * @returns ErrorInfo with user-friendly messages
   */
  const getErrorInfo = (error: unknown) => {
    return getUserFriendlyError(error);
  };

  /**
   * Handle async operation errors with automatic toast display
   * @param operation - Async operation that might throw
   * @param options - Configuration options
   */
  const handleAsyncError = async <T>(
    operation: () => Promise<T>,
    options?: {
      errorTitle?: string;
      onError?: (error: unknown) => void;
      suppressToast?: boolean;
    }
  ): Promise<T | null> => {
    try {
      return await operation();
    } catch (error) {
      // Call custom error handler if provided
      if (options?.onError) {
        options.onError(error);
      }

      // Show toast unless suppressed
      if (!options?.suppressToast) {
        showError(error, options?.errorTitle);
      }

      return null;
    }
  };

  return {
    showError,
    getErrorInfo,
    handleAsyncError,
  };
}
