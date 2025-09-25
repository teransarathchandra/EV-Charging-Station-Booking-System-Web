"use client";

import { useEffect, useState } from "react";

import { PageLoading } from "@/components/layout/page-loading";

export function MSWProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Only start MSW in development and in the browser
    if (
      process.env.NODE_ENV === "development" &&
      typeof window !== "undefined"
    ) {
      // Dynamically import MSW to avoid server-side execution
      import("@/mocks/browser")
        .then(({ worker }) => {
          worker
            .start({
              onUnhandledRequest: "warn",
            })
            .then(() => setIsReady(true))
            .catch(error => {
              console.error("[MSW] Failed to start service worker:", error);
              // Continue without MSW if it fails
              setIsReady(true);
            });
        })
        .catch(error => {
          console.error("[MSW] Failed to import MSW:", error);
          setIsReady(true);
        });
    } else {
      setIsReady(true);
    }
  }, []);

  if (!isReady) {
    return (
      <PageLoading
        description="Starting the mock service worker so development data stays consistent."
        label="Preparing development environment"
      />
    );
  }

  return <>{children}</>;
}
