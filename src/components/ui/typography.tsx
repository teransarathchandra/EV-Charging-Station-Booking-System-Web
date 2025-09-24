import { cn } from "@/lib/utils";

// Simple typography components with proper semantic HTML
export function PageTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return <h1 className={cn("text-page-title", className)} {...props} />;
}

export function SectionTitle({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  return <h2 className={cn("text-section-title", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 className={cn("text-card-title", className)} {...props} />;
}

export function Subtitle({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-subtitle", className)} {...props} />;
}

export function BodyText({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-body", className)} {...props} />;
}

export function BodySmall({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-body-sm", className)} {...props} />;
}

export function Caption({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("text-caption", className)} {...props} />;
}

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={cn("text-label", className)} {...props} />;
}

export function InlineCode({
  className,
  ...props
}: React.ComponentProps<"code">) {
  return <code className={cn("text-code", className)} {...props} />;
}

// Link component with proper typography
interface LinkProps extends React.ComponentProps<"a"> {
  variant?: "default" | "subtle" | "muted";
}

export function Link({ variant = "default", className, ...props }: LinkProps) {
  const variantClasses = {
    default: "text-link",
    subtle: "text-link text-muted hover:text-foreground",
    muted:
      "text-muted-foreground hover:text-foreground text-decoration-none hover:underline",
  };

  return <a className={cn(variantClasses[variant], className)} {...props} />;
}

// Empty state text components
export function EmptyStateTitle({
  className,
  ...props
}: React.ComponentProps<"h3">) {
  return <h3 className={cn("text-empty-state-title", className)} {...props} />;
}

export function EmptyStateDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p className={cn("text-empty-state-description", className)} {...props} />
  );
}

// Prose wrapper for content-heavy text
export function Prose({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("text-prose", className)} {...props} />;
}

// Text color utilities as components
export function MutedText({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return <span className={cn("text-muted", className)} {...props} />;
}

export function SubtleText({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return <span className={cn("text-subtle", className)} {...props} />;
}

export function SuccessText({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return <span className={cn("text-success", className)} {...props} />;
}

export function WarningText({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return <span className={cn("text-warning", className)} {...props} />;
}

export function DangerText({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return <span className={cn("text-danger", className)} {...props} />;
}
