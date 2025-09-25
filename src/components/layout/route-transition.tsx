"use client";

import { usePathname } from "next/navigation";
import * as React from "react";

import { cn } from "@/lib/utils";

interface RouteTransitionProps {
  className?: string;
  children: React.ReactNode;
}

const ROUTE_ANIMATION_TIMEOUT = 360;

export function RouteTransition({ className, children }: RouteTransitionProps) {
  const pathname = usePathname();
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    node.classList.remove("route-transition--active");
    void node.offsetWidth;
    node.classList.add("route-transition--active");

    const timer = window.setTimeout(() => {
      node.classList.remove("route-transition--active");
    }, ROUTE_ANIMATION_TIMEOUT);

    return () => {
      window.clearTimeout(timer);
      node.classList.remove("route-transition--active");
    };
  }, [pathname]);

  return (
    <div className={cn("route-transition", className)} ref={containerRef}>
      {children}
    </div>
  );
}

type SectionTransitionProps = React.HTMLAttributes<HTMLDivElement>;

const SECTION_ANIMATION_TIMEOUT = 260;

export function SectionTransition({
  className,
  children,
  ...props
}: SectionTransitionProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    node.classList.add("section-transition--active");

    const timer = window.setTimeout(() => {
      node.classList.remove("section-transition--active");
    }, SECTION_ANIMATION_TIMEOUT);

    return () => {
      window.clearTimeout(timer);
      node.classList.remove("section-transition--active");
    };
  }, []);

  return (
    <div
      className={cn("section-transition", className)}
      ref={containerRef}
      {...props}
    >
      {children}
    </div>
  );
}
