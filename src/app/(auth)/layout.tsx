import { SectionTransition } from "@/components/layout/route-transition";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="from-background to-muted/20 flex min-h-screen items-center justify-center bg-gradient-to-br">
      <SectionTransition className="w-full max-w-md p-6">
        {children}
      </SectionTransition>
    </div>
  );
}
