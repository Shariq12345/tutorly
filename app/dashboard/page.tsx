import { Suspense } from "react";
import { UserDashboard } from "@/components/dashboard/user-dashboard";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div className="min-h-screen bg-background">
      <Suspense
        fallback={
          <div className="container mx-auto p-6">
            <div className="grid gap-6">
              <div className="h-8 w-48 bg-muted animate-pulse rounded" />
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-32 bg-muted animate-pulse rounded-lg"
                  />
                ))}
              </div>
            </div>
          </div>
        }
      >
        <UserDashboard />
      </Suspense>
    </div>
  );
}
