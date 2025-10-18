import { useCallback, useEffect, useState } from "react";

type GooglePromptMoment = {
  isDismissedMoment?: () => boolean;
  isNotDisplayed?: () => boolean;
  getNotDisplayedReason?: () => string;
  isSkippedMoment?: () => boolean;
  getSkippedReason?: () => string;
};

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleIdClient = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode?: "popup" | "redirect";
    context?: "signin" | "signup" | "use";
  }) => void;
  prompt: (callback?: (moment: GooglePromptMoment) => void) => void;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleIdClient;
      };
    };
  }
}

const GOOGLE_ID_SCRIPT_ID = "google-identity-services";

export function useGoogleIdentity() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const [isScriptReady, setIsScriptReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !clientId) {
      return;
    }

    const markReadyIfAvailable = () => {
      if (window.google?.accounts?.id) {
        setIsScriptReady(true);
        return true;
      }
      return false;
    };

    if (markReadyIfAvailable()) {
      return;
    }

    const existingScript = document.getElementById(
      GOOGLE_ID_SCRIPT_ID
    ) as HTMLScriptElement | null;

    if (existingScript) {
      const handleLoad = () => {
        markReadyIfAvailable();
      };

      const handleError = () => setIsScriptReady(false);

      existingScript.addEventListener("load", handleLoad);
      existingScript.addEventListener("error", handleError);

      return () => {
        existingScript.removeEventListener("load", handleLoad);
        existingScript.removeEventListener("error", handleError);
      };
    }

    const script = document.createElement("script");
    script.id = GOOGLE_ID_SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      markReadyIfAvailable();
    };

    script.onerror = () => {
      setIsScriptReady(false);
    };

    document.head.appendChild(script);

    return () => {
      script.onload = null;
      script.onerror = null;
    };
  }, [clientId]);

  const triggerSignIn = useCallback(async (): Promise<string> => {
    if (typeof window === "undefined") {
      throw new Error("Google sign-in is only available in the browser");
    }

    if (!clientId) {
      throw new Error("Google client ID is not configured");
    }

    const googleIdClient = window.google?.accounts?.id;

    if (!googleIdClient) {
      throw new Error("Google Identity Services script is not ready");
    }

    return new Promise<string>((resolve, reject) => {
      let resolved = false;

      googleIdClient.initialize({
        client_id: clientId,
        ux_mode: "popup",
        context: "signin",
        callback: response => {
          resolved = true;
          if (response.credential) {
            resolve(response.credential);
          } else {
            reject(new Error("Google sign-in did not return a credential"));
          }
        },
      });

      googleIdClient.prompt(moment => {
        if (resolved) {
          return;
        }

        if (moment?.isDismissedMoment?.()) {
          reject(new Error("Google sign-in was dismissed"));
          return;
        }

        if (moment?.isNotDisplayed?.()) {
          const reason = moment.getNotDisplayedReason?.() ?? "unknown reason";
          reject(
            new Error(`Google sign-in could not be displayed (${reason})`)
          );
          return;
        }

        if (moment?.isSkippedMoment?.()) {
          const reason = moment.getSkippedReason?.() ?? "unknown reason";
          reject(
            new Error(`Google sign-in was skipped by the browser (${reason})`)
          );
        }
      });

      setTimeout(() => {
        if (!resolved) {
          reject(new Error("Google sign-in timed out. Please try again."));
        }
      }, 60_000);
    });
  }, [clientId]);

  const isReady = isScriptReady && !!clientId;

  return {
    isReady,
    triggerSignIn,
  };
}
