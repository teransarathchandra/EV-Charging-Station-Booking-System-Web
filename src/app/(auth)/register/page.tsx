"use client";
import { Building2, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { FRONTEND_API_ENDPOINTS } from "@/lib/api/config";
import { cn } from "@/lib/utils";
export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const quietActionClassName = cn(
    "relative inline-flex items-center justify-center rounded-full px-3 py-1 text-sm font-medium text-muted-foreground transition-colors",
    "hover:text-foreground",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--background)]",
    "motion-reduce:transition-none"
  );
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firstName || !lastName || !email || !password) {
      toast({
        title: "Missing information",
        description: "Please complete all required fields before continuing.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(FRONTEND_API_ENDPOINTS.AUTH.REGISTER, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
        }),
      });
      if (response.ok) {
        toast({
          title: "Account created",
          description: "You can now sign in with your new credentials.",
          variant: "success",
        });
        router.push("/login");
      } else {
        const data = await response.json().catch(() => null);
        toast({
          title: "Sign up failed",
          description:
            data?.error || "Something went wrong while creating your account.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Sign up error:", error);
      toast({
        title: "Network error",
        description: "We couldn't reach the server. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex flex-col gap-10">
      <div className="auth-motion-content flex flex-col gap-6">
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
                Create your access to the ChargeHere platform.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <h1 className="text-foreground text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Create your account
        </h1>
      </div>
      <div className="auth-motion-content--delayed space-y-8">
        <form noValidate className="grid gap-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                required
                autoComplete="given-name"
                disabled={isLoading}
                id="firstName"
                name="firstName"
                placeholder="Alex"
                value={firstName}
                onChange={event => setFirstName(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                required
                autoComplete="family-name"
                disabled={isLoading}
                id="lastName"
                name="lastName"
                placeholder="Morgan"
                value={lastName}
                onChange={event => setLastName(event.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              required
              autoComplete="email"
              disabled={isLoading}
              id="email"
              name="email"
              placeholder="alex@chargehere.io"
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                required
                autoComplete="new-password"
                disabled={isLoading}
                id="password"
                name="password"
                placeholder="Create a password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={event => setPassword(event.target.value)}
              />
              <Button
                aria-controls="password"
                aria-pressed={showPassword}
                className="text-muted-foreground focus-visible:ring-primary/60 absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-offset-0"
                disabled={isLoading}
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => setShowPassword(previous => !previous)}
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
            <p className="text-muted-foreground text-xs">
              Use at least 8 characters, combining letters and numbers.
            </p>
          </div>
          <Button
            aria-busy={isLoading}
            className="from-primary via-primary/90 relative w-full overflow-hidden rounded-md bg-gradient-to-br to-indigo-500 text-white shadow-[0_18px_35px_-18px_rgba(99,102,241,0.9)] transition-all hover:-translate-y-[1.5px] hover:shadow-[0_24px_50px_-20px_rgba(99,102,241,0.85)] active:translate-y-[1px] active:shadow-[0_16px_32px_-22px_rgba(67,56,202,0.8)] disabled:translate-y-0 disabled:shadow-[0_12px_28px_-22px_rgga(99,102,241,0.55)] motion-reduce:translate-y-0 motion-reduce:hover:shadow-[0_18px_35px_-18px_rgba(99,102,241,0.9)] dark:from-indigo-400 dark:via-indigo-500/85 dark:to-violet-500"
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
                Creating account...
              </>
            ) : (
              "Sign Up"
            )}
          </Button>
          <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 text-center text-sm sm:flex-row sm:gap-4">
            <span>Already have an account?</span>
            <Link className={quietActionClassName} href="/login">
              Return to sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
