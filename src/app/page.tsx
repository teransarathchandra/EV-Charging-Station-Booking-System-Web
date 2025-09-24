import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="text-center">
        <div className="mb-8">
          <Badge className="mb-4" variant="secondary">
            EV Management System
          </Badge>
          <h1 className="text-foreground text-4xl font-bold tracking-tight">
            EV Charging Station Management
          </h1>
          <p className="text-muted-foreground mt-6 text-lg leading-8">
            Administrative dashboard for managing EV charging stations,
            bookings, and user accounts.
          </p>
        </div>

        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Ready to Get Started?</CardTitle>
            <CardDescription>
              Access the management dashboard to begin managing your EV charging
              network.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button asChild className="flex-1">
              <a href="/login">Login</a>
            </Button>
            <Button asChild className="flex-1" variant="outline">
              <a href="/dashboard">Dashboard</a>
            </Button>
          </CardContent>
        </Card>

        <div className="text-muted-foreground mt-8 text-sm">
          <p>✨ Theme system with light/dark/system modes</p>
          <p>🎨 Complete shadcn/ui component library</p>
          <p>⚡ Built with Next.js 15 and Tailwind CSS</p>
        </div>
      </div>
    </div>
  );
}
