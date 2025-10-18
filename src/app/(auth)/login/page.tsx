"use client";
import { Building2, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type ComponentType, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGoogleSignIn, useLogin } from "@/hooks/use-auth";
import { useGoogleIdentity } from "@/hooks/use-google-identity";
import { useToast } from "@/hooks/use-toast";
import { getRoleWelcomeMessage } from "@/lib/auth-utils";
import { showErrorToast } from "@/lib/error-mapping";
import { cn } from "@/lib/utils";
import type { User } from "@/types/auth";

type SocialProvider = {
  id: string;
  name: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  accentClassName: string;
};
const GoogleMark = ({ className }: { className?: string }) => (
  <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
    <path
      d="M22.5 12.27c0-.74-.06-1.28-.19-1.84H12v3.34h5.86c-.12.94-.78 2.35-2.26 3.3l-.02.12 3.28 2.5.23.02c2.13-1.97 3.41-4.87 3.41-8.74Z"
      fill="#4285F4"
    />
    <path
      d="M12 22c3.09 0 5.68-1.02 7.58-2.78l-3.61-2.77c-.97.66-2.27 1.12-3.97 1.12-3.04 0-5.63-1.97-6.55-4.69l-.11.01-3.53 2.65-.05.1C2.7 19.3 6.98 22 12 22Z"
      fill="#34A853"
    />
    <path
      d="M5.45 12c0-.72.12-1.42.34-2.09l-.01-.14-3.58-2.71-.12.06C1.39 8.87 1 10.38 1 12s.39 3.13 1.08 4.88l3.66-2.77c-.22-.67-.35-1.37-.35-2.11Z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.9c2.15 0 3.59.93 4.41 1.71l3.22-3.14C17.64 2.37 15.09 1 12 1 6.98 1 2.7 3.7 1.08 7.12l3.7 2.79C5.7 7.19 8.31 5.9 12 5.9Z"
      fill="#EA4335"
    />
  </svg>
);
const MicrosoftMark = ({ className }: { className?: string }) => (
  <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
    <path d="M3 3h9v9H3V3Z" fill="#F35325" />
    <path d="M12 3h9v9h-9V3Z" fill="#81BC06" />
    <path d="M3 12h9v9H3v-9Z" fill="#05A6F0" />
    <path d="M12 12h9v9h-9v-9Z" fill="#FFBA08" />
  </svg>
);
const socialProviders: SocialProvider[] = [
  {
    id: "google",
    name: "Google",
    label: "Continue with Google",
    icon: GoogleMark,
    accentClassName:
      "bg-gradient-to-br from-[#4285F4]/15 via-[#34A853]/10 to-[#FBBC05]/20 text-[#1967D2]",
  },
  {
    id: "microsoft",
    name: "Microsoft",
    label: "Continue with Microsoft",
    icon: MicrosoftMark,
    accentClassName:
      "bg-gradient-to-br from-[#00A4EF]/12 via-[#7FBA00]/10 to-[#FFB900]/18 text-[#2F2F2F] dark:text-[#F5F5F5]",
  },
];
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const currentYear = new Date().getFullYear();
  const emailHintId = "login-email-hint";
  const passwordHintId = "login-password-hint";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const loginMutation = useLogin();
  const googleSignInMutation = useGoogleSignIn();
  const { isReady: isGoogleReady, triggerSignIn } = useGoogleIdentity();
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const googleClientConfigured = Boolean(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
  );
  const redirectUrl = searchParams.get("redirect") || "/dashboard";

  const isLoading = loginMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: "Missing Fields",
        description: "Please enter both email and password",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await loginMutation.mutateAsync({ email, password });

      const welcomeMessage = result?.user
        ? getRoleWelcomeMessage(result.user as User)
        : "Welcome back! Redirecting to dashboard...";

      toast({
        title: "Login Successful",
        description: welcomeMessage,
        variant: "success",
      });
      router.push(redirectUrl);
    } catch (error: unknown) {
      console.error("Login error:", error);
      showErrorToast(error, toast, "Login Failed");
    }
  };
  const handleGoogleSignIn = async () => {
    if (socialLoading === "google" || googleSignInMutation.isPending) {
      return;
    }

    if (!googleClientConfigured) {
      toast({
        title: "Google Sign-In Unavailable",
        description:
          "Google client configuration is missing. Please contact your administrator.",
        variant: "warning",
      });
      return;
    }

    if (!isGoogleReady) {
      toast({
        title: "Google Sign-In Still Loading",
        description: "Please wait a moment and try again.",
        variant: "info",
      });
      return;
    }

    try {
      setSocialLoading("google");
      const credential = await triggerSignIn();
      const result = await googleSignInMutation.mutateAsync({
        idToken: credential,
      });

      const welcomeMessage = result?.user
        ? getRoleWelcomeMessage(result.user as User)
        : "Welcome back! Redirecting to dashboard...";

      toast({
        title: "Login Successful",
        description: welcomeMessage,
        variant: "success",
      });
      router.push(redirectUrl);
    } catch (error: unknown) {
      const normalizedMessage =
        error instanceof Error ? error.message.toLowerCase() : "";

      if (
        normalizedMessage.includes("dismissed") ||
        normalizedMessage.includes("skipped") ||
        normalizedMessage.includes("could not be displayed")
      ) {
        toast({
          title: "Google Sign-In",
          description:
            error instanceof Error
              ? error.message
              : "Google sign-in was cancelled.",
          variant: "info",
        });
      } else if (
        normalizedMessage.includes("timed out") ||
        normalizedMessage.includes("not configured")
      ) {
        toast({
          title: "Google Sign-In",
          description:
            error instanceof Error
              ? error.message
              : "Google sign-in could not be completed.",
          variant: "warning",
        });
      } else {
        console.error("Google sign-in error:", error);
        showErrorToast(error, toast, "Google sign-in failed");
      }
    } finally {
      setSocialLoading(null);
    }
  };
  const handleProviderClick = async (providerId: string) => {
    if (providerId === "google") {
      await handleGoogleSignIn();
      return;
    }

    toast({
      title: "Not Available Yet",
      description: "Microsoft sign-in is coming soon.",
      variant: "info",
    });
  };
  const quietActionClassName = cn(
    "relative inline-flex items-center justify-center rounded-full px-3 py-1 text-sm font-medium text-muted-foreground transition-colors",
    "hover:text-foreground",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--background)]",
    "motion-reduce:transition-none"
  );
  return (
    <div className="flex flex-col gap-6">
      <div className="auth-motion-content flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="bg-primary/15 text-primary border-primary/20 dark:bg-primary/20 flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm">
              <Building2 aria-hidden="true" className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <p className="text-primary/80 dark:text-primary/70 text-xs font-semibold tracking-[0.28em] uppercase">
                ChargeHere
              </p>
              <p className="text-muted-foreground text-sm">
                Charge operations, orchestrated.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <h1 className="text-foreground text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Welcome back
        </h1>
      </div>
      <div className="auth-motion-content--delayed space-y-5">
        <form noValidate className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="email">Email</Label>
              <span className="text-muted-foreground text-xs" id={emailHintId}>
                Workspace or admin email
              </span>
            </div>
            <Input
              required
              aria-describedby={emailHintId}
              disabled={isLoading}
              id="email"
              placeholder="admin@evcharging.com"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <span
                className="text-muted-foreground text-xs"
                id={passwordHintId}
              >
                Minimum 8 characters
              </span>
            </div>
            <div className="relative">
              <Input
                required
                aria-describedby={passwordHintId}
                disabled={isLoading}
                id="password"
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <Button
                aria-controls="password"
                aria-pressed={showPassword}
                className="text-muted-foreground focus-visible:ring-primary/60 absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-offset-0"
                disabled={isLoading}
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                <span className="sr-only">
                  {showPassword ? "Hide password" : "Show password"}
                </span>
              </Button>
            </div>
          </div>
          <div className="space-y-3 pt-1">
            <Button
              aria-busy={isLoading}
              className="from-primary via-primary/90 relative w-full overflow-hidden rounded-md bg-gradient-to-br to-indigo-500 text-white shadow-[0_18px_35px_-18px_rgba(99,102,241,0.9)] transition-all hover:-translate-y-[1.5px] hover:shadow-[0_24px_50px_-20px_rgba(99,102,241,0.85)] active:translate-y-[1px] active:shadow-[0_16px_32px_-22px_rgba(67,56,202,0.8)] disabled:translate-y-0 disabled:shadow-[0_12px_28px_-22px_rgba(99,102,241,0.55)] motion-reduce:translate-y-0 motion-reduce:hover:shadow-[0_18px_35px_-18px_rgba(99,102,241,0.9)] dark:from-indigo-400 dark:via-indigo-500/85 dark:to-violet-500"
              disabled={isLoading}
              size="lg"
              type="submit"
            >
              {isLoading ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="mr-2 h-4 w-4 animate-spin"
                  />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-muted-foreground text-center text-sm">
                  Or continue with
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {socialProviders.map(provider => {
                    const Icon = provider.icon;
                    const isGoogleProvider = provider.id === "google";
                    const isProviderLoading =
                      socialLoading === provider.id ||
                      (isGoogleProvider && googleSignInMutation.isPending);
                    const disabled = isProviderLoading;
                    return (
                      <Button
                        aria-busy={isProviderLoading}
                        aria-label={provider.label}
                        className="text-foreground h-12 w-full rounded-md border border-white/60 bg-white/70 px-4 text-sm font-medium shadow-[0_12px_28px_-22px_rgba(15,23,42,0.42)] transition-all hover:-translate-y-[1px] hover:border-white/70 hover:bg-white/90 hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.55)] active:translate-y-[1px] active:shadow-[0_14px_30px_-26px_rgba(15,23,42,0.5)] motion-reduce:translate-y-0 dark:border-white/10 dark:bg-slate-900/50 dark:hover:bg-slate-900/70"
                        disabled={disabled}
                        key={provider.id}
                        size="lg"
                        type="button"
                        variant="outline"
                        onClick={() => handleProviderClick(provider.id)}
                      >
                        <span
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-full border border-black/10 shadow-sm dark:border-white/10",
                            provider.accentClassName
                          )}
                        >
                          {isProviderLoading ? (
                            <Loader2
                              aria-hidden="true"
                              className="h-4 w-4 animate-spin"
                            />
                          ) : (
                            <Icon className="h-5 w-5" />
                          )}
                        </span>
                        <span className="text-sm font-semibold">
                          {isProviderLoading ? "Connecting..." : provider.name}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-col items-center justify-center gap-2 pt-2 text-center sm:flex-row sm:gap-4">
                <Link
                  prefetch
                  className={quietActionClassName}
                  href="/forgot-password"
                >
                  Forgot password?
                </Link>
                <Link
                  prefetch
                  className={quietActionClassName}
                  href="/register"
                >
                  Create account
                </Link>
              </div>
            </div>
          </div>
        </form>
      </div>
      <div className="auth-motion-content--delayed text-muted-foreground flex flex-col items-center gap-1.5 text-center text-xs">
        <p>
          By continuing, you agree to our{" "}
          <Link
            className="underline decoration-dotted underline-offset-4"
            href="/terms"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            className="underline decoration-dotted underline-offset-4"
            href="/privacy"
          >
            Privacy Policy
          </Link>
          .
        </p>
        <p>© {currentYear} ChargeHere Energy Intelligence</p>
      </div>
    </div>
  );
}
