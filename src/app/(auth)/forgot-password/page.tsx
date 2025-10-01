"use client";
import { Building2, Mail, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { cn } from "@/lib/utils";
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const { toast } = useToast();
  const quietActionClassName = cn(
    "relative inline-flex items-center justify-center rounded-full px-3 py-1 text-sm font-medium text-muted-foreground transition-colors",
    "hover:text-foreground",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--background)]",
    "motion-reduce:transition-none"
  );
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email) {
      toast({
        title: "Email required",
        description: "Please provide the email associated with your account.",
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch(
        FRONTEND_API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ email }),
        }
      );
      if (response.ok) {
        setRequestSent(true);
        toast({
          title: "Reset link sent",
          description:
            "Check your inbox for instructions to reset your password.",
          variant: "success",
        });
      } else {
        const data = await response.json().catch(() => null);
        toast({
          title: "Request failed",
          description:
            data?.error ||
            "We couldn't process your request. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      toast({
        title: "Network error",
        description: "We couldn't reach the server. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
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
                We will help you get back into your account.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <h1 className="text-foreground text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Forgot password
        </h1>
        <p className="text-muted-foreground text-sm">
          Enter your email and we will send a secure link to reset your
          password.
        </p>
      </div>
      <div className="auth-motion-content--delayed space-y-5">
        <form noValidate className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              required
              autoComplete="email"
              disabled={isSubmitting}
              id="email"
              placeholder="you@chargehere.io"
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
            />
          </div>
          <Button
            aria-busy={isSubmitting}
            className="from-primary via-primary/90 relative w-full overflow-hidden rounded-md bg-gradient-to-br to-indigo-500 text-white shadow-[0_18px_35px_-18px_rgba(99,102,241,0.9)] transition-all hover:-translate-y-[1.5px] hover:shadow-[0_24px_50px_-20px_rgba(99,102,241,0.85)] active:translate-y-[1px] active:shadow-[0_16px_32px_-22px_rgba(67,56,202,0.8)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:shadow-[0_12px_28px_-22px_rgba(99,102,241,0.35)] motion-reduce:translate-y-0 motion-reduce:hover:shadow-[0_18px_35px_-18px_rgba(99,102,241,0.9)] dark:from-indigo-400 dark:via-indigo-500/85 dark:to-violet-500"
            disabled={isSubmitting}
            size="lg"
            type="submit"
          >
            {isSubmitting ? (
              <>
                <RefreshCcw
                  aria-hidden="true"
                  className="mr-2 h-4 w-4 animate-spin"
                />
                Sending link...
              </>
            ) : (
              "Send reset link"
            )}
          </Button>
          {requestSent ? (
            <div className="bg-muted/60 text-muted-foreground flex items-center gap-3 rounded-lg px-4 py-3 text-sm">
              <Mail aria-hidden="true" className="h-4 w-4" />
              <span>
                A reset email was sent to{" "}
                <span className="text-foreground font-medium">{email}</span>.
                Follow the instructions to set a new password.
              </span>
            </div>
          ) : null}
          <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 pt-2 text-center text-sm sm:flex-row sm:gap-4">
            <span>Remembered your password?</span>
            <Link className={quietActionClassName} href="/login">
              Return to sign in
            </Link>
          </div>
        </form>
      </div>
      <div className="auth-motion-content--delayed text-muted-foreground flex flex-col items-center gap-1.5 text-center text-xs">
        <p>
          Need help?{" "}
          <Link
            className="underline decoration-dotted underline-offset-4"
            href="mailto:support@chargehere.io"
          >
            Contact support
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
