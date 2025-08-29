import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, User, Bell, Shield, Database } from "lucide-react";
import Link from "next/link";

async function SettingsContent() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  const settingsCategories = [
    {
      title: "Profile",
      description: "Update your learning preferences and personal information",
      icon: User,
      href: "/profile",
      color: "text-blue-500",
    },
    {
      title: "Notifications",
      description: "Manage your notification preferences",
      icon: Bell,
      href: "#",
      color: "text-green-500",
      disabled: true,
    },
    {
      title: "Privacy & Security",
      description: "Control your privacy settings and account security",
      icon: Shield,
      href: "#",
      color: "text-orange-500",
      disabled: true,
    },
    {
      title: "Data Management",
      description: "Export or delete your learning data",
      icon: Database,
      href: "#",
      color: "text-red-500",
      disabled: true,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Settings className="h-8 w-8" />
            Settings
          </h1>
          <p className="text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {settingsCategories.map((category) => {
            const Icon = category.icon;
            return (
              <Card
                key={category.title}
                className={category.disabled ? "opacity-50" : ""}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Icon className={`h-6 w-6 ${category.color}`} />
                    {category.title}
                  </CardTitle>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {category.disabled ? (
                    <Button disabled variant="outline" className="w-full">
                      Coming Soon
                    </Button>
                  ) : (
                    <Button asChild className="w-full">
                      <Link href={category.href}>Manage {category.title}</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Your current account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium">Name:</span>
                <p className="text-muted-foreground">
                  {session.user?.name || "Not provided"}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium">Email:</span>
                <p className="text-muted-foreground">
                  {session.user?.email || "Not provided"}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium">Account Type:</span>
                <p className="text-muted-foreground">Standard User</p>
              </div>
              <div>
                <span className="text-sm font-medium">Member Since:</span>
                <p className="text-muted-foreground">Recently joined</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
