import type { ReactNode } from "react";
import { toast as sonnerToast, type ExternalToast } from "sonner";

type ToastVariant = "default" | "destructive" | "success" | "info" | "warning";

type ToastOptions = {
  title?: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
} & Omit<ExternalToast, "description">;

export const useToast = () => {
  const toast = ({
    title,
    description,
    variant = "default",
    ...props
  }: ToastOptions) => {
    const payload: ExternalToast = {
      ...props,
      description,
    };

    switch (variant) {
      case "destructive":
        sonnerToast.error(title ?? "Error", payload);
        break;
      case "success":
        sonnerToast.success(title ?? "Success", payload);
        break;
      case "info":
        sonnerToast.info(title ?? "Heads up", payload);
        break;
      case "warning":
        sonnerToast.warning(title ?? "Warning", payload);
        break;
      default:
        sonnerToast(title ?? "Notification", payload);
        break;
    }
  };

  return { toast };
};
