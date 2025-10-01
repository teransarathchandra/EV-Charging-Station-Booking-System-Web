import { z } from "zod";

// Configuration schema with runtime validation
const configSchema = z.object({
  // Environment
  nodeEnv: z.enum(["development", "production", "test"]),
  isDevelopment: z.boolean(),
  isProduction: z.boolean(),
  isTest: z.boolean(),

  // API Configuration
  api: z.object({
    backendUrl: z.string().url(),
    version: z.string().default("v1"),
    timeout: z.number().default(30000),
  }),

  // Authentication
  auth: z.object({
    cookieName: z.string().min(1),
    cookieMaxAge: z.number().positive(),
    secureCookies: z.boolean(),
  }),

  // Features
  features: z.object({
    enableMSW: z.boolean().default(false),
    enableDevTools: z.boolean(),
    enableMonitoring: z.boolean(),
    enableNetworkLogging: z.boolean(),
    enableVerboseLogging: z.boolean().default(false),
  }),
});

// Raw configuration from environment variables
const rawConfig = {
  nodeEnv: (process.env.NODE_ENV || "development") as
    | "development"
    | "production"
    | "test",
  isDevelopment: process.env.NODE_ENV === "development",
  isProduction: process.env.NODE_ENV === "production",
  isTest: process.env.NODE_ENV === "test",

  api: {
    backendUrl: process.env.BACKEND_URL || "http://localhost:5001",
    version: "v1",
    timeout: 30000,
  },

  auth: {
    cookieName: process.env.AUTH_COOKIE_NAME || "evcs_admin_auth",
    cookieMaxAge: Number(process.env.AUTH_COOKIE_MAX_AGE || "86400"),
    secureCookies: process.env.AUTH_SECURE_COOKIES === "true",
  },

  features: {
    enableMSW: process.env.NEXT_PUBLIC_ENABLE_MSW === "true",
    enableDevTools: process.env.NODE_ENV === "development",
    enableMonitoring: process.env.NODE_ENV === "development",
    enableNetworkLogging: process.env.NODE_ENV === "development",
    enableVerboseLogging: process.env.ENABLE_VERBOSE_LOGGING === "true",
  },
};

// Validate and export configuration
export const config = (() => {
  try {
    const validatedConfig = configSchema.parse(rawConfig);

    if (process.env.NODE_ENV === "development") {
      console.log("✅ Configuration validated successfully:", {
        env: validatedConfig.nodeEnv,
        backend: validatedConfig.api.backendUrl,
        features: validatedConfig.features,
      });
    }

    return validatedConfig;
  } catch (error) {
    console.error("❌ Configuration validation failed:", error);
    throw new Error(
      "Invalid configuration - check environment variables. " +
        "Required: BACKEND_URL (optional, defaults to localhost:5001)"
    );
  }
})();

// Type export for use in other modules
export type Config = z.infer<typeof configSchema>;

// Environment-specific helpers
export const isDev = config.isDevelopment;
export const isProd = config.isProduction;
export const isTest = config.isTest;

// API helpers
export const apiConfig = config.api;
export const authConfig = config.auth;
export const featureFlags = config.features;
