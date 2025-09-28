"use client";
import { useEffect, useState } from "react";

import { PageLoading } from "@/components/layout/page-loading";
export function MSWProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    const enableMSW = process.env.NEXT_PUBLIC_ENABLE_MSW === "true";
    if (
      process.env.NODE_ENV === "development" &&
      typeof window !== "undefined" &&
      enableMSW
    ) {
      import("@/mocks/browser")
        .then(({ worker }) => {
          worker
            .start({
              onUnhandledRequest: "warn",
            })
            .then(() => {
              setIsReady(true);
            })
            .catch(() => {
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
