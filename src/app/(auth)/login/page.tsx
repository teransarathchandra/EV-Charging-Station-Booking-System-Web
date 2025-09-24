import { Building2 } from "lucide-react";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  return (
    <>
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <Card className="shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div className="bg-primary mx-auto flex h-12 w-12 items-center justify-center rounded-lg">
            <Building2 className="text-primary-foreground h-6 w-6" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
            <CardDescription>
              Sign in to your EV Charging Management account
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              required
              id="email"
              placeholder="admin@evcharging.com"
              type="email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              required
              id="password"
              placeholder="Enter your password"
              type="password"
            />
          </div>

          <div className="space-y-4 pt-2">
            <Button className="w-full" size="lg">
              Sign In
            </Button>

            <div className="text-center">
              <div className="text-muted-foreground mb-2 text-sm">
                Demo Roles:
              </div>
              <div className="flex justify-center gap-2">
                <Badge variant="outline">Backoffice</Badge>
                <Badge variant="outline">Station Operator</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <p className="text-muted-foreground mt-4 text-center text-sm">
        EV Charging Station Management System
      </p>
    </>
  );
}
