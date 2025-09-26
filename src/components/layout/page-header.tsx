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
        "relative overflow-hidden rounded-3xl border border-white/40 bg-gradient-to-tr from-white/90 via-white/70 to-white/40 px-6 py-6 shadow-[0_20px_60px_-40px_rgba(79,70,229,0.5)] backdrop-blur-md md:px-8 md:py-8 dark:border-white/10 dark:from-slate-950/80 dark:via-slate-950/60 dark:to-slate-900/40",
        className
      )}
    >
      <span className="pointer-events-none absolute top-1/2 -left-24 h-56 w-56 -translate-y-1/2 rounded-full bg-indigo-500/15 blur-3xl" />
      <span className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/20" />
      <span className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-white/30 blur-3xl dark:bg-slate-950/50" />
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav
          aria-label="Breadcrumb"
          className="relative flex items-center text-xs font-medium tracking-wider text-[color:var(--foreground-subtle)] uppercase"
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
      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <PageTitle>{title}</PageTitle>
          {description && (
            <BodyText className="max-w-2xl">{description}</BodyText>
          )}
        </div>

        {/* Action Area */}
        {children && (
          <div className="md:backdrop-blur-0 flex flex-col gap-2 rounded-2xl bg-white/50 p-3 shadow-sm backdrop-blur-sm md:flex-row md:items-center md:gap-3 md:bg-transparent md:p-0 md:shadow-none">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
