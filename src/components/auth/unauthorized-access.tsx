"use client";

import { AlertTriangle, ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface UnauthorizedAccessProps {
  title?: string;
  message?: string;
  showBackButton?: boolean;
  autoRedirect?: boolean;
  redirectDelay?: number;
}

/**
 * Component to display when user doesn't have permission to access a resource
 */
export function UnauthorizedAccess({
  title = "Access Denied",
  message = "You don't have permission to access this resource.",
  showBackButton = true,
  autoRedirect = false,
  redirectDelay = 3000,
}: UnauthorizedAccessProps) {
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  useEffect(() => {
    // Show toast notification if redirected due to unauthorized access
    if (error === "unauthorized") {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access that page.",
        variant: "destructive",
      });
    }

    // Auto redirect to dashboard after delay
    if (autoRedirect) {
      const timer = setTimeout(() => {
        router.push("/dashboard");
      }, redirectDelay);

      return () => clearTimeout(timer);
    }

    // Return cleanup function for consistency
    return () => {};
  }, [error, autoRedirect, redirectDelay, router, toast]);

  const handleGoBack = () => {
    // Try to go back, fallback to dashboard if no history
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="bg-destructive/10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <AlertTriangle className="text-destructive h-8 w-8" />
          </div>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription className="text-base">{message}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col space-y-2">
            {showBackButton && (
              <Button variant="outline" onClick={handleGoBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Go Back
              </Button>
            )}
            <Link href="/dashboard">
              <Button className="w-full">
                <Home className="mr-2 h-4 w-4" />
                Return to Dashboard
              </Button>
            </Link>
          </div>
          <div className="text-center">
            <p className="text-muted-foreground text-sm">
              If you believe this is an error, please contact your
              administrator.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
