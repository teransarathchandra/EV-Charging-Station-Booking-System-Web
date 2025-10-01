"use client";
import { useEffect, useState } from "react";

import { PageLoading } from "@/components/layout/page-loading";
import { featureFlags, isDev } from "@/lib/config";

export function MSWProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    if (isDev && typeof window !== "undefined" && featureFlags.enableMSW) {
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
