import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Central utility function for merging classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Re-export utilities from organized files
export * from "./date";
export * from "./format";
export * from "./constants";
