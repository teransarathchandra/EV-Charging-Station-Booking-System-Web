import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { PageTitle, BodyText } from "@/components/ui";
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
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-[color:var(--border-subtle)] pb-6 md:gap-5 md:pb-8",
        className
      )}
    >
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav
          aria-label="Breadcrumb"
          className="flex items-center text-xs font-medium tracking-wider text-[color:var(--foreground-subtle)] uppercase"
        >
          <ol className="flex items-center gap-2">
            {breadcrumbs.map((item, index) => (
              <Fragment key={index}>
                <li className="flex items-center">
                  {item.href ? (
                    <Link
                      className="text-link transition-colors"
                      href={item.href}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-[color:var(--foreground-muted)]">
                      {item.label}
                    </span>
                  )}
                </li>
                {index < breadcrumbs.length - 1 && (
                  <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-[color:var(--border)]" />
                )}
              </Fragment>
            ))}
          </ol>
        </nav>
      )}

      {/* Header Content */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <PageTitle>{title}</PageTitle>
          {description && (
            <BodyText className="max-w-2xl">{description}</BodyText>
          )}
        </div>

        {/* Action Area */}
        {children && (
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
