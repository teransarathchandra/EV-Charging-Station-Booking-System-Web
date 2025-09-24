import { AppHeader, AppSidebar } from "@/components/layout/app-navigation";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="bg-background relative flex min-h-screen flex-col">
      <AppHeader />
      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto max-w-screen-2xl px-6 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
