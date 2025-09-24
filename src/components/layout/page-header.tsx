import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-4 border-b pb-8", className)}>
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="text-muted-foreground flex items-center text-sm">
          <ol className="flex items-center gap-2">
            {breadcrumbs.map((item, index) => (
              <Fragment key={index}>
                <li className="flex items-center">
                  {item.href ? (
                    <Link
                      className="hover:text-foreground font-medium transition-colors"
                      href={item.href}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-foreground font-medium">
                      {item.label}
                    </span>
                  )}
                </li>
                {index < breadcrumbs.length - 1 && (
                  <ChevronRight className="h-4 w-4 flex-shrink-0" />
                )}
              </Fragment>
            ))}
          </ol>
        </nav>
      )}

      {/* Header Content */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-foreground text-3xl font-bold tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Action Area */}
        {children && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
