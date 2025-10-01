/**
 * Feature-scoped auth status indicator
 * Non-invasive component that can be added to layouts where needed
 */
"use client";

import { Shield, Clock, AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/auth-context";
import { getSessionExpiryMessage } from "@/lib/auth-utils";

interface AuthStatusIndicatorProps {
  className?: string;
  showFullStatus?: boolean;
}

export function AuthStatusIndicator({
  className = "",
  showFullStatus = false,
}: AuthStatusIndicatorProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [sessionWarning, setSessionWarning] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isAuthenticated) return;

    // Check session expiry warning (simplified example)
    const checkSessionExpiry = () => {
      // In a real implementation, you'd get this from the JWT token
      // For now, we'll simulate a session check
      const mockExpiryTime = Date.now() / 1000 + 24 * 60 * 60; // 24 hours from now
      const warning = getSessionExpiryMessage(mockExpiryTime);
      setSessionWarning(warning);
    };

    checkSessionExpiry();

    // Check every minute
    const interval = setInterval(checkSessionExpiry, 60000);
    return () => clearInterval(interval);
  }, [user, isAuthenticated]);

  if (isLoading) {
    return (
      <Badge className={className} variant="secondary">
        <Clock className="mr-1 h-3 w-3" />
        Checking...
      </Badge>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Badge className={className} variant="destructive">
        <AlertTriangle className="mr-1 h-3 w-3" />
        Not authenticated
      </Badge>
    );
  }

  if (sessionWarning) {
    return (
      <Badge className={className} variant="warning">
        <AlertTriangle className="mr-1 h-3 w-3" />
        {showFullStatus ? sessionWarning : "Session expiring"}
      </Badge>
    );
  }

  return (
    <Badge className={className} variant="default">
      <Shield className="mr-1 h-3 w-3" />
      {showFullStatus ? `Authenticated as ${user.role}` : "Authenticated"}
    </Badge>
  );
}
