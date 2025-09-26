import { AppHeader, AppSidebar } from "@/components/layout/app-navigation";
import { RouteTransition } from "@/components/layout/route-transition";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="bg-background relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-200/40 via-transparent to-sky-200/40 dark:from-indigo-950/60 dark:via-slate-950/30 dark:to-slate-900/60" />
        <div className="absolute top-1/3 -right-32 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-500/20" />
        <div className="absolute bottom-0 -left-40 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/20" />
      </div>
      <AppHeader />
      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto">
          <RouteTransition className="container mx-auto max-w-screen-2xl px-6 py-8">
            {children}
          </RouteTransition>
        </main>
      </div>
    </div>
  );
}
