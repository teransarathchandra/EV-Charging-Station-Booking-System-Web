"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import type { ErrorInfo, ReactNode } from "react";
import { Component } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class MapErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Map Error Boundary caught an error:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
    // Force a page reload to reinitialize the map
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex h-[350px] w-full items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="bg-destructive/10 mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full">
                <AlertTriangle className="text-destructive h-6 w-6" />
              </div>
              <CardTitle>Map Failed to Load</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              <p className="text-muted-foreground text-sm">
                There was an error loading the Google Maps component. This might
                be due to:
              </p>
              <ul className="text-muted-foreground text-left text-sm">
                <li>• Network connectivity issues</li>
                <li>• Invalid API key configuration</li>
                <li>• Google Maps service unavailability</li>
              </ul>
              <Button className="w-full" onClick={this.handleRetry}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Retry Loading Map
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Loading skeleton for map components
 */
export function MapLoadingSkeleton() {
  return (
    <div className="bg-muted flex h-[350px] w-full animate-pulse items-center justify-center rounded-lg">
      <div className="text-center">
        <div className="border-primary mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"></div>
        <p className="text-muted-foreground text-sm">Loading map...</p>
      </div>
    </div>
  );
}

/**
 * Error fallback for map loading failures
 */
export function MapErrorFallback({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="border-muted flex h-[350px] w-full items-center justify-center rounded-lg border-2 border-dashed">
      <div className="text-center">
        <AlertTriangle className="text-muted-foreground mx-auto mb-2 h-8 w-8" />
        <p className="mb-2 text-sm font-medium">Map unavailable</p>
        <p className="text-muted-foreground mb-4 text-xs">
          You can still enter coordinates manually
        </p>
        {onRetry && (
          <Button size="sm" variant="outline" onClick={onRetry}>
            <RefreshCw className="mr-2 h-3 w-3" />
            Retry
          </Button>
        )}
      </div>
    </div>
  );
}
