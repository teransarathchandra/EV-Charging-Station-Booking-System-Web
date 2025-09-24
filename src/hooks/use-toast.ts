import { toast as sonnerToast } from "sonner";

export const useToast = () => {
  const toast = ({
    title,
    description,
    variant = "default",
    ...props
  }: {
    title?: string;
    description?: string;
    variant?: "default" | "destructive";
    [key: string]: unknown;
  }) => {
    if (variant === "destructive") {
      sonnerToast.error(title || "Error", {
        description,
        ...props,
      });
    } else {
      sonnerToast(title || "Notification", {
        description,
        ...props,
      });
    }
  };

  return { toast };
};
