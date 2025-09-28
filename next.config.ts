import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    BACKEND_URL: process.env.BACKEND_URL,
    AUTH_COOKIE_NAME: process.env.AUTH_COOKIE_NAME,
    AUTH_COOKIE_MAX_AGE: process.env.AUTH_COOKIE_MAX_AGE,
    AUTH_SECURE_COOKIES: process.env.AUTH_SECURE_COOKIES,
    AUTH_AUTO_LOGIN_ON_REGISTER: process.env.AUTH_AUTO_LOGIN_ON_REGISTER,
  },
};

export default nextConfig;
