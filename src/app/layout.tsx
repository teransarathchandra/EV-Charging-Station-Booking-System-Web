import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/contexts/auth-context";
import { getCurrentUser } from "@/lib/auth-server";
import { enableQueryMonitoringDevTools } from "@/lib/react-query-monitoring";
import { MSWProvider } from "@/providers/msw-provider";
import { QueryProvider } from "@/providers/query-provider";

// Initialize network monitoring
import "@/lib/network-logger";

import "./globals.css";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  title: "EV Charging Station Management",
  description:
    "Administrative dashboard for managing EV charging stations, bookings, and user accounts",
  keywords: [
    "EV",
    "electric vehicle",
    "charging station",
    "booking",
    "management",
  ],
  authors: [{ name: "EV Management System Team" }],
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialUser = await getCurrentUser();

  // Initialize dev tools in development
  if (process.env.NODE_ENV === "development") {
    enableQueryMonitoringDevTools();
  }

  return (
    <html suppressHydrationWarning lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-background min-h-screen font-sans antialiased`}
      >
        <ThemeProvider
          disableTransitionOnChange
          enableSystem
          attribute="class"
          defaultTheme="system"
        >
          <MSWProvider>
            <QueryProvider>
              <AuthProvider initialUser={initialUser}>
                <div className="relative flex min-h-screen flex-col" id="root">
                  {children}
                </div>
                <Toaster />
              </AuthProvider>
            </QueryProvider>
          </MSWProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
