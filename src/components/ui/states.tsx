import { CircleAlert, Inbox, Loader2 } from "lucide-react";
import { type AriaRole, type HTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type Orientation = "vertical" | "horizontal";

type TitleTag = "h2" | "h3" | "h4" | "p";

interface BaseStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  orientation?: Orientation;
  titleTag?: TitleTag;
}

interface FeedbackStateProps extends BaseStateProps {
  role?: AriaRole;
  ariaLive?: "off" | "polite" | "assertive";
  ariaBusy?: boolean;
  variant: "loading" | "error" | "empty";
}

const variantTokens = {
  loading: {
    surface:
      "bg-[color:var(--state-surface)] border-[color:var(--state-border)] text-[color:var(--state-foreground)]",
    iconColor: "text-[color:var(--state-loading-icon)]",
    descriptionColor: "text-[color:var(--state-muted)]",
  },
  error: {
    surface:
      "bg-[color:var(--state-error-surface)] border-[color:var(--state-error-border)] text-[color:var(--state-error-foreground)]",
    iconColor: "text-[color:var(--state-error-icon)]",
    descriptionColor: "text-[color:var(--state-error-foreground)] opacity-80",
  },
  empty: {
    surface:
      "bg-[color:var(--state-empty-surface)] border-[color:var(--state-empty-border)] text-[color:var(--state-empty-foreground)]",
    iconColor: "text-[color:var(--state-empty-icon)]",
    descriptionColor: "text-[color:var(--state-muted)]",
  },
} satisfies Record<FeedbackStateProps["variant"], Record<string, string>>;

function FeedbackStateShell({
  title,
  description,
  action,
  icon,
  orientation = "vertical",
  titleTag: TitleTag = "h3",
  className,
  children,
  role,
  ariaLive,
  ariaBusy,
  variant,
  ...rest
}: FeedbackStateProps) {
  const orientationClasses =
    orientation === "horizontal"
      ? "sm:flex-row sm:items-center sm:gap-6 sm:text-left"
      : "text-center";

  const TitleComponent = TitleTag;

  const { surface, iconColor, descriptionColor } = variantTokens[variant];

  return (
    <div
      aria-busy={ariaBusy}
      aria-live={ariaLive}
      data-variant={variant}
      role={role}
      className={cn(
        "flex w-full max-w-xl flex-col items-center gap-4 rounded-xl border px-8 py-10 shadow-sm transition-colors duration-[var(--motion-duration-base)] ease-[var(--motion-ease-standard)]",
        orientationClasses,
        surface,
        className
      )}
      {...rest}
    >
      {icon ? (
        <div aria-hidden className={cn("text-xl", iconColor)}>
          {icon}
        </div>
      ) : null}

      <TitleComponent className="text-lg leading-tight font-semibold text-balance">
        {title}
      </TitleComponent>

      {description ? (
        <p className={cn("text-base leading-relaxed", descriptionColor)}>
          {description}
        </p>
      ) : null}

      {action ? <div className="mt-2 flex gap-3">{action}</div> : null}

      {children}
    </div>
  );
}

export interface LoadingStateProps extends Omit<BaseStateProps, "title"> {
  title?: string;
}

export function LoadingState({
  title = "Loading data",
  description = "We're getting everything ready for you.",
  action,
  icon,
  orientation,
  titleTag,
  className,
  children,
  role,
  ...props
}: LoadingStateProps) {
  const iconNode = icon ?? (
    <Loader2
      aria-hidden
      role="presentation"
      className={cn(
        "state-loading-spinner h-6 w-6 text-[color:var(--state-loading-icon)]",
        "motion-safe:animate-spin"
      )}
    />
  );

  const resolvedOrientation = orientation ?? "vertical";
  const resolvedTitleTag = titleTag ?? "h3";

  return (
    <FeedbackStateShell
      ariaBusy
      action={action}
      ariaLive="polite"
      className={className}
      description={description}
      icon={iconNode}
      orientation={resolvedOrientation}
      role={role ?? "status"}
      title={title}
      titleTag={resolvedTitleTag}
      variant="loading"
      {...props}
    >
      {children}
    </FeedbackStateShell>
  );
}

export interface ErrorStateProps extends Omit<BaseStateProps, "title"> {
  title?: string;
  retryAction?: ReactNode;
  critical?: boolean;
}

export function ErrorState({
  title = "Something went wrong",
  description = "Try again in a moment or contact support if the issue persists.",
  action,
  retryAction,
  icon,
  orientation,
  titleTag,
  className,
  children,
  critical,
  role,
  ...props
}: ErrorStateProps) {
  const iconNode = icon ?? (
    <CircleAlert
      aria-hidden
      className="h-6 w-6 text-[color:var(--state-error-icon)]"
      role="presentation"
    />
  );

  const resolvedOrientation = orientation ?? "vertical";
  const resolvedTitleTag = titleTag ?? "h3";

  return (
    <FeedbackStateShell
      action={action ?? retryAction}
      ariaLive={critical ? "assertive" : "polite"}
      className={className}
      description={description}
      icon={iconNode}
      orientation={resolvedOrientation}
      role={role ?? "alert"}
      title={title}
      titleTag={resolvedTitleTag}
      variant="error"
      {...props}
    >
      {children}
    </FeedbackStateShell>
  );
}

export interface EmptyStateProps extends Omit<BaseStateProps, "title"> {
  title?: string;
}

export function EmptyState({
  title = "Nothing to show yet",
  description = "Add new data or adjust your filters to get started.",
  action,
  icon,
  orientation,
  titleTag,
  className,
  children,
  role,
  ...props
}: EmptyStateProps) {
  const iconNode = icon ?? (
    <Inbox
      aria-hidden
      className="h-6 w-6 text-[color:var(--state-empty-icon)]"
      role="presentation"
    />
  );

  const resolvedOrientation = orientation ?? "vertical";
  const resolvedTitleTag = titleTag ?? "h3";

  return (
    <FeedbackStateShell
      action={action}
      ariaLive="polite"
      className={className}
      description={description}
      icon={iconNode}
      orientation={resolvedOrientation}
      role={role ?? "status"}
      title={title}
      titleTag={resolvedTitleTag}
      variant="empty"
      {...props}
    >
      {children}
    </FeedbackStateShell>
  );
}
