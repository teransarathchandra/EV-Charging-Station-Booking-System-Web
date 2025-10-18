import { useCallback, useEffect, useRef, useState } from "react";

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
    callback?: (response: GoogleCredentialResponse) => void;
    ux_mode?: "popup" | "redirect";
    context?: "signin" | "signup" | "use";
  }) => void;
  prompt: (callback?: (moment: GooglePromptMoment) => void) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      text?: "signin_with" | "signup_with" | "continue_with" | "signin";
      shape?: "rectangular" | "pill" | "circle" | "square";
      width?: number;
    }
  ) => void;
};

type GoogleTokenClient = {
  requestAccessToken: (config?: { prompt?: string }) => void;
  callback?: (response: GoogleCredentialResponse) => void;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleIdClient;
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleCredentialResponse) => void;
            prompt?: "consent" | "select_account" | "";
          }) => GoogleTokenClient;
          initCodeClient: (config: {
            client_id: string;
            scope: string;
            ux_mode?: "popup" | "redirect";
            callback: (response: GoogleCredentialResponse) => void;
            prompt?: "consent" | "select_account" | "";
          }) => {
            requestCode: () => void;
          };
        };
      };
    };
  }
}

const GOOGLE_ID_SCRIPT_ID = "google-identity-services";

export function useGoogleIdentity() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const [isScriptReady, setIsScriptReady] = useState(false);
  const callbackRef = useRef<((credential: string) => void) | null>(null);
  const rejectRef = useRef<((error: Error) => void) | null>(null);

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

      // Store callbacks in refs
      callbackRef.current = resolve;
      rejectRef.current = reject;

      // Initialize Google Identity Services with select_account prompt
      googleIdClient.initialize({
        client_id: clientId,
        callback: response => {
          if (resolved) return;
          resolved = true;

          if (response.credential) {
            resolve(response.credential);
          } else {
            reject(new Error("Google sign-in did not return a credential"));
          }
        },
      });

      // Create a temporary hidden button and click it to trigger the popup
      const tempDiv = document.createElement("div");
      tempDiv.style.position = "absolute";
      tempDiv.style.left = "-9999px";
      tempDiv.style.top = "-9999px";
      document.body.appendChild(tempDiv);

      try {
        // Render the Google button
        googleIdClient.renderButton(tempDiv, {
          theme: "outline",
          size: "large",
        });

        // Wait a tick for button to render, then click it
        setTimeout(() => {
          const googleButton =
            tempDiv.querySelector<HTMLDivElement>("div[role='button']");
          if (googleButton) {
            googleButton.click();
          } else {
            // Fallback to prompt if button doesn't render
            googleIdClient.prompt();
          }

          // Clean up temp div after a delay
          setTimeout(() => {
            document.body.removeChild(tempDiv);
          }, 1000);
        }, 100);
      } catch (error) {
        document.body.removeChild(tempDiv);
        if (!resolved) {
          resolved = true;
          reject(
            error instanceof Error
              ? error
              : new Error("Failed to trigger Google sign-in")
          );
        }
      }

      // Set timeout
      const timeoutId = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          reject(new Error("Google sign-in timed out. Please try again."));
        }
      }, 60_000);

      // Store timeout ID for cleanup
      return () => clearTimeout(timeoutId);
    });
  }, [clientId]);

  const isReady = isScriptReady && !!clientId;

  return {
    isReady,
    triggerSignIn,
  };
}
